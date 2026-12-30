import test from "node:test";
import assert from "node:assert/strict";
import { randomUUID } from "node:crypto";
import { parseCsv, csv, fields, inspect } from "@/lib/records";
import { istDate, offset } from "@/lib/dates";
const sample = [
  "Office Demo",
  "9000000001",
  "yes",
  "yes",
  "Test form",
  "Motor",
  "Demo insurer",
  "X01",
  offset(istDate(), 3),
  "11200",
  "yes",
];
test("CSV quoting, formula handling, duplicates, invalid rows and permission checks", () => {
  const rows = parseCsv(
    csv([
      [...sample.slice(0, 4), 'Consent, "test"', ...sample.slice(5)],
      sample,
      ["Invalid"],
      ["Other", "9000000002", "yes", "yes", ""],
    ]),
  );
  assert.equal(rows[1][4], 'Consent, "test"');
  assert.ok(csv([["=SUM(2)"]]).includes("'="));
  const report = inspect(rows, [], []);
  assert.equal(report[0].reason, "");
  assert.ok(report.slice(1).every((r) => r.reason));
  assert.throws(() => parseCsv('"open'));
});
test(
  "isolated PostgreSQL: import, permissions, queue, payment review, renewal and STOP",
  { skip: process.env.TRUSTIFY_TEST_DB !== "isolated" },
  async (t) => {
    assert.equal(new URL(process.env.DATABASE_URL!).hostname, "127.0.0.1");
    assert.equal(process.env.DEMO_MODE, "true");
    Object.assign(process.env, {
      NEXT_PUBLIC_SITE_URL: "http://localhost:3000",
      WHATSAPP_APP_SECRET: randomUUID(),
      WHATSAPP_PHONE_NUMBER_ID: "123",
      PAYMENT_LINK_SECRET: randomUUID(),
      CRON_SECRET: randomUUID(),
    });
    const { database } = await import("@/lib/leads");
    const sql = database();
    t.after(() => sql.end());
    const { commands, execute, dashboard } = await import("@/lib/office");
    const { POST: reference } = await import("@/app/api/reference/route");
    const { POST: webhook } = await import("@/app/api/whatsapp/route");
    const { GET: cron } = await import("@/app/api/cron/reminders/route");
    const { drain } = await import("@/lib/outbox");
    const { origin, mac } = await import("@/lib/security");
    const [dev] =
      await sql`insert into trustify.devices(token,label,state) values(${randomUUID()},'test','approved') returning id`;
    const run = async (d: object) => execute(dev.id, commands.parse(d));
    const read = () => dashboard(dev.id);
    const rows = [
      fields,
      sample,
      sample,
      ["Invalid"],
      ["Test Two", "9000000002", "no", "no", ""],
    ];
    await run({ action: "import", rows, confirm: true });
    await run({ action: "import", rows, confirm: true });
    const { people, policies } = await read();
    assert.equal(people.length, 2);
    assert.equal(policies.length, 1);
    const [p] = policies,
      [c, other] = people;
    const campaign = {
      action: "campaign",
      message: "Hello",
      batch: randomUUID(),
      confirm: true,
      targets: [c],
    };
    await assert.rejects(run({ ...campaign, targets: [other] }));
    await run(campaign);
    await run(campaign);
    await drain();
    assert.equal((await read()).delivery[0].status, "Preview");
    const schedule = async () =>
      (
        await cron(
          new Request(origin(), {
            headers: { authorization: "Bearer " + process.env.CRON_SECRET },
          }),
        )
      ).json();
    assert.equal((await schedule()).attempted, 1);
    assert.equal((await schedule()).attempted, 0);
    const quote = await run({
      action: "quote",
      id: p.id,
      version: p.version,
      amount: 29900,
      notify: true,
    });
    assert.ok("url" in quote && quote.url);
    const token = quote.url.split("/").pop();
    const submit = () =>
      reference(
        new Request(origin(), {
          method: "POST",
          headers: { origin: origin(), "Content-Type": "application/json" },
          body: JSON.stringify({ token, reference: "123456789012" }),
        }),
      );
    assert.equal((await submit()).status, 200);
    assert.equal((await submit()).status, 409);
    const [bill] = (await read()).bills;
    assert.equal(bill.status, "Pending");
    const review = {
      action: "review",
      decision: "Approved",
      verified: true,
      id: bill.id,
    };
    await assert.rejects(run({ ...review, verified: false }));
    await run(review);
    await assert.rejects(run(review));
    await drain();
    assert.equal(
      (await read()).delivery.filter((m) => m.template === "customer_receipt")
        .length,
      1,
    );
    await run({
      action: "policy",
      edit: p,
      person: c.id,
      renew: true,
      data: { ...p, expiry: offset(istDate(), 370) },
    });
    assert.equal((await schedule()).attempted, 0);
    const person = {
      name: "Temporary customer",
      phone: "9000000003",
      service: false,
      marketing: false,
      evidence: "",
    };
    await run({ action: "person", data: person });
    const fresh = (await read()).people.find((p) => p.name === person.name)!;
    await run({
      action: "person",
      edit: fresh,
      data: { ...person, name: "Changed customer" },
    });
    await assert.rejects(run({ action: "person", edit: fresh, data: person }));
    const updated = (await read()).people.find((p) => p.id === fresh.id)!;
    await run({
      action: "policy",
      person: fresh.id,
      data: { ...p, number: "Q-test-2", expiry: offset(istDate(), 8) },
      renew: false,
    });
    assert.equal((await schedule()).attempted, 1);
    const temporary = (await read()).policies.find(
      (p) => p.person === fresh.id,
    )!;
    await assert.rejects(run({ action: "delete", kind: "person", ...updated }));
    await run({ action: "delete", kind: "policy", ...temporary });
    await run({ action: "delete", kind: "person", ...updated });
    assert.equal((await read()).people.length, 2);
    await sql`insert into trustify.delivery(key,recipient,template,status,demo,provider) values('status-test','synthetic','general_announcement','Accepted',false,'mock-provider')`;
    const payload = JSON.stringify({
      entry: [
        {
          changes: [
            {
              value: {
                metadata: { phone_number_id: "123" },
                statuses: [
                  { id: "mock-provider", status: "delivered" },
                  { id: "mock-provider", status: "sent" },
                ],
                messages: [{ from: c.phone.slice(1), text: { body: "STOP" } }],
              },
            },
          ],
        },
      ],
    });
    const call = (sig: string) =>
      webhook(
        new Request(origin(), {
          method: "POST",
          headers: { "x-hub-signature-256": "sha256=" + sig },
          body: payload,
        }),
      );
    assert.equal((await call("invalid")).status, 401);
    assert.equal(
      (await call(mac(payload, process.env.WHATSAPP_APP_SECRET!))).status,
      200,
    );
    assert.ok((await read()).people[0].stopped);
    assert.equal(
      (await read()).delivery.find((d) => d.recipient === "synthetic")?.status,
      "delivered",
    );
    await assert.rejects(run(campaign));
    await sql`update trustify.devices set state='revoked' where id=${dev.id}`;
    await assert.rejects(run({ action: "export" }));
  },
);
