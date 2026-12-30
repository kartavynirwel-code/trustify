import { owner } from "@/lib/access";
import { commands, execute, Conflict } from "@/lib/office";
import { fail, json, origin } from "@/lib/security";
import { drain } from "@/lib/outbox";
import { after } from "next/server";
export const maxDuration = 300;
export async function POST(req: Request) {
  if (
    req.headers.get("origin") !== origin() ||
    !req.headers.get("content-type")?.startsWith("application/json")
  )
    return fail("Invalid origin.", 403);
  try {
    const id = await owner();
    if (!id || id === "local")
      return fail("Sign in on an approved device with PostgreSQL.", 401);
    const raw = await req.text();
    if (raw.length > 1500000) return fail("File too large.");
    const parsed = commands.safeParse(JSON.parse(raw));
    if (!parsed.success)
      return fail("Check " + parsed.error.issues[0].path.join(" · ") + ".");
    const d = parsed.data,
      result = await execute(id, d);
    if (["quote", "campaign", "review", "drain"].includes(d.action))
      after(async () => {
        try {
          await drain(500);
        } catch {
          console.error("Delivery worker interrupted");
        }
      });
    return json(result);
  } catch (e) {
    if (e instanceof Conflict) return fail(e.message, 409);
    const code = (e as { code?: string }).code;
    if (code === "23505")
      return fail(
        "Duplicate mobile, policy or existing pending/approved payment.",
        409,
      );
    if (code === "23503")
      return fail("Linked policies or payment history prevent deletion.", 409);
    return fail("Unable to save. Check configuration and refresh.", 503);
  }
}
