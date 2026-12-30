import { database } from "./leads";
import { demo, origin } from "./security";
import { enqueue } from "./outbox";
import { link, destination } from "./billing";
import { money } from "./catalog";
import {
  personSchema,
  policySchema,
  inspect,
  type Office,
  type Person,
  type Policy,
  type Bill,
} from "./records";
import { z } from "zod";
import { randomUUID } from "node:crypto";
import { recoveryHash, secret } from "./access";
import type { TransactionSql, Sql } from "postgres";

export async function records(sql: Sql | TransactionSql) {
  const people = await sql<
    Person[]
  >`select p.id,p.name,p.phone,p.service,p.marketing,p.evidence,p.version,s.phone is not null as stopped from trustify.people p left join trustify.stops s on p.phone=s.phone order by lower(p.name)`;
  const policies = await sql<
    Policy[]
  >`select id,person,number,cover,insurer,expiry::text,premium::float,version,followup from trustify.policies order by expiry`;
  return { people: Array.from(people), policies: Array.from(policies) };
}
export async function dashboard(device: string): Promise<Office> {
  const sql = database();
  const data = await records(sql);
  const bills = await sql<
    Bill[]
  >`select id,policy,amount,due::text,status,reference,created::text,expires::text,demo from trustify.billing where demo=${demo()} order by created desc`;
  const devices = await sql<
    Office["devices"]
  >`select id,label,state,last_seen::text,created::text from trustify.devices order by created desc`;
  const events = await sql<
    Office["events"]
  >`select event,target,device,created::text from trustify.events order by id desc limit 100`;
  const delivery = await sql<
    Office["delivery"]
  >`select recipient,status,template,created::text,demo from trustify.delivery order by created desc limit 500`;
  return {
    ...data,
    bills: [...bills],
    devices: [...devices],
    events: [...events],
    delivery: [...delivery],
    device,
    demo: demo(),
  };
}
const id = z.uuid(),
  checked = { id, version: id };
