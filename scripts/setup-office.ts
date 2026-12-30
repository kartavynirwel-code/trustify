import { readFileSync } from "node:fs";
import { database } from "../lib/leads";
async function main() {
  const sql = database();
  try {
    await sql.begin(async (tx) => {
      await tx
        .unsafe(readFileSync("migrations/001_office.sql", "utf8"))
        .simple();
    });
    console.log("Trustify office ready.");
  } finally {
    await sql.end();
  }
}
main().catch(() => {
  console.error(
    "Migration failed. Check DATABASE_URL, TLS and schema permissions.",
  );
  process.exitCode = 1;
});
