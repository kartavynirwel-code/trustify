import { test } from "node:test";
import assert from "node:assert/strict";
import { mkdtempSync, rmSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { POST, GET } from "@/app/api/leads/route";
import { listLeads, editLead, editSchema } from "@/lib/leads";

test("Callback consent, origin, normalized duplicates, follow-up and stale edits", async (t) => {
  const cwd = process.cwd(),
    temp = mkdtempSync(join(tmpdir(), "trustify-test-"));
  process.chdir(temp);
  t.after(() => {
    process.chdir(cwd);
    rmSync(temp, { recursive: true, force: true });
  });
  const log = t.mock.method(console, "info", () => {});
  const site = "http://localhost:3000";
  Object.assign(process.env, {
    NEXT_PUBLIC_SITE_URL: site,
    DEMO_MODE: "true",
    DATABASE_URL: "",
    VERCEL: "",
    NETLIFY: "",
  });
  assert.equal((await (await GET()).json()).online, true);
  const send = async (extra = {}, origin = site) =>
    (
      await POST(
        new Request(site + "/api/leads", {
          method: "POST",
          headers: { origin, "content-type": "application/json" },
          body: JSON.stringify({
            name: "Test Visitor",
            phone: "9000000000",
            consent: true,
            preferred: "Morning",
            source: "Prompt",
            interest: "Health",
            ...extra,
          }),
        }),
      )
    ).status;
  assert.equal(await send({ consent: false }), 400);
  assert.equal(await send({}, "https://example.org"), 400);
  assert.equal(await send({ phone: "1234" }), 400);
  assert.equal((await listLeads()).length, 0);
  assert.equal(await send(), 200);
  assert.equal(await send({ phone: "+91 90000 00000", name: "Changed" }), 200);
  const rows = await listLeads();
  assert.equal(log.mock.callCount(), 1);
  assert.equal(rows.length, 1);
  assert.equal(Object.getPrototypeOf(rows[0]), Object.prototype);
  const [{ id, revision, name }] = rows;
  assert.equal(name, "Test Visitor");
  const update = {
    id,
    revision,
    action: "update",
    notes: "Call",
    stage: "Follow-up",
    followup: "",
  };
  assert.equal(editSchema.safeParse(update).success, false);
  assert.ok(
    await editLead(editSchema.parse({ ...update, followup: "2026-12-29" })),
  );
  assert.equal(await editLead({ action: "delete", id, revision }), false);
  const [fresh] = await listLeads();
  assert.equal(fresh.notes, "Call");
  assert.ok(await editLead({ action: "delete", id, revision: fresh.revision }));
  assert.equal((await listLeads()).length, 0);
  process.env.VERCEL = "1";
  const options = await (await GET()).json();
  assert.equal(options.online, false);
  assert.deepEqual(Object.keys(options).sort(), ["online", "whatsapp"]);
  assert.equal(await send(), 503);
});