export const commands = z.discriminatedUnion("action", [
  z.object({
    action: z.literal("person"),
    edit: z.object(checked).optional(),
    data: personSchema,
    reconsent: z.boolean().optional(),
  }),
  z.object({
    action: z.literal("policy"),
    edit: z.object(checked).optional(),
    data: policySchema,
    person: id,
    renew: z.boolean(),
  }),
  z.object({
    action: z.literal("delete"),
    kind: z.enum(["person", "policy"]),
    ...checked,
  }),
  z.object({
    action: z.literal("import"),
    rows: z.array(z.array(z.string().max(1000)).max(11)).max(501),
    confirm: z.literal(true),
  }),
  z.object({
    action: z.literal("campaign"),
    batch: id,
    message: z
      .string()
      .trim()
      .min(1)
      .max(500)
      .regex(/^[^\x00-\x1f{}]+$/),
    targets: z.array(z.object(checked)).min(1).max(500),
    confirm: z.literal(true),
  }),
  z.object({
    action: z.literal("device"),
    id,
    state: z.enum(["approved", "revoked"]),
  }),
  z.object({ action: z.literal("recovery") }),
  z.object({
    action: z.literal("quote"),
    ...checked,
    amount: z.number().int().min(100).max(100000000),
    notify: z.boolean(),
  }),
  z.object({ action: z.literal("link"), id }),
  z.object({
    action: z.literal("review"),
    id,
    decision: z.enum(["Approved", "Rejected"]),
    verified: z.boolean(),
  }),
  z.object({ action: z.literal("drain") }),
  z.object({ action: z.literal("export") }),
]);
export class Conflict extends Error {}
function check(
  value: unknown,
  message = "Record changed. Refresh and try again.",
): asserts value {
  if (!value) throw new Conflict(message);
}
async function insertPerson(
  tx: TransactionSql,
  p: z.infer<typeof personSchema>,
) {
  const [row] = await tx`insert into trustify.people ${tx(p)} returning id`;
  return row.id as string;
}
async function cancel(tx: TransactionSql, policy: string) {
  const bills =
    await tx`select status from trustify.billing where policy=${policy} and status in ('Pending','Quoted') for update`;
  const pending = bills.some((b) => b.status === "Pending");
  check(!pending, "Review pending references first.");
  await tx`update trustify.billing set status='Cancelled' where policy=${policy} and status='Quoted'`;
}
export async function execute(device: string, d: z.infer<typeof commands>) {
  return database().begin(async (tx) => {
    const note = async (event: string, target?: string) => {
      await tx`insert into trustify.events(device,event,target) values(${device},${event},${target ?? null})`;
    };
    const [active] =
      await tx`select id from trustify.devices where id=${device} and state='approved' for share`;
    check(active, "Device unavailable.");
    switch (d.action) {
      case "device": {
        check(d.id !== device, "You cannot revoke your current device.");
        const [ok] =
          await tx`update trustify.devices set state=${d.state},session_key=null where id=${d.id} and (state='pending' or (state='approved' and ${d.state}='revoked')) returning id`;
        check(ok);
        await note("Device " + d.state, d.id);
        break;
      }
      case "recovery": {
        const recovery = secret();
        await tx`update trustify.owner set recovery_hash=${recoveryHash(recovery)}`;
        await note("Recovery code replaced");
        return { recovery };
      }
      case "person": {
        const p = d.data;
        if (p.service || p.marketing) {
          const [stop] =
            await tx`select phone from trustify.stops where phone=${p.phone}`;
          if (stop) {
            check(
              d.reconsent && p.evidence !== "WhatsApp STOP",
              "Record fresh permission before undoing STOP.",
            );
            await tx`delete from trustify.stops where phone=${p.phone}`;
            await note("Renewed permission", d.edit?.id);
          }
        }
        let person = d.edit?.id;
        if (d.edit) {
          const [old] =
            await tx`select * from trustify.people where id=${d.edit.id} and version=${d.edit.version} for update`;
          check(old);
          if (old.phone !== p.phone) {
            check(
              !(p.service || p.marketing) || d.reconsent,
              "Confirm consent for the new number.",
            );
            const policies =
              await tx`select id from trustify.policies where person=${old.id} for update`;
            for (const policy of policies) await cancel(tx, policy.id);
          }
          await tx`update trustify.people set ${tx(p)},version=gen_random_uuid(),changed=now() where id=${old.id}`;
        } else person = await insertPerson(tx, p);
        await note(
          (d.edit ? "Updated" : "Added") +
            " customer · service " +
            p.service +
            " · marketing " +
            p.marketing,
          person,
        );
        return { person };
      }
      case "policy": {
        if (d.edit) {
          const [old] =
            await tx`select id,expiry::text from trustify.policies where id=${d.edit.id} and person=${d.person} and version=${d.edit.version} for update`;
          check(old);
          check(
            !d.renew || d.data.expiry > old.expiry,
            "Renewal requires a later expiry date.",
          );
          await cancel(tx, old.id);
          await tx`update trustify.policies set ${tx(d.data)},version=gen_random_uuid(), renewed=case when ${d.renew} then now() else renewed end where id=${old.id}`;
          await note(
            d.renew
              ? "Renewed " + old.expiry + " to " + d.data.expiry
              : "Updated policy",
            old.id,
          );
        } else {
          const [row] =
            await tx`insert into trustify.policies ${tx({ ...d.data, person: d.person })} returning id`;
          await note("Added policy", row.id);
        }
        break;
      }
      case "delete": {
        const [ok] =
          d.kind === "person"
            ? await tx`delete from trustify.people where id=${d.id} and version=${d.version} returning id`
            : await tx`delete from trustify.policies where id=${d.id} and version=${d.version} returning id`;
        check(ok);
        await note("Deleted " + d.kind, d.id);
        break;
      }
      case "import": {
        const { people, policies } = await records(tx),
          report = inspect(d.rows, people, policies);
        const ids = new Map(people.map((p) => [p.phone, p.id]));
        const stops = await tx`select phone from trustify.stops`;
        const blocked = new Set(stops.map((r) => r.phone));
        const added = [],
          newPolicies = [];
        for (const row of report) {
          if (!("person" in row)) continue;
          const p = row.person;
          let person = ids.get(p.phone);
          if (!person) {
            person = randomUUID();
            ids.set(p.phone, person);
            added.push({
              ...p,
              id: person,
              ...(blocked.has(p.phone)
                ? {
                    service: false,
                    marketing: false,
                    evidence: "WhatsApp STOP",
                  }
                : {}),
            });
          }
          if (row.policy) newPolicies.push({ ...row.policy, person });
        }
        if (added.length) await tx`insert into trustify.people ${tx(added)}`;
        if (newPolicies.length)
          await tx`insert into trustify.policies ${tx(newPolicies)}`;
        const message =
          "Imported " +
          added.length +
          " customers and " +
          newPolicies.length +
          " policies";
        await note(message);
        return { message };
      }
      case "campaign": {
        const ids = [...new Set(d.targets.map((p) => p.id))];
        const people =
          await tx`select id,version,name,phone from trustify.people where marketing and id in ${tx(ids)} and not exists(select 1 from trustify.stops s where s.phone=people.phone) for share`;
        check(
          people.length === d.targets.length &&
            people.every((p) =>
              d.targets.some((t) => t.id === p.id && t.version === p.version),
            ),
          "Permissions changed. Review recipients again.",
        );
        const jobs = people.map((p) => ({
          key: (demo() ? "demo:" : "live:") + d.batch + ":" + p.id,
          recipient: p.name,
          person: p.id,
          phone: p.phone,
          template: "general_announcement",
          status: "Queued",
          demo: demo(),
          payload: tx.json({
            name: "general_announcement",
            args: [p.name, d.message],
            owner: false,
          }),
        }));
        const rows =
          await tx`insert into trustify.delivery ${tx(jobs)} on conflict(key) do nothing returning key`;
        await note("Campaign queued · " + rows.length, d.batch);
        return { message: rows.length + " queued. See Delivery for results." };
      }
      case "quote": {
        check(
          destination(),
          "Configure authorised business UPI details first.",
        );
        const [p] =
          await tx`select p.*,p.expiry::text as due,c.name,c.phone,c.service from trustify.policies p join trustify.people c on c.id=p.person where p.id=${d.id} and p.version=${d.version} for update`;
        check(p);
        check(!d.notify || p.service, "Service consent required.");
        await tx`update trustify.billing set status='Cancelled' where policy=${p.id} and status='Quoted' and demo=${demo()}`;
        const [b] = await tx<
          Bill[]
        >`insert into trustify.billing(id,policy,amount,due,demo,expires) values(gen_random_uuid(),${p.id},${d.amount},${p.due},${demo()},now()+interval '7 days') returning *`;
        const url = origin() + "/pay/" + link(b);
        if (d.notify)
          await enqueue(
            tx,
            "quote:" + b.id,
            {
              id: p.person,
              name: p.name,
              phone: p.phone,
              policy: p.id,
              due: p.due,
            },
            {
              name: "quote_with_link",
              owner: false,
              args: [p.name, p.number, money(b.amount), url],
            },
          );
        await note("Quote issued", b.id);
        return { url };
      }
      case "link": {
        const [b] = await tx<
          Bill[]
        >`select * from trustify.billing where id=${d.id} and demo=${demo()} and status='Quoted' and expires>now()`;
        check(b, "This quote expired or was replaced.");
        return { url: origin() + "/pay/" + link(b) };
      }
      case "review": {
        check(
          d.decision !== "Approved" || d.verified,
          "Verify bank credit first.",
        );
        const [b] =
          await tx`update trustify.billing set status=${d.decision},reviewed=now() where id=${d.id} and status='Pending' and demo=${demo()} returning *`;
        check(b);
        const [p] =
          await tx`select c.id,c.name,c.phone,c.service,p.number from trustify.policies p join trustify.people c on c.id=p.person where p.id=${b.policy}`;
        if (d.decision === "Approved" && p.service)
          await enqueue(
            tx,
            "receipt:" + b.id,
            { id: p.id, name: p.name, phone: p.phone },
            {
              name: "customer_receipt",
              owner: false,
              args: [p.name, money(b.amount), p.number, b.reference],
            },
          );
        await note("Payment " + d.decision, b.id);
        break;
      }
      default:
        await note(d.action);
    }
    return { ok: true };
  });
}
