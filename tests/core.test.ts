import test from "node:test";
import assert from "node:assert/strict";
import { customers } from "@/lib/customers";
import { istDate, daysLeft } from "@/lib/dates";
import {
  draft,
  issue,
  quote,
  mac,
  allowed,
  authenticated,
  session,
} from "@/lib/security";
import { makeLink, validCheckout } from "@/lib/payments";
import { reminder, send } from "@/lib/messages";
import { POST as order } from "@/app/api/orders/route";
import { POST as webhook } from "@/app/api/webhook/route";
import { GET as cron } from "@/app/api/cron/reminders/route";
const origin = "http://localhost:3000";
Object.assign(process.env, {
  DATABASE_URL: "",
  VERCEL: "",
  NETLIFY: "",
  NEXT_PUBLIC_SITE_URL: origin,
  CRON_SECRET: "demo",
  DEMO_MODE: "true",
  PAYMENT_LINK_SECRET: "x".repeat(36),
  SESSION_SECRET: "y".repeat(36),
  RAZORPAY_KEY_SECRET: "testkey",
  NEXT_PUBLIC_RAZORPAY_KEY_ID: "rzp_test_demo",
  RAZORPAY_WEBHOOK_SECRET: "testhook",
});
test("IST midnight, year rollover and opt-in", async () => {
  assert.equal(istDate(new Date("2026-12-31T18:30:00Z")), "2027-01-01");
  assert.equal(daysLeft("2027-01-07", "2026-12-31"), 7);
  const all = await customers("2026-12-31");
  assert.equal(reminder(all[0], "2026-12-31")?.name, "owner_alert");
  assert.equal(reminder(all[1], "2026-12-31")?.name, "expiry_reminder");
  assert.equal(reminder(all[5], "2026-12-31"), undefined);
  assert.equal(
    (
      await send(all[5], {
        owner: false,
        args: [],
        name: "general_announcement",
      })
    ).ok,
    false,
  );
});
test("cron rejects unauthorized calls and scans every policy", async () => {
  assert.equal((await cron(new Request(origin))).status, 401);
  const r = await cron(
    new Request(origin, { headers: { authorization: "Bearer demo" } }),
  );
  assert.deepEqual(await r.json(), { checked: 9, attempted: 3, failed: 0 });
});
test("reject tampered and expired quotes, separate session keys and throttle login", () => {
  const d = draft("demo1", 240000),
    t = issue(d);
  assert.equal(quote(t)?.amount, 240000);
  assert.equal(quote(t + "1"), undefined);
  assert.equal(quote(issue({ ...d, exp: 1 })), undefined);
  assert.ok(authenticated(session()));
  assert.ok(!authenticated(t));
  for (let i = 0; i < 5; i++) assert.ok(allowed("test"));
  assert.ok(!allowed("test"));
});
test("provider mock: signed order, checkout, paid receipt, raw webhook and replay", async (t) => {
  let saved: any;
  t.mock.method(globalThis, "fetch", async (url: string, o: RequestInit) => {
    assert.ok(url.startsWith("https://api.razorpay.com/v1/orders"));
    if (url.includes("?")) return Response.json({ items: [] });
    if (o.method === "POST")
      saved = {
        ...JSON.parse(String(o.body)),
        id: "order_abc",
        amount_paid: 0,
        status: "created",
      };
    return Response.json(saved);
  });
  const token = await makeLink("demo1", 350000),
    q = quote(token)!;
  const pay = (obj: object) =>
    order(
      new Request(origin, {
        method: "POST",
        headers: { origin, "content-type": "application/json" },
        body: JSON.stringify(obj),
      }),
    );
  assert.equal((await pay({ token, amount: 1 })).status, 403);
  assert.equal((await (await pay({ token })).json()).amount, 350000);
  assert.ok(validCheckout(q, "pay_123", mac("order_abc|pay_123", "testkey")));
  assert.ok(!validCheckout(q, "pay_124", mac("order_abc|pay_123", "testkey")));
  saved.status = "paid";
  saved.amount_paid = 350000;
  assert.equal((await pay({ token })).status, 409);
  const raw = JSON.stringify({
    event: "payment.captured",
    payload: {
      payment: {
        entity: {
          id: "pay_123",
          order_id: "order_abc",
          amount: 350000,
          currency: "INR",
          status: "captured",
        },
      },
    },
  });
  const call = (body: string) =>
    webhook(
      new Request(origin, {
        method: "POST",
        headers: { "x-razorpay-signature": mac(raw, "testhook") },
        body,
      }),
    );
  assert.equal((await call(raw + " ")).status, 401);
  assert.deepEqual(await (await call(raw)).json(), { ok: true });
  assert.deepEqual(await (await call(raw)).json(), { duplicate: true });
});
test("a rejected message does not stop the next recipient", async (t) => {
  const all = await customers();
  const previous = process.env.DEMO_MODE;
  try {
    Object.assign(process.env, {
      DEMO_MODE: "false",
      WHATSAPP_API_VERSION: "v99.0",
      WHATSAPP_PHONE_NUMBER_ID: "123",
      WHATSAPP_ACCESS_TOKEN: "mock",
    });
    let calls = 0;
    t.mock.method(globalThis, "fetch", async () =>
      ++calls === 1
        ? Response.json({}, { status: 400 })
        : Response.json({ messages: [{ id: "mock" }] }),
    );
    const results = await Promise.all(
      all.slice(0, 2).map((c) =>
        send(
          { ...c, phone: "+919999999999" },
          {
            owner: false,
            name: "general_announcement",
            args: [c.name, "Test"],
          },
        ),
      ),
    );
    assert.deepEqual(
      results.map((r) => r.ok),
      [false, true],
    );
  } finally {
    process.env.DEMO_MODE = previous;
  }
});
