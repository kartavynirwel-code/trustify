import { contact } from "@/lib/catalog";
import { demo } from "@/lib/security";
import { notifyOwner } from "@/lib/messages";
import { audit, owner } from "@/lib/access";
import { allowed, body, fail, json } from "@/lib/security";
import {
  database,
  requestSchema,
  editSchema,
  bookingConfigured,
  addLead,
  editLead,
} from "@/lib/leads";

// Public routing information only. Never return records or database credentials.
export async function GET() {
  return json({ online: bookingConfigured(), whatsapp: contact() });
}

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
      await notifyOwner(id, input.interest, input.preferred)
        .then(async (result) => {
          if (process.env.DATABASE_URL)
            await database()`insert into trustify.delivery(key,recipient,template,status,demo,provider)
         values(${"callback:" + id},'Owner','callback_received',${result.ok ? (demo() ? "Preview" : "Accepted") : "Failed"},${demo()},${"provider" in result ? result.provider : null}) on conflict do nothing`;
        })
        .catch(() => console.error("Callback alert failed"));
    return json({ ok: true });
  } catch (err) {
    const code = String((err as { code?: string })?.code ?? "");
    console.error(
      "Callback storage failed",
      !bookingConfigured()
        ? "Check DATABASE_URL"
        : code === "42P01"
          ? "Run setup:leads"
          : /^[A-Z0-9_]{3,32}$/.test(code)
            ? code
            : "Check server configuration",
    );
    return fail(
      "We couldn’t confirm your request. Please retry or contact Rishab.",
      503,
    );
  }
}

export async function PATCH(req: Request) {
  try {
    const device = await owner();
    if (!device) return fail("Please sign in again.", 401);
    const input = await body(req, editSchema);
    if (!input) return fail("Check the status, date and notes.");
    if (!(await editLead(input)))
      return fail("This request changed. Refresh and try again.", 409);
    await audit(device, "Lead " + input.action, input.id).catch(() =>
      console.error("Lead activity unavailable"),
    );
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
