import { createHmac, timingSafeEqual, randomUUID } from "node:crypto";
import { z } from "zod";
export const demo = () => process.env.DEMO_MODE !== "false";
export function required(name: string, min = 1) {
  const value = process.env[name];
  if (!value || value.length < min)
    throw Error("Missing configuration: " + name);
  return value;
}
export const origin = () => new URL(required("NEXT_PUBLIC_SITE_URL")).origin;
export const equal = (a: string, b: string) => {
  const x = Buffer.from(a),
    y = Buffer.from(b);
  return x.length === y.length && timingSafeEqual(x, y);
};
export const mac = (data: string | Buffer, key: string) =>
  createHmac("sha256", key).update(data).digest("hex");
function signingKey(key: string) {
  if (
    key === "PAYMENT_LINK_SECRET" &&
    demo() &&
    !process.env.PAYMENT_LINK_SECRET
  ) {
    return mac("trustify:preview-link:v1", required("SESSION_SECRET", 32));
  }
  return required(key, 32);
}
function sign(payload: object, key: string) {
  const body = Buffer.from(JSON.stringify(payload)).toString("base64url");
  return body + "." + mac(body, signingKey(key));
}
function read(token: string, key: string) {
  if (token.length > 1024) return;
  const [body, sig, ...extra] = token.split(".");
  if (!body || !sig || extra.length || !equal(sig, mac(body, signingKey(key))))
    return;
  try {
    const value = JSON.parse(Buffer.from(body, "base64url").toString());
    if (value.exp > Date.now()) return value;
  } catch {}
}
export const duration = 8 * 3600;
export const session = () =>
  sign(
    { kind: "admin", nonce: randomUUID(), exp: Date.now() + duration * 1000 },
    "SESSION_SECRET",
  );
export const authenticated = (token?: string) =>
  !!token && read(token, "SESSION_SECRET")?.kind === "admin";
const schema = z.object({
  id: z.string().min(1),
  amount: z.number().int().min(100).max(100000000),
  receipt: z.string().uuid(),
  exp: z.number(),
  demo: z.boolean(),
  order: z.string().optional(),
});
export function draft(id: string, amount: number) {
  return schema.parse({
    id,
    amount,
    receipt: randomUUID(),
    exp: Date.now() + 7 * 86400000,
    demo: demo(),
  });
}
export function issue(q: z.infer<typeof schema>) {
  return sign(schema.parse(q), "PAYMENT_LINK_SECRET");
}
export function quote(token: string) {
  const q = schema.safeParse(read(token, "PAYMENT_LINK_SECRET"));
  return q.success && q.data.demo === demo() ? q.data : undefined;
}
export type Quote = NonNullable<ReturnType<typeof quote>>;
const hits = new Map<string, { count: number; until: number }>();
export function allowed(ip: string, limit = 5) {
  const now = Date.now();
  for (const [key, v] of hits) if (v.until <= now) hits.delete(key);
  if (!hits.has(ip)) {
    if (hits.size >= 10000) return false;
    hits.set(ip, { count: 0, until: now + 600000 });
  }
  return ++hits.get(ip)!.count <= limit;
}
export const json = (data: unknown, status = 200) =>
  Response.json(data, {
    status,
    headers: { "Cache-Control": "private, no-store" },
  });
export const fail = (error: string, status = 400) => json({ error }, status);
export async function body<T>(req: Request, schema: z.ZodType<T>) {
  if (
    req.headers.get("origin") !== origin() ||
    !req.headers.get("content-type")?.startsWith("application/json")
  )
    return;
  const raw = await req.text();
  if (raw.length > 8192) return;
  try {
    return schema.safeParse(JSON.parse(raw)).data;
  } catch {
    return;
  }
}
