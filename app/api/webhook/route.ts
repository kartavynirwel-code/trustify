import { z } from "zod";
import { equal, fail, json, mac, required } from "@/lib/security";
import { getOrder } from "@/lib/payments";
import { customer } from "@/lib/customers";
import { received, send } from "@/lib/messages";
const handled = new Map<string, number>();
const payment = z.object({
  id: z.string().regex(/^pay_[A-Za-z0-9]+$/),
  order_id: z.string().regex(/^order_[A-Za-z0-9]+$/),
  status: z.literal("captured"),
  currency: z.literal("INR"),
  amount: z.number().int().positive(),
});
export async function POST(req: Request) {
  const raw = Buffer.from(await req.arrayBuffer());
  if (
    !equal(
      mac(raw, required("RAZORPAY_WEBHOOK_SECRET")),
      req.headers.get("x-razorpay-signature") || "",
    )
  )
    return fail("Invalid signature", 401);
  let event;
  try {
    event = JSON.parse(raw.toString());
  } catch {
    return fail("Invalid payload");
  }
  if (event?.event !== "payment.captured") return json({ ignored: true });
  const p = payment.safeParse(event.payload?.payment?.entity).data;
  if (!p) return fail("Invalid payment");
  for (const [id, t] of handled)
    if (Date.now() - t > 86400000) handled.delete(id);
  if (handled.has(p.id)) return json({ duplicate: true });
  try {
    const o = await getOrder(p.order_id);
    if (
      o.amount !== p.amount ||
      o.amount_paid !== p.amount ||
      o.status !== "paid"
    )
      return fail("Capture not reconciled", 503);
    const c = await customer(o.notes.customer);
    if (!c) return fail("Unknown policy");
    const result = await send(c, received(c, p.amount, p.id));
    if (!result.ok) return fail("Notification failed", 503);
    handled.set(p.id, Date.now());
    return json({ ok: true });
  } catch {
    return fail("Order lookup failed", 503);
  }
}
