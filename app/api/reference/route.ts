import { body, allowed, json, fail } from "@/lib/security";
import { invoice, destination } from "@/lib/billing";
import { database } from "@/lib/leads";
import { z } from "zod";
export async function POST(req: Request) {
  const d = await body(
    req,
    z
      .object({
        token: z.string().max(1024),
        reference: z
          .string()
          .trim()
          .regex(/^\d{12}$/),
      })
      .strict(),
  );
  if (!d || !destination()) return fail("Enter a 12-digit UPI reference.");
  const b = await invoice(d.token);
  if (!b || !allowed("ref:" + b.id, 5)) return fail("Link unavailable.", 403);
  try {
    const [ok] =
      await database()`update trustify.billing set status='Pending',reference=${d.reference},submitted=now() where id=${b.id} and status='Quoted' and expires>now() returning id`;
    return ok ? json({ ok: true }) : fail("Already submitted or expired.", 409);
  } catch {
    return fail("Reference could not be saved. Check for a duplicate.", 409);
  }
}
