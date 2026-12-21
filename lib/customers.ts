import { fixtures } from "@/data/customers";
import { istDate } from "./dates";
export type Customer = ReturnType<typeof fixtures>[number];
export async function customers(today = istDate()): Promise<Customer[]> {
  return fixtures(today);
}
export async function customer(id: string) {
  return (await customers()).find((c) => c.id === id);
}
