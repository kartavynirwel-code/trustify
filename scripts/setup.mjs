import { randomBytes } from "node:crypto";
import { readFileSync, writeFileSync } from "node:fs";
const file = new URL("../.env.local", import.meta.url);
const template = readFileSync(
  new URL("../.env.example", import.meta.url),
  "utf8",
);
const config = template.replace(
  /^(ADMIN_PASSWORD|ADMIN_SETUP_CODE|SESSION_SECRET|PAYMENT_LINK_SECRET|CRON_SECRET)=$/gm,
  (_, key) => key + "=" + randomBytes(32).toString("hex"),
);
try {
  writeFileSync(file, config, { flag: "wx", mode: 0o600 });
  console.log("Created .env.local. Open it locally for your admin password.");
} catch (e) {
  if (e.code !== "EEXIST") throw e;
  console.error(".env.local already exists. No changes made.");
  process.exitCode = 1;
}
