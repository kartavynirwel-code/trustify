import { fixtures } from "@/data/customers";
import { istDate } from "./dates";
import { database } from "./leads";
import { demo } from "./security";
export type Customer = ReturnType<typeof fixtures>[number] & {
  followup?: boolean;
  person?: string;
};
export async function customers(today = istDate()): Promise<Customer[]> {
  if (!process.env.DATABASE_URL) {
    if (demo() && !process.env.VERCEL && !process.env.NETLIFY)
      return fixtures(today);
    throw Error("Missing database connection");
  }
  return Array.from(
    await database()<
      Customer[]
    >`select p.id,p.person,c.name,c.phone,p.cover as "policyType", p.insurer,p.number as "policyNumber",p.expiry::text as "expiryDate",p.premium::float as "lastPremium",c.service as "whatsappOptIn",p.followup from trustify.policies p join trustify.people c on c.id=p.person`,
  );
}
export async function customer(id: string) {
  return (await customers()).find((c) => c.id === id);
}
