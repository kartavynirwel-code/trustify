import { destination, invoice } from "@/lib/billing";
import Reference from "./Reference";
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
  if (q && !q.order && process.env.DATABASE_URL) {
    const bill = await invoice(token),
      pay = destination();
    if (bill) {
      const params = new URLSearchParams({
        pa: pay?.id || "",
        pn: pay?.name || "",
        am: (q.amount / 100).toFixed(2),
        cu: "INR",
        tn: "Trustify " + q.receipt.slice(0, 8),
      })
        .toString()
        .replaceAll("+", "%20");
      return (
        <Page
          label="Trustify · Policy renewal"
          title={q.demo ? "Payment preview" : "Review payment"}
          description="A receipt confirms payment only. Your insurer confirms policy issuance separately."
        >
          <div className="glass panel grid gap-3">
            <h3>
              {bill.insurer} · {bill.cover} ending {bill.number.slice(-4)}
            </h3>
            <h2>{money(q.amount)}</h2>
            {bill.status !== "Quoted" ? (
              <p>
                {bill.status === "Pending"
                  ? "Reference submitted. Waiting for bank verification. Do not pay again."
                  : bill.status === "Approved"
                    ? "Payment confirmed."
                    : "Reference rejected. Contact Trustify for assistance."}
              </p>
            ) : !pay ? (
              <p>Payments are unavailable. Contact Trustify.</p>
            ) : (
              <>
                {q.demo ? (
                  <strong>Test only. Do not send money.</strong>
                ) : (
                  <>
                    <p>Verify the recipient in your UPI app before paying.</p>
                    <strong>
                      {pay.name} · {pay.id}
                    </strong>
                    <a className="btn" href={"upi://pay?" + params}>
                      Open UPI app
                    </a>
                  </>
                )}
                <Reference token={token} />
              </>
            )}
          </div>
        </Page>
      );
    }
  }
  const c =
    q && (q.order || !process.env.DATABASE_URL) && (await customer(q.id));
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
