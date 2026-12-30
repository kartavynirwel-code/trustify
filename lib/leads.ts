import { databaseTls } from "./databaseTls";
import { storageIssue } from "./leadStorage";
import { randomUUID } from "node:crypto";
import { mkdirSync } from "node:fs";
import postgres from "postgres";
import { z } from "zod";
import { interests, stages, times, consentText, type Lead } from "./leadTypes";
import { demo, origin } from "./security";

export const requestSchema = z
  .object({
    name: z
      .string()
      .trim()
      .min(2)
      .max(70)
      .regex(/^[\p{L}\p{M} .’'-]+$/u)
      .refine((v) => /\p{L}/u.test(v)),
    phone: z
      .string()
      .max(20)
      .transform((v) => v.replace(/[ ()-]/g, ""))
      .pipe(z.string().regex(/^(?:\+?91)?[6-9]\d{9}$/))
      .transform((v) => "+91" + v.slice(-10)),
    interest: z.enum(interests),
    preferred: z.enum(times),
    consent: z.literal(true),
    source: z.enum(["Prompt", "Home", "Service", "Contact", "Quote", "Tools"]),
    website: z.literal("").optional(),
  })
  .strict();
const record = z.object({ id: z.uuid(), revision: z.uuid() });
export const editSchema = z.union([
  record.extend({ action: z.literal("delete") }).strict(),
  record
    .extend({
      action: z.literal("update"),
      stage: z.enum(stages),
      notes: z.string().trim().max(600),
      followup: z.union([z.iso.date(), z.literal("")]),
    })
    .strict()
    .refine((v) => v.stage === "Follow-up" ? !!v.followup :
      ["Converted", "Closed"].includes(v.stage) ? !v.followup : true),
]);

// Use the same schema for local SQLite and the hosted PostgreSQL database.
export const schema = `CREATE TABLE IF NOT EXISTS trustify_leads (
 id TEXT PRIMARY KEY, name TEXT NOT NULL, phone TEXT NOT NULL, interest TEXT NOT NULL,
 preferred TEXT NOT NULL, source TEXT NOT NULL, consent TEXT NOT NULL, created TEXT NOT NULL,
 stage TEXT NOT NULL DEFAULT 'New', followup TEXT NOT NULL DEFAULT '', notes TEXT NOT NULL DEFAULT '',
 revision TEXT NOT NULL
);
CREATE UNIQUE INDEX IF NOT EXISTS one_open_request ON trustify_leads(phone,interest)
 WHERE stage NOT IN ('Converted','Closed');
CREATE INDEX IF NOT EXISTS lead_created ON trustify_leads(created);`;

let pool: ReturnType<typeof postgres> | undefined;
export function database() {
  const url = process.env.DATABASE_URL?.trim();
  if (!url) throw Error("Missing database connection");
  return (pool ??= postgres(url, {
    max: 2,
    prepare: false,
    idle_timeout: 15,
    connect_timeout: 8,
    ssl: databaseTls(url),
  }));
}
export async function migrate() {
  const db = database();
  try {
    await db.unsafe(schema).simple();
  } finally {
    await db.end();
    pool = undefined;
  }
}

export function bookingConfigured() {
  if (process.env.DATABASE_URL?.trim()) return true;
  if (!demo() || process.env.VERCEL || process.env.NETLIFY) return false;
  try {
    return ["localhost", "127.0.0.1", "[::1]"].includes(
      new URL(origin()).hostname,
    );
  } catch {
    return false;
  }
}

async function run(sql: string, values: string[] = []): Promise<Lead[]> {
  if (process.env.DATABASE_URL)
    return Array.from(await database().unsafe<Lead[]>(sql, values));
  if (!bookingConfigured()) throw Error("Hosted lead storage not configured");
  const { DatabaseSync } = await import("node:sqlite");
  mkdirSync(".trustify", { recursive: true, mode: 0o700 });
  const db = new DatabaseSync(".trustify/demo.sqlite");
  try {
    db.exec("PRAGMA busy_timeout=2500;" + schema);
    return db
      .prepare(sql)
      .all(Object.fromEntries(values.map((v, i) => ["$" + (i + 1), v])))
      .map((row) => ({ ...row })) as unknown as Lead[];
  } finally {
    db.close();
  }
}
export async function addLead(v: z.infer<typeof requestSchema>) {
  // Do not reveal existing leads, or let a visitor change an existing record.
  const inserted = await run(
    `INSERT INTO trustify_leads (id,name,phone,interest,preferred,source,consent,created,revision)
 VALUES ($1,$2,$3,$4,$5,$6,$7,$8,$9) ON CONFLICT DO NOTHING RETURNING id`,
    [
      randomUUID(),
      v.name,
      v.phone,
      v.interest,
      v.preferred,
      v.source,
      consentText,
      new Date().toISOString(),
      randomUUID(),
    ],
  );
  return inserted[0]?.id;
}
export function listLeads() {
  return run(
    "SELECT id,name,phone,interest,preferred,source,created,stage,followup,notes,revision FROM trustify_leads ORDER BY created DESC",
  );
}

export async function loadAdminLeads() {
  try {
    return { rows: await listLeads(), warning: null };
  } catch (error) {
    const warning = storageIssue(error);
    console.error("Trustify lead storage", warning);
    return { rows: null, warning };
  }
}

export async function editLead(v: z.infer<typeof editSchema>) {
  if (v.action === "delete")
    return (
      (
        await run(
          "DELETE FROM trustify_leads WHERE id=$1 AND revision=$2 RETURNING id",
          [v.id, v.revision],
        )
      ).length === 1
    );
  const rows = await run(
    "UPDATE trustify_leads SET stage=$3,followup=$4,notes=$5,revision=$6 WHERE id=$1 AND revision=$2 RETURNING id",
    [v.id, v.revision, v.stage, v.followup, v.notes, randomUUID()],
  );
  return rows.length === 1;
}
