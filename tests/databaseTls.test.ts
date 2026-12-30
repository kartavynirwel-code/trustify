import assert from "node:assert/strict";
import { X509Certificate } from "node:crypto";
import { createSecureContext } from "node:tls";
import test from "node:test";
import { databaseTls } from "../lib/databaseTls";

test("pooler uses verified TLS with the Supabase root and correct hostname", () => {
  const host = "aws-1-ap-northeast-1.pooler.supabase.com";
  const ssl = databaseTls(`postgresql://${host}:6543/postgres`);
  assert.ok(typeof ssl === "object");
  assert.equal(ssl.servername, host);
  assert.equal(ssl.rejectUnauthorized, true);
  createSecureContext(ssl);
  const root = new X509Certificate(ssl.ca.at(-1)!);
  assert.ok(root.ca && root.verify(root.publicKey));
  assert.equal(root.fingerprint256,
    "80:70:25:AD:50:D4:ED:21:9D:2C:9C:7D:29:9C:00:4F:82:4E:B0:0C:F7:F6:5A:FE:F6:07:D0:7B:72:E6:CA:FA");
});

test("other database hosts retain their existing trust settings", () => {
  for (const host of ["localhost", "pooler.supabase.com.example", "notpooler.supabase.com"])
    assert.equal(databaseTls(`postgresql://${host}/postgres`), "verify-full");
});
