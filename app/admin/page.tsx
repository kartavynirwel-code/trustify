import { owner } from "@/lib/access";
import { demo } from "@/lib/security";
import { dashboard } from "@/lib/office";
import Office from "./Office";
import "./office.css";
import Admin from "./Admin";
import { Highlight } from "@/components/Page";
import { ShieldCheck } from "lucide-react";
export const metadata = { robots: { index: false, follow: false } };
export default async function Dashboard() {
  const logged = await owner();
  const mode = demo() ? "Demo mode" : "Owner access";
  if (!logged)
    return (
      <section className="owner-entry sunny">
        <div className="wrap owner-grid">
          <div>
            <div className="region">
              <ShieldCheck size={20} /> Trustify admin · {mode}
            </div>
            <h1>
              Owner <Highlight>sign in</Highlight>
            </h1>
            <p>
              Manage renewals, prepare quotations and follow up on callback
              requests.
            </p>
            <img src="/cover/quote.webp" alt="" className="owner-art" />
          </div>
          <Admin />
        </div>
      </section>
    );
  return (
    <section className="owner-board">
      <div className="sunny">
        <div className="wrap board-title">
          <div className="region">
            <ShieldCheck size={19} />
            Trustify admin · {mode}
          </div>
          <h1>
            Policy <Highlight>dashboard</Highlight>
          </h1>
        </div>
      </div>
      <div className="wrap board-content">
        {logged === "local" ? (
          <div className="glass panel">
            <h2>Local preview</h2>
            <a className="btn" href="/admin/leads">
              Lead pipeline
            </a>
            <p>
              Connect PostgreSQL and run setup:office for policies, payments and
              device management.
            </p>
          </div>
        ) : (
          <Office data={await dashboard(logged)} />
        )}
      </div>
    </section>
  );
}
