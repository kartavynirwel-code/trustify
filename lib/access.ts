import { cookies } from "next/headers";
import { database } from "./leads";
import {
  authenticated,
  mac,
  required,
  duration,
  session,
  demo,
  origin,
} from "./security";
import { createHash, randomBytes, scrypt } from "node:crypto";
import { promisify } from "node:util";
export const secret = () => randomBytes(32).toString("hex");
export const recoveryHash = (raw: string) =>
  createHash("sha256").update(raw).digest("hex");
export const digest = (raw: string) => mac(raw, required("SESSION_SECRET", 32));
export async function passwordHash(password: string, salt = secret()) {
  const hash = (await promisify(scrypt)(password, salt, 64)) as Buffer;
  return salt + ":" + hash.toString("hex");
}
export function offline() {
  return (
    !process.env.DATABASE_URL &&
    demo() &&
    !process.env.VERCEL &&
    !process.env.NETLIFY &&
    ["localhost", "127.0.0.1"].includes(new URL(origin()).hostname)
  );
}
export async function owner() {
  const jar = await cookies(),
    login = jar.get("trustify")?.value,
    device = jar.get("tf_device")?.value;
  if (!login || !authenticated(login)) return null;
  if (offline()) return "local";
  if (!device) return null;
  const [row] =
    await database()`select id from trustify.devices where token=${digest(device)} and state='approved' and session_key=${digest(login)} and expires>now()`;
  return row?.id as string | undefined;
}
export async function audit(id: string | null, event: string, target?: string) {
  if (id === "local") return;
  await database()`insert into trustify.events(device,event,target) values(${id},${event},${target ?? null})`;
}
export const options = {
  httpOnly: true,
  secure: true,
  sameSite: "strict",
  path: "/",
} as const;
export async function signIn(id: string) {
  const token = session();
  if (id !== "local") {
    const [ok] =
      await database()`update trustify.devices set last_seen=now(),session_key=${digest(token)},expires=now()+interval '8 hours' where id=${id} and state='approved' returning id`;
    if (!ok) throw Error("Unapproved");
    await audit(id, "Signed in");
  }
  (await cookies()).set("trustify", token, { ...options, maxAge: duration });
}
