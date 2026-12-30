import "../crm.css";
import { owner } from "@/lib/access";
import Link from "next/link";
import { redirect } from "next/navigation";
import { Highlight } from "@/components/Page";

import { customers } from "@/lib/customers";
import { loadAdminLeads } from "@/lib/leads";
import { clientProfiles } from "@/lib/pipeline";
import Clients from "./Clients";

export const metadata = {
  title: "Client 360 | Trustify",
  robots: { index: false, follow: false },
};

export default async function ClientsPage({
  searchParams,
}: {
  searchParams: Promise<{ id?: string }>;
}) {
  if (!(await owner())) redirect("/admin");
  const { id } = await searchParams;
  const { rows, warning } = await loadAdminLeads();
  const profiles = rows && clientProfiles(rows, await customers());
  return (
    <section className="owner-board">
      <div className="sunny">
        <div className="wrap board-title">
          <Link className="crumb" href="/admin/leads">
            ← Lead pipeline
          </Link>
          <h1>
            Client <Highlight>360</Highlight>
          </h1>
        </div>
      </div>
      <div className="wrap board-content">
        {!profiles ? (
          <p role="alert">Client records are unavailable. {warning}</p>
        ) : !profiles.length ? (
          <div className="crm-line">
            <p>Mark a lead as Won to see their client profile here.</p>
            <Link href="/admin/leads" className="btn">
              Open pipeline
            </Link>
          </div>
        ) : (
          <Clients key={id} profiles={profiles} initial={id} />
        )}
      </div>
    </section>
  );
}
