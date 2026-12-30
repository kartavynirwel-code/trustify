import assert from "node:assert/strict";
import test from "node:test";
import { storageIssue } from "../lib/leadStorage";

const url = "postgresql://user:secret@db.example:6543/postgres";
test("lead storage distinguishes URL, login, network, TLS and schema failures", () => {
  assert.match(storageIssue(null, ""), /^DB_CONFIG/);
  assert.match(storageIssue(null, url.replace("secret", "[YOUR-DATABASE-PASSWORD]")), /^DB_URL/);
  for (const [code, expected] of Object.entries({
    "28P01": "DB_AUTH", ENOTFOUND: "DB_HOST", CONNECT_TIMEOUT: "DB_NETWORK",
    SELF_SIGNED_CERT_IN_CHAIN: "DB_TLS", "42P01": "DB_SCHEMA", "42501": "DB_ACCESS"
  })) assert.ok(storageIssue({ code }, url).startsWith(expected));
});
test("driver messages, arbitrary codes and invalid URLs stay private", () => {
  const error = Object.assign(new Error(url), { code: url });
  for (const raw of [url, "secret", url.replace("secret", "%xxsecret")])
    assert.doesNotMatch(storageIssue(error, raw), /secret|db\.example/);
});
