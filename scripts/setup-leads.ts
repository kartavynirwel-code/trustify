import { migrate } from "../lib/leads";
migrate()
  .then(() => console.log("Lead storage ready."))
  .catch(() => {
    console.error(
      "Migration failed. Check DATABASE_URL, TLS and table permissions.",
    );
    process.exitCode = 1;
  });
