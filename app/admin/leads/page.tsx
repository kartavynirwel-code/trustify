import "../crm.css";
import { Highlight } from "@/components/Page";
import Analytics from "./Analytics";
import { cookies } from "next/headers";
import Link from "next/link";
import { redirect } from "next/navigation";
import { authenticated } from "@/lib/security";
import { loadAdminLeads } from "@/lib/leads";
import Inbox from "./Inbox";

export const metadata = {
  title: "Lead pipeline | Trustify",
  robots: { index: false, follow: false },
};
export default async function Leads() {
  if (!authenticated((await cookies()).get("trustify")?.value))
    redirect("/admin");
  const { rows, warning } = await loadAdminLeads();
  return (
    <section className="owner-board">
      <div className="sunny">
        <div className="wrap board-title">
          <Link className="crumb" href="/admin">
            ← Policy dashboard
          </Link>
          <h1>
            Lead <Highlight>pipeline</Highlight>
          </h1>
        </div>
      </div>
      <div className="wrap board-content">
        <div className="crm-line"><p className="lead-intro">
          Visitors requested a call about their enquiry. Marketing permission is
          separate.
        </p><Link className="btn" href="/admin/clients">View clients →</Link></div>
        {rows ? (
          <>
            <Analytics rows={rows} />
            <Inbox rows={rows} />
          </>
        ) : (
          <p role="alert">
            Lead storage is unavailable. {warning}
          </p>
        )}
      </div>
    </section>
  );
}
