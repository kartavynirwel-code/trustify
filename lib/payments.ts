import { z } from "zod";
import { Quote, draft, issue, required, equal, mac, demo } from "./security";
const order = z.object({
  id: z.string().regex(/^order_[a-zA-Z0-9]+$/),
  amount: z.number().int(),
  currency: z.string(),
  receipt: z.string(),
  amount_paid: z.number(),
  status: z.enum(["created", "attempted", "paid"]),
  notes: z.object({ customer: z.string(), proof: z.string() }),
});
export const mock = () =>
  demo() &&
  !process.env.NEXT_PUBLIC_RAZORPAY_KEY_ID &&
  !process.env.RAZORPAY_KEY_SECRET;
async function api(path: string, payload?: object) {
  const key = required("NEXT_PUBLIC_RAZORPAY_KEY_ID");
  if (!/^rzp_test_[a-zA-Z0-9]+$/.test(key)) throw Error("Test keys only");
  const auth = Buffer.from(
    key + ":" + required("RAZORPAY_KEY_SECRET"),
  ).toString("base64");
  const res = await fetch("https://api.razorpay.com/v1/orders" + path, {
    method: payload ? "POST" : "GET",
    cache: "no-store",
    signal: AbortSignal.timeout(10000),
    headers: {
      Authorization: "Basic " + auth,
      "Content-Type": "application/json",
    },
    body: payload ? JSON.stringify(payload) : undefined,
  });
  if (!res.ok) throw Error("Razorpay unavailable");
  return res.json();
}
const proof = (receipt: string, id: string, amount: number) =>
  mac(
    JSON.stringify(["order", receipt, id, amount]),
    required("PAYMENT_LINK_SECRET", 32),
  );
export async function getOrder(id: string) {
  const o = order.parse(await api("/" + id));
  if (
    o.id !== id ||
    o.currency !== "INR" ||
    !equal(o.notes.proof, proof(o.receipt, o.notes.customer, o.amount))
  )
    throw Error("Unrecognized order");
  return o;
}
// Allocate once before signing. Concurrent pay clicks can only reopen this order.
export async function makeLink(id: string, amount: number) {
  const q = draft(id, amount);
  if (!mock()) {
    const existing = z
      .object({ items: z.array(z.unknown()) })
      .parse(await api("?receipt=" + q.receipt));
    if (existing.items.length) throw Error("Receipt already used");
    const o = order.parse(
      await api("", {
        receipt: q.receipt,
        amount,
        currency: "INR",
        notes: { customer: id, proof: proof(q.receipt, id, amount) },
      }),
    );
    if (
      o.receipt !== q.receipt ||
      o.amount !== amount ||
      o.status !== "created"
    )
      throw Error("Invalid order");
    q.order = o.id;
  }
  return issue(q);
}
export async function checkOrder(q: Quote) {
  if (!q.order) throw Error();
  const o = await getOrder(q.order);
  if (
    o.amount !== q.amount ||
    o.receipt !== q.receipt ||
    o.notes.customer !== q.id
  )
    throw Error();
  return o;
}
export function validCheckout(q: Quote, payment: string, signature: string) {
  return (
    !!q.order &&
    equal(
      mac(q.order + "|" + payment, required("RAZORPAY_KEY_SECRET")),
      signature,
    )
  );
}
