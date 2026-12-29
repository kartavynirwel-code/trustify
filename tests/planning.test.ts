import test from "node:test";
import assert from "node:assert/strict";
import { annual, metrics, family } from "../lib/planning";
import { notifyOwner } from "../lib/messages";
test("Rates follow published bands and reject unsupported requests", () => {
  assert.equal(annual(35, 5), 6665);
  assert.equal(annual(36, 5), 7000);
  assert.equal(annual(65, 10), 32529);
  for (const age of [17, 66, 35.2]) assert.equal(annual(age, 5), null);
  assert.equal(annual(30, 8), null);
});
test("Family checklist adapts to dependants and needs", () => {
  assert.equal(family(17, 1, 0, 0, "Cost").length, 0);
  assert.equal(family(32, 1, 0, 0, "Cost").length, 2);
  assert.equal(family(65, 2, 2, 1, "Work").length, 5);
});
test("Monthly cohort uses Indian midnight and handles zero leads", () => {
  assert.deepEqual(
    metrics(
      [
        { created: "2026-12-31T18:30:00Z", stage: "Converted" },
        { created: "2026-12-31T18:29:00Z", stage: "Closed" },
        { created: "2027-01-01T00:00:00Z", stage: "New" },
      ],
      "2027-01",
    ),
    { total: 2, converted: 1, rate: 50 },
  );
  assert.equal(metrics([], "2027-02").rate, null);
});
test("Owner template reaches only the configured owner via a mocked endpoint", async (t) => {
  Object.assign(process.env, {
    DEMO_MODE: "false",
    WHATSAPP_PHONE_NUMBER_ID: "123",
    WHATSAPP_API_VERSION: "v22.0",
    WHATSAPP_ACCESS_TOKEN: "fake",
    OWNER_WHATSAPP_NUMBER: "+919000000000",
    NEXT_PUBLIC_SITE_URL: "https://example.com",
  });
  let payload = "";
  t.mock.method(
    globalThis,
    "fetch",
    async (_url: string, opts: RequestInit) => {
      payload = String(opts.body);
      return Response.json({ messages: [{ id: "mock" }] });
    },
  );
  assert.equal((await notifyOwner("id", "Motor", "Evening")).ok, true);
  assert.equal(JSON.parse(payload).to, "919000000000");
  assert.match(payload, /callback_received/);
  assert.match(payload, /admin\/leads/);
});
