import { customers } from "@/lib/customers";
import { istDate, daysLeft } from "@/lib/dates";
import { reminder, send } from "@/lib/messages";
import { equal, fail, json, demo } from "@/lib/security";
import { database } from "@/lib/leads";
import { enqueue, drain } from "@/lib/outbox";
export const dynamic = "force-dynamic";
export const maxDuration = 300;
export async function GET(req: Request) {
  const key = process.env.CRON_SECRET;
  if (!key || !equal(req.headers.get("authorization") || "", "Bearer " + key))
    return fail("Unauthorized", 401);
  const today = istDate(),
    all = await customers(today);
  let attempted = 0,
    failed = 0;
  for (const c of all) {
    const message = reminder(c, today);
    if (!message) continue;
    if (!c.person) {
      if (demo()) {
        attempted++;
        if (!(await send(c, message)).ok) failed++;
      }
      continue;
    }
    attempted += await enqueue(
      database(),
      ["renewal", c.id, c.expiryDate, daysLeft(c.expiryDate, today)].join(":"),
      {
        id: c.person,
        name: c.name,
        phone: c.phone,
        policy: c.id,
        due: c.expiryDate,
      },
      message,
    );
  }
  if (process.env.DATABASE_URL) failed += await drain(500);
  return json({ checked: all.length, attempted, failed });
}
