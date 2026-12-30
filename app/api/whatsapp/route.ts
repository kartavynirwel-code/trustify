import { database } from "@/lib/leads";
import { equal, mac, fail, json } from "@/lib/security";
export function GET(req: Request) {
  const q = new URL(req.url).searchParams;
  const token = process.env.WHATSAPP_VERIFY_TOKEN;
  if (
    !token ||
    q.get("hub.mode") !== "subscribe" ||
    !equal(token, q.get("hub.verify_token") || "")
  )
    return fail("Forbidden", 403);
  return new Response(q.get("hub.challenge"), {
    headers: { "Content-Type": "text/plain" },
  });
}
export async function POST(req: Request) {
  const secret = process.env.WHATSAPP_APP_SECRET,
    raw = Buffer.from(await req.arrayBuffer());
  if (
    !secret ||
    !equal(
      "sha256=" + mac(raw, secret),
      req.headers.get("x-hub-signature-256") || "",
    )
  )
    return fail("Invalid signature", 401);
  const sql = database();
  try {
    for (const entry of JSON.parse(raw.toString()).entry ?? [])
      for (const { value: v } of entry.changes ?? []) {
        if (
          !process.env.WHATSAPP_PHONE_NUMBER_ID ||
          v?.metadata?.phone_number_id !== process.env.WHATSAPP_PHONE_NUMBER_ID
        )
          continue;
        for (const s of v.statuses ?? []) {
          if (!["sent", "delivered", "read", "failed"].includes(s.status))
            continue;
          await sql`update trustify.delivery set status=${s.status},updated=now() where provider=${s.id} and not demo and (status='Accepted' or status='sent' or (status='delivered' and ${s.status}='read'))`;
        }
        for (const msg of v.messages ?? []) {
          if (
            !/^(stop|unsubscribe|opt out|cancel|बंद)$/i.test(
              (msg.text?.body || msg.button?.text || "").trim(),
            ) ||
            !/^91[6-9]\d{9}$/.test(msg.from)
          )
            continue;
          const phone = "+" + msg.from;
          await sql.begin(async (tx) => {
            await tx`insert into trustify.stops(phone) values(${phone}) on conflict do nothing`;
            await tx`update trustify.people set service=false,marketing=false,version=gen_random_uuid(),changed=now(),evidence='WhatsApp STOP' where phone=${phone}`;
          });
        }
      }
    return json({ ok: true });
  } catch {
    return fail("Could not record update", 503);
  }
}
