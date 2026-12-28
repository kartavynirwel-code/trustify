import { quote } from "@/lib/security";
import { customer } from "@/lib/customers";
import { money } from "@/lib/catalog";
import Link from "next/link";
import Page from "@/components/Page";
import Pay from "./Pay";
export const dynamic = "force-dynamic";
export const metadata = { robots: { index: false, follow: false } };
export default async function Payment({
  params,
}: {
  params: Promise<{ token: string }>;
}) {
  const { token } = await params,
    q = quote(token);
  const c = q && (await customer(q.id));
  if (!q || !c)
    return (
      <Page label="Trustify" title="Invalid or expired payment link">
        <p>Contact Rishab Sareen for a new quotation.</p>
        <Link className="btn mt-6" href="/contact">
          Contact Rishab
        </Link>
      </Page>
    );
  return (
    <Page
      label="Policy renewal"
      title="Review your quote"
      description="Check your name, insurer and policy number before continuing. Contact Rishab if anything looks incorrect."
      split
    >
      <div className="glass panel">
        <img width={90} src="/logo.png" className="rounded-xl" alt="Trustify" />
        <h3>{c.name}</h3>
        <p>
          {c.policyType} insurance · {c.insurer}
          <br />
          Policy ending in {c.policyNumber.slice(-4)}
        </p>
        <h2>{money(q.amount)}</h2>
        <p>
          {q.order ? "Razorpay test checkout" : "Demo preview"} · No real money
          will be transferred.
        </p>
        <Pay token={token} />
      </div>
    </Page>
  );
}
