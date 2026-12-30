import { issue, quote, demo } from "./security";
import { database } from "./leads";
import type { Bill } from "./records";
export function destination() {
  const id = process.env.BUSINESS_UPI_ID?.trim(),
    name = process.env.BUSINESS_UPI_NAME?.trim();
  if (demo()) return { id: "preview@invalid", name: "Trustify preview" };
  if (id && name && /^[\w.-]{2,100}@[a-zA-Z0-9.-]{2,50}$/.test(id))
    return { id, name };
}
export function link(b: Bill) {
  return issue({
    id: b.policy,
    receipt: b.id,
    amount: b.amount,
    demo: b.demo,
    exp: new Date(b.expires).getTime(),
  });
}
export async function invoice(token: string) {
  const q = quote(token);
  if (!q || q.order || !process.env.DATABASE_URL) return;
  const [row] =
    await database()`select b.id,b.status,b.amount,p.number,p.insurer,p.cover from trustify.billing b join trustify.policies p on p.id=b.policy where b.id=${q.receipt} and b.policy=${q.id} and b.amount=${q.amount} and b.demo=${q.demo} and b.expires>now() and b.status<>'Cancelled'`;
  return row;
}
