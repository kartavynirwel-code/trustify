import { cookies } from "next/headers";
import { z } from "zod";
import { allowed, body, equal, fail, json, required } from "@/lib/security";
import { database } from "@/lib/leads";
import {
  owner,
  signIn,
  offline,
  secret,
  options,
  digest,
  recoveryHash,
  passwordHash,
  audit,
} from "@/lib/access";
const schema = z.discriminatedUnion("action", [
  z.object({ action: z.literal("logout") }),
  z.object({
    action: z.literal("login"),
    password: z.string().min(1).max(256),
    setup: z.string().max(256).optional(),
  }),
  z.object({
    action: z.literal("recover"),
    password: z.string().min(12).max(256),
    code: z.string().trim().length(64),
  }),
]);
export async function POST(req: Request) {
  try {
    const d = await body(req, schema);
    if (!d) return fail("Check your input and site URL.");
    const jar = await cookies();
    if (d.action === "logout") {
      const id = await owner();
      if (id && id !== "local") {
        await database()`update trustify.devices set session_key=null where id=${id}`;
        await audit(id, "Signed out");
      }
      jar.delete("trustify");
      return json({ ok: true });
    }
    const ip = process.env.VERCEL
      ? req.headers.get("x-vercel-forwarded-for") || "unknown"
      : "local";
    if (!allowed("login:" + ip, 10))
      return fail("Too many attempts. Wait ten minutes.", 429);
    if (offline()) {
      if (
        d.action !== "login" ||
        !equal(d.password, required("ADMIN_PASSWORD", 12))
      )
        return fail("Invalid credentials.", 401);
      await signIn("local");
      return json({ ok: true });
    }
    const sql = database();
    const result = await sql.begin(async (tx) => {
      const [account] =
        await tx`select * from trustify.owner where singleton for update`;
      let recovery: string | undefined;
      if (d.action === "recover") {
        if (
          !account.recovery_hash ||
          !equal(recoveryHash(d.code), account.recovery_hash)
        )
          return null;
        recovery = secret();
        await tx`update trustify.owner set password_hash=${await passwordHash(d.password)}, recovery_hash=${recoveryHash(recovery)}`;
        await tx`update trustify.devices set state='revoked',session_key=null`;
      } else {
        const saved = account.password_hash;
        if (
          !(saved
            ? equal(saved, await passwordHash(d.password, saved.split(":")[0]))
            : equal(d.password, required("ADMIN_PASSWORD", 12)))
        )
          return null;
        if (!account.recovery_hash) {
          const valid =
            d.setup &&
            (account.setup_hash
              ? equal(recoveryHash(d.setup), account.setup_hash)
              : equal(d.setup, required("ADMIN_SETUP_CODE", 24)));
          if (!valid) return { setup: true } as const;
          recovery = secret();
          await tx`update trustify.owner set setup_hash=null, recovery_hash=${recoveryHash(recovery)}`;
        }
      }
      const device = recovery
        ? secret()
        : jar.get("tf_device")?.value || secret();
      const [row] =
        await tx`insert into trustify.devices(token,label,state) values(${digest(device)},${(req.headers.get("user-agent") || "Browser").slice(0, 150)},${recovery ? "approved" : "pending"}) on conflict(token) do update set token=excluded.token returning id,state`;
      return { row, device, recovery };
    });
    if (!result) {
      await audit(null, "Sign-in failed");
      return fail("Invalid credentials.", 401);
    }
    if (result.setup)
      return fail("First device: enter the private ADMIN_SETUP_CODE.");
    const { device, row, recovery } = result;
    jar.set("tf_device", device, { ...options, maxAge: 365 * 86400 });
    if (row.state !== "approved") {
      await audit(row.id, "Access " + row.state);
      return fail(
        row.state === "revoked"
          ? "Device revoked. Use recovery or request access from a new browser."
          : "Pending approval. Match code " +
              row.id.slice(0, 8) +
              " on an approved device, then sign in again.",
        403,
      );
    }
    if (recovery)
      await audit(
        row.id,
        d.action === "recover" ? "Account recovered" : "First device approved",
      );
    await signIn(row.id);
    return json({ ok: true, recovery });
  } catch {
    return fail(
      "Cannot sign in. Check database setup and server secrets.",
      503,
    );
  }
}
