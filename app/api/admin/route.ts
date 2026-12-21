import { makeLink } from "@/lib/payments";
import { cookies } from "next/headers";
import { z } from "zod";
import {
  demo,
  allowed,
  authenticated,
  body,
  duration,
  equal,
  fail,
  json,
  origin,
  required,
  session,
} from "@/lib/security";
import { customers } from "@/lib/customers";
import { price, send, received, preview } from "@/lib/messages";
const schema = z.discriminatedUnion("action", [
  z.object({
    action: z.literal("login"),
    password: z.string().min(1).max(256),
  }),
  z.object({ action: z.literal("logout") }),
  z.object({
    action: z.literal("quote"),
    id: z.string().max(80),
    amount: z.number().int().min(100).max(100000000),
  }),
  z.object({
    action: z.literal("broadcast"),
    confirm: z.literal(true),
    message: z
      .string()
      .trim()
      .min(1)
      .max(500)
      .regex(/^[^\x00-\x1f{}]+$/)
      .transform((s) => s.replace(/ +/g, " ")),
  }),
]);
export async function POST(req: Request) {
  const d = await body(req, schema);
  if (!d) return fail("Check your input and site URL.");
  const jar = await cookies();
  if (d.action === "login") {
    const ip = process.env.VERCEL
      ? req.headers.get("x-vercel-forwarded-for") ||
        req.headers.get("x-real-ip")
      : "local";
    if (!allowed(ip || "unknown"))
      return fail("Too many attempts. Try again in 10 minutes.", 429);
    if (!equal(d.password, required("ADMIN_PASSWORD", 12)))
      return fail("Incorrect password", 401);
    jar.set("trustify", session(), {
      httpOnly: true,
      secure: true,
      sameSite: "strict",
      path: "/",
      maxAge: duration,
    });
    return json({ ok: true });
  }
  if (d.action === "logout") {
    jar.delete("trustify");
    return json({ ok: true });
  }
  if (!authenticated(jar.get("trustify")?.value))
    return fail("Sign in again.", 401);
  const all = await customers();
  if (d.action === "broadcast") {
    const results = await Promise.all(
      all
        .filter((c) => c.whatsappOptIn)
        .map((c) =>
          send(c, {
            name: "general_announcement",
            owner: false,
            args: [c.name, d.message],
          }),
        ),
    );
    return json({ results });
  }
  const c = all.find((c) => c.id === d.id);
  if (!c || !c.whatsappOptIn) return fail("Unavailable or opted out.");
  let url;
  try {
    url = origin() + "/pay/" + (await makeLink(c.id, d.amount));
  } catch {
    return fail(
      "Cannot issue quote. Check payment secrets and Razorpay test keys.",
      502,
    );
  }
  const result = await send(c, price(c, d.amount, url));
  return json({
    url,
    results: [
      {
        ...result,
        receiptExample: demo()
          ? preview(received(c, d.amount, "pay_example"))
          : undefined,
      },
    ],
  });
}
