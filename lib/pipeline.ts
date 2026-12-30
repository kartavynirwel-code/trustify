import type { Lead } from "./leadTypes";
import type { Customer } from "./customers";

// Retain the database's Converted value for the partial unique index and analytics.
export const columns = [
  "New",
  "Contacted",
  "Qualified",
  "Quoted",
  "Converted",
] as const;
export const labels = {
  New: "New lead",
  "Follow-up": "Follow-up",
  Contacted: "Contacted",
  Qualified: "Qualified",
  Quoted: "Quoted",
  Converted: "Won",
  Closed: "Closed",
};
export function column(stage: Lead["stage"]) {
  return stage === "Follow-up" ? "Contacted" : stage;
}
export function finished(stage: Lead["stage"]) {
  return stage === "Converted" || stage === "Closed";
}
function identity({ name, phone }: Pick<Lead, "name" | "phone">) {
  return (
    phone.replace(/\D/g, "").slice(-10) +
    ":" +
    name.normalize("NFC").trim().toLowerCase().replace(/\s+/g, " ")
  );
}

// A live view keeps conversion, reopening and deletion atomic with the lead edit.
export function clientProfiles(rows: Lead[], policies: Customer[]) {
  const people = new Map<
    string,
    {
      id: string;
      name: string;
      phone: string;
      leads: Lead[];
      policies: Customer[];
    }
  >();
  for (const row of rows) {
    if (row.stage !== "Converted") continue;
    const key = identity(row);
    if (!people.has(key))
      people.set(key, {
        id: row.id,
        name: row.name,
        phone: row.phone,
        leads: [],
        policies: [],
      });
  }
  for (const row of rows) people.get(identity(row))?.leads.push(row);
  for (const policy of policies)
    people.get(identity(policy))?.policies.push(policy);
  return [...people.values()];
}
