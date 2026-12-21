import { z } from "zod";
import { body, fail, json, quote } from "@/lib/security";
import { checkOrder, validCheckout } from "@/lib/payments";
export async function POST(req: Request) {
  const d = await body(
    req,
    z.object({
      token: z.string().max(1024),
      razorpay_order_id: z.string(),
      razorpay_payment_id: z.string().regex(/^pay_[A-Za-z0-9]+$/),
      razorpay_signature: z.string().regex(/^[a-f0-9]{64}$/),
    }),
  );
  const q = d && quote(d.token);
  if (
    !d ||
    !q ||
    q.order !== d.razorpay_order_id ||
    !validCheckout(q, d.razorpay_payment_id, d.razorpay_signature)
  )
    return fail("Invalid checkout.", 403);
  try {
    return json({ paid: (await checkOrder(q)).status === "paid" });
  } catch {
    return fail("Unable to confirm capture.", 502);
  }
}
