import { z } from "zod";
import { body, fail, json, quote } from "@/lib/security";
import { checkOrder, mock } from "@/lib/payments";
import { customer } from "@/lib/customers";
export async function POST(req: Request) {
  const input = await body(
    req,
    z.object({ token: z.string().max(1024) }).strict(),
  );
  const q = input && quote(input.token);
  if (!q || !(await customer(q.id)))
    return fail("Invalid or expired link.", 403);
  if (mock() && !q.order) return json({ demo: true });
  try {
    const o = await checkOrder(q);
    if (o.status === "paid" || o.amount_paid > 0)
      return fail("This quote has already been paid.", 409);
    return json({ id: o.id, amount: o.amount, currency: o.currency });
  } catch {
    return fail("Unable to verify order.", 502);
  }
}
