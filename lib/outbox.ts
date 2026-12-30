import type { Sql, TransactionSql } from "postgres";
import { database } from "./leads";
import { demo } from "./security";
import { deliver, type Message } from "./messages";
import { daysLeft, istDate } from "./dates";

type Target = {
  id: string;
  name: string;
  phone?: string;
  policy?: string;
  due?: string;
};
export async function enqueue(
  sql: TransactionSql | Sql,
  key: string,
  to: Target,
  m: Message,
) {
  const mode = demo();
  const inserted =
    await sql`insert into trustify.delivery(key,recipient,template,status,demo,payload,person,policy,due,phone)
 values(${(mode ? "demo:" : "live:") + key},${m.owner ? "Owner" : to.name},${m.name},'Queued',${mode},${sql.json(m)},${m.owner ? null : to.id},${to.policy ?? null},${to.due ?? null},${to.phone ?? null})
 on conflict(key) do nothing returning key`;
  return inserted.length;
}
export async function drain(limit = 25) {
  const sql = database();
  // Never replay uncertain sends after a worker is interrupted.
  await sql`update trustify.delivery set status='Check provider',payload=null where status='Sending' and updated<now()-interval '5 minutes'`;
  let handled = 0,
    failed = 0;
  async function worker() {
    while (handled < limit) {
      handled++;
      const [job] =
        await sql`update trustify.delivery set status='Sending', updated=now() where key=(select key from trustify.delivery where status='Queued' and demo=${demo()} order by created for update skip locked limit 1) returning *`;
      if (!job) return;
      const msg = job.payload as Message;
      let status = "Skipped",
        provider: string | null = null;
      try {
        let eligible = msg.owner;
        if (!msg.owner) {
          const [p] =
            await sql`select * from trustify.people where id=${job.person} and phone=${job.phone} and not exists(select 1 from trustify.stops where phone=${job.phone})`;
          eligible =
            !!p &&
            (msg.name === "general_announcement" ? p.marketing : p.service);
        }
        if (job.policy) {
          const [current] =
            await sql`select expiry::text,followup from trustify.policies where id=${job.policy} and expiry=${job.due}`;
          eligible = eligible && !!current;
          if (eligible && msg.name === "quote_with_link") {
            const id = job.key.split(":").at(-1);
            const [open] =
              await sql`select id from trustify.billing where id=${id} and status='Quoted' and expires>now()`;
            eligible = !!open;
          }
          if (
            eligible &&
            ["owner_alert", "expiry_reminder"].includes(msg.name)
          ) {
            const left = daysLeft(current.expiry, istDate());
            eligible =
              job.key.endsWith(":" + left) && (left !== 3 || current.followup);
          }
        }
        if (eligible) {
          const r = await deliver(
            { id: job.key, phone: job.phone, whatsappOptIn: true },
            msg,
          );
          status = r.ok ? (demo() ? "Preview" : "Accepted") : "Failed";
          provider = "provider" in r ? r.provider : null;
        }
      } catch {
        status = "Failed";
      }
      if (status === "Failed") failed++;
      await sql`update trustify.delivery set status=${status},provider=${provider},payload=null,updated=now() where key=${job.key}`;
    }
  }
  await Promise.all(Array.from({ length: Math.min(limit, 5) }, worker));
  return failed;
}
