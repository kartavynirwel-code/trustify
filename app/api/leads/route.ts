import { notifyOwner } from "@/lib/messages";
import { cookies } from "next/headers";
import { allowed, authenticated, body, fail, json } from "@/lib/security";
import { requestSchema, editSchema, addLead, editLead } from "@/lib/leads";

export async function POST(req: Request) {
  try {
    const ip = process.env.VERCEL
      ? req.headers.get("x-vercel-forwarded-for")
      : process.env.NETLIFY
        ? req.headers.get("x-nf-client-connection-ip")
        : "local";
    if (!allowed("callback:" + (ip || "unknown"), 8))
      return fail("Too many requests. Please try again later.", 429);
    const input = await body(req, requestSchema);
    if (!input)
      return fail(
        "Check your name and 10-digit mobile number, and confirm permission to call.",
      );
    const id = await addLead(input);
    if (id)
      await notifyOwner(id, input.interest, input.preferred).catch(() =>
        console.error("Callback alert failed"),
      );
    return json({ ok: true });
  } catch {
    return fail(
      "Online callback booking is unavailable. You can contact Rishab directly instead.",
      503,
    );
  }
}

export async function PATCH(req: Request) {
  try {
    if (!authenticated((await cookies()).get("trustify")?.value))
      return fail("Please sign in again.", 401);
    const input = await body(req, editSchema);
    if (!input) return fail("Check the status, date and notes.");
    if (!(await editLead(input)))
      return fail("This request changed. Refresh and try again.", 409);
    return json({ ok: true });
  } catch (error) {
    if (
      (error as { code?: string }).code === "23505" ||
      String(error).includes("UNIQUE constraint")
    )
      return fail(
        "Another open request already exists for this number and cover.",
        409,
      );
    return fail("Unable to save. Please retry.", 503);
  }
}
