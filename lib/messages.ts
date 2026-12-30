import { Customer } from "./customers";
import { daysLeft, display } from "./dates";
import { money } from "./catalog";
import { demo, required, origin } from "./security";
export const templates = {
  callback_received:
    "Trustify received a new {{1}} callback request. Preferred time (IST) is {{2}}. Review it at {{3}} in your dashboard.",
  owner_alert:
    "Trustify renewal: {{1}}, policy {{2}}, expires on {{3}}. Please update the quotation price. Admin: {{4}} for renewal details.",
  expiry_reminder:
    "Hello {{1}}, your {{2}} policy {{3}} expires on {{4}}. Reply to Trustify for renewal assistance.",
  quote_with_link:
    "Hello {{1}}, your renewal quote for policy {{2}} is {{3}}. Pay here: {{4}} within seven days.",
  general_announcement:
    "Hello {{1}}, a message from Trustify: {{2}}. Reply STOP to opt out.",
  customer_receipt:
    "Hello {{1}}, Trustify confirms receipt of {{2}} for policy {{3}}. Reference: {{4}}. This receipt does not confirm policy issuance.",
  payment_received:
    "Trustify received {{1}} from {{2}} for policy {{3}}. Payment ID: {{4}}.",
};
type Name = keyof typeof templates;
export type Message = { name: Name; args: string[]; owner: boolean };
export function reminder(c: Customer, today: string): Message | undefined {
  const days = daysLeft(c.expiryDate, today);
  if (days === 8)
    return {
      owner: true,
      name: "owner_alert",
      args: [
        c.name,
        c.policyType + " " + c.policyNumber,
        display(c.expiryDate),
        origin() + "/admin",
      ],
    };
  if ((days === 7 || (days === 3 && c.followup)) && c.whatsappOptIn)
    return {
      owner: false,
      name: "expiry_reminder",
      args: [c.name, c.policyType, c.policyNumber, display(c.expiryDate)],
    };
}
export const price = (c: Customer, amount: number, url: string): Message => ({
  owner: false,
  name: "quote_with_link",
  args: [c.name, c.policyNumber, money(amount), url],
});
export const received = (c: Customer, amount: number, id: string): Message => ({
  owner: true,
  name: "payment_received",
  args: [money(amount), c.name, c.policyNumber, id],
});
export const preview = (m: Message) =>
  templates[m.name].replace(/{{(\d+)}}/g, (_, n) => m.args[Number(n) - 1]);
export function notifyOwner(id: string, interest: string, preferred: string) {
  return deliver(
    { id },
    {
      owner: true,
      name: "callback_received",
      args: [interest, preferred, origin() + "/admin/leads"],
    },
  );
}
export function send(c: Customer, m: Message) {
  return deliver(c, m);
}
export async function deliver(
  c: Pick<Customer, "id"> & Partial<Pick<Customer, "phone" | "whatsappOptIn">>,
  m: Message,
) {
  const base = { id: c.id, template: m.name };
  if (!m.owner && !c.whatsappOptIn)
    return { ...base, ok: false, status: "Opted out" };
  if (demo()) {
    const text = preview(m);
    console.info("[DEMO]", m.name);
    return { ...base, ok: true, status: "Preview only", preview: text };
  }
  try {
    const phone = (
      m.owner ? required("OWNER_WHATSAPP_NUMBER") : (c.phone ?? "")
    ).replace(/^\+/, "");
    const version = required("WHATSAPP_API_VERSION"),
      sender = required("WHATSAPP_PHONE_NUMBER_ID");
    if (
      !/^91[6-9]\d{9}$/.test(phone) ||
      !/^v\d+\.\d+$/.test(version) ||
      !/^\d+$/.test(sender)
    )
      throw Error();
    const res = await fetch(
      "https://graph.facebook.com/" + version + "/" + sender + "/messages",
      {
        method: "POST",
        signal: AbortSignal.timeout(8000),
        headers: {
          Authorization: "Bearer " + required("WHATSAPP_ACCESS_TOKEN"),
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          messaging_product: "whatsapp",
          to: phone,
          type: "template",
          template: {
            name: m.name,
            language: { code: "en_US" },
            components: [
              {
                type: "body",
                parameters: m.args.map((text) => ({ type: "text", text })),
              },
            ],
          },
        }),
      },
    );
    const provider = (await res.json()).messages?.[0]?.id;
    if (!res.ok || typeof provider !== "string") throw Error();
    return { ...base, ok: true, provider, status: "Accepted by WhatsApp" };
  } catch {
    console.error("WhatsApp failed", base);
    return {
      ...base,
      ok: false,
      status: "Failed. Check number, template and WhatsApp configuration.",
    };
  }
}
