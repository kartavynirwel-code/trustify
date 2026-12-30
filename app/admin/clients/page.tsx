import "../crm.css";
import { cookies } from "next/headers";
import Link from "next/link";
import { redirect } from "next/navigation";
import { Highlight } from "@/components/Page";
import { authenticated } from "@/lib/security";
import { customers } from "@/lib/customers";
import { listLeads } from "@/lib/leads";
import { clientProfiles } from "@/lib/pipeline";
import Clients from "./Clients";

export const metadata = {
  title: "Client 360 | Trustify",
  robots: { index: false, follow: false },
};

export default async function ClientsPage({searchParams}: {
  searchParams: Promise<{id?: string}>;
}) {
  if (!authenticated((await cookies()).get("trustify")?.value)) redirect("/admin");
  const { id } = await searchParams;
  const rows = await listLeads().catch(() => null);
  const profiles = rows && clientProfiles(rows, await customers());
  return <section className="owner-board">
    <div className="sunny">
      <div className="wrap board-title">
        <Link className="crumb" href="/admin/leads">← Lead pipeline</Link>
        <h1>Client <Highlight>360</Highlight></h1>
      </div>
    </div>
    <div className="wrap board-content">
      {!profiles ? <p role="alert">Client records are unavailable. Check the lead database connection.</p> :
        !profiles.length ? <div className="crm-line"><p>Mark a lead as Won to see their client profile here.</p><Link href="/admin/leads" className="btn">Open pipeline</Link></div> :
        <Clients key={id} profiles={profiles} initial={id}/>}
    </div>
  </section>;
}
