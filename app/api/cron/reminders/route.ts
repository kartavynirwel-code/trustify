import { customers } from "@/lib/customers";
import { istDate } from "@/lib/dates";
import { reminder, send } from "@/lib/messages";
import { equal, fail, json } from "@/lib/security";
export const dynamic = "force-dynamic";
export async function GET(req: Request) {
  const key = process.env.CRON_SECRET;
  if (!key || !equal(req.headers.get("authorization") || "", "Bearer " + key))
    return fail("Unauthorized", 401);
  const today = istDate(),
    all = await customers(today);
  const results = await Promise.all(
    all.map(async (c) => {
      const m = reminder(c, today);
      return m ? send(c, m) : null;
    }),
  );
  return json({
    checked: all.length,
    attempted: results.filter(Boolean).length,
    failed: results.filter((r) => r && !r.ok).length,
  });
}
