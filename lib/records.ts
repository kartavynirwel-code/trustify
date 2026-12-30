import { z } from "zod";
import { types } from "./catalog";
const clean = z
  .string()
  .trim()
  .min(1)
  .max(100)
  .regex(/^[^=+@\-\s][^\x00-\x1f]*$/);
export const personSchema = z
  .object({
    name: clean.min(2),
    phone: z
      .string()
      .max(25)
      .transform((s) =>
        s.replace(/[ ()-]/g, "").replace(/^(?:\+?91)?([6-9]\d{9})$/, "+91$1"),
      )
      .pipe(z.string().regex(/^\+91[6-9]\d{9}$/)),
    service: z.boolean(),
    marketing: z.boolean(),
    evidence: z
      .string()
      .trim()
      .max(180)
      .regex(/^[^\x00-\x1f]*$/),
  })
  .refine((p) => !(p.service || p.marketing) || p.evidence.length >= 3, {
    message: "Record consent source and date.",
    path: ["evidence"],
  });
export const policySchema = z.object({
  cover: z.enum(types),
  number: clean,
  insurer: clean,
  expiry: z.iso.date().refine((s) => s > "1900-01-01"),
  premium: z.coerce.number().min(0).max(99999999).multipleOf(0.01),
  followup: z.boolean(),
});
export type Person = z.infer<typeof personSchema> & {
  id: string;
  version: string;
  stopped: boolean;
};
export type Policy = z.infer<typeof policySchema> & {
  id: string;
  person: string;
  version: string;
};
export type Bill = {
  id: string;
  policy: string;
  amount: number;
  due: string;
  status: string;
  reference: string | null;
  created: string;
  expires: string;
  demo: boolean;
};
export type Office = {
  people: Person[];
  policies: Policy[];
  bills: Bill[];
  device: string;
  demo: boolean;
  devices: {
    id: string;
    label: string;
    state: string;
    last_seen: string;
    created: string;
  }[];
  events: { event: string; target: string; device: string; created: string }[];
  delivery: {
    recipient: string;
    status: string;
    template: string;
    created: string;
    demo: boolean;
  }[];
};
export const fields = [
  "name",
  "phone",
  "service",
  "marketing",
  "evidence",
  "cover",
  "insurer",
  "number",
  "expiry",
  "premium",
  "followup",
];
export function csv(rows: string[][]) {
  return [fields, ...rows]
    .map((r) =>
      r
        .map((v) => {
          const safe = /^\s*[=+@-]/.test(v) ? "'" + v : v;
          return '"' + safe.replaceAll('"', '""') + '"';
        })
        .join(","),
    )
    .join("\r\n");
}
export function parseCsv(text: string) {
  const rows: string[][] = [];
  let row: string[] = [],
    s = "",
    quoted = false;
  for (let i = 0; i < text.length; i++) {
    const c = text[i];
    if (c === '"') {
      if (quoted && text[i + 1] === '"') {
        s += '"';
        i++;
      } else quoted = !quoted;
    } else if (!quoted && (c === "," || c === "\n" || c === "\r")) {
      row.push(s);
      s = "";
      if (c !== ",") {
        rows.push(row);
        row = [];
        if (c === "\r" && text[i + 1] === "\n") i++;
      }
    } else s += c;
    if (rows.length > 501 || row.length > 30 || s.length > 1000)
      throw Error("Maximum 500 rows. Check column lengths.");
  }
  if (quoted) throw Error("Unclosed CSV field.");
  if (s || row.length) rows.push([...row, s]);
  return rows;
}
const yes = (s: string) =>
  /^(true|yes|1)$/i.test(s) ? true : /^(false|no|0|)$/i.test(s) ? false : s;
export function inspect(
  rows: string[][],
  people: Person[],
  policies: Policy[],
) {
  const [head, ...data] = rows;
  if (
    !head ||
    data.length > 500 ||
    head.map((v) => v.trim().toLowerCase()).join() !== fields.join()
  )
    throw Error("Use the template headers in order and up to 500 rows.");
  const seen = new Set(
    policies.map((p) => (p.insurer + "|" + p.number).toLowerCase()),
  );
  const phones = new Map(people.map((p) => [p.phone, p]));
  const added = new Set<string>();
  return data.map((row, i) => {
    const values = fields.map((_, j) => (row[j] ?? "").trim());
    const [
      name,
      phone,
      service,
      marketing,
      evidence,
      cover,
      insurer,
      number,
      expiry,
      premium,
      followup,
    ] = values;
    const p = personSchema.safeParse({
      name,
      phone: phone.replace(/^'\+/, "+"),
      service: yes(service),
      marketing: yes(marketing),
      evidence,
    });
    const has = values.slice(5).some(Boolean);
    const q = policySchema.safeParse({
      cover,
      insurer,
      number,
      expiry,
      premium: premium || NaN,
      followup: yes(followup),
    });
    const base = { line: i + 2, name };
    if (!p.success || row.length > fields.length || (has && !q.success))
      return {
        ...base,
        reason:
          "Invalid " +
          String((p.error || q.error)?.issues[0].path[0] || "columns"),
      };
    const person = p.data,
      policy = has ? q.data : undefined;
    const existing = phones.get(person.phone);
    if (
      existing &&
      (person.name.toLowerCase() !== existing.name.toLowerCase() ||
        (added.has(person.phone) &&
          (existing.service !== person.service ||
            existing.marketing !== person.marketing ||
            existing.evidence !== person.evidence)))
    )
      return { ...base, reason: "Conflicting mobile or permission" };
    const key = policy && (policy.insurer + "|" + policy.number).toLowerCase();
    if (key ? seen.has(key) : existing) return { ...base, reason: "Duplicate" };
    if (key) seen.add(key);
    if (!existing) {
      phones.set(person.phone, {
        ...person,
        id: "",
        version: "",
        stopped: false,
      });
      added.add(person.phone);
    }
    return { ...base, reason: "", person: existing ?? person, policy };
  });
}
