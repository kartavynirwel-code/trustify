"use client";
import { useState } from "react";
import { Phone } from "lucide-react";
import { column, labels, type clientProfiles } from "@/lib/pipeline";
import { display } from "@/lib/dates";
import { money } from "@/lib/catalog";

export default function Clients({profiles,initial}:{
  profiles: ReturnType<typeof clientProfiles>;
  initial?: string;
}) {
  const [query, search] = useState("");
  const [selected, select] = useState(initial);
  const matches = profiles.filter(p => [p.name,p.phone,...p.leads.map(r=>r.interest)]
    .join(" ").toLowerCase().includes(query.trim().toLowerCase()));
  const person = selected ? matches.find(p=>p.leads.some(r=>r.id===selected)) : matches[0];
  const latest = person?.leads[0];
  return <div className="client-book">
    <aside>
      <label>Clients ({matches.length})
        <input type="search" value={query} placeholder="Name, mobile or cover" onChange={e=>{search(e.target.value);select(undefined)}}/>
      </label>
      <div className="client-list">
        {matches.map(p=><button key={p.id} aria-pressed={p===person} onClick={()=>select(p.id)}>
          <strong>{p.name}</strong>{p.phone}
        </button>)}
      </div>
    </aside>
    {!person || !latest ? <p role="status">{matches.length ? "Choose a client to view their profile." : "No matching clients."}</p> :
    <article className="client-file">
      <div className="crm-line">
        <h2>{person.name}</h2>
        <a className="btn" href={"tel:"+person.phone}><Phone size={16}/>{person.phone}</a>
      </div>
      <dl>
        <div><dt>Preferred call time</dt><dd>{latest.preferred} · IST</dd></div>
        <div><dt>First enquiry</dt><dd>{display(person.leads[person.leads.length-1].created)}</dd></div>
        <div><dt>Won enquiries</dt><dd>{person.leads.filter(r=>r.stage==="Converted").length}</dd></div>
      </dl>
      <h3>Policies</h3>
      {person.policies.length ? person.policies.map(p=><section key={p.id}>
        <strong>{p.policyType} · {p.insurer}</strong>
        <p>{p.policyNumber} · Expires {display(p.expiryDate)}</p>
        <p>Last premium {money(p.lastPremium*100)}</p>
      </section>) : <p>No matching policies on file.</p>}
      <h3>Enquiry history</h3>
      {person.leads.map(r => <section key={r.id}>
        <div className="crm-line"><strong>{r.interest} · {labels[column(r.stage)]}</strong>{display(r.created)}</div>
        <p>{r.source} · {r.preferred} · IST</p>
        {r.followup && <p>Follow up on {display(r.followup)}</p>}
        {r.notes && <p className="client-note">{r.notes}</p>}
      </section>)}
      <small>Callback consent applies to the enquiry only. Check identity before discussing policy details.</small>
    </article>}
  </div>;
}
