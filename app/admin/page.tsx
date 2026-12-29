import { cookies } from "next/headers";
import { authenticated, demo } from "@/lib/security";
import { customers } from "@/lib/customers";
import { daysLeft, istDate } from "@/lib/dates";
import { preview, reminder } from "@/lib/messages";
import Admin from "./Admin";
import { Highlight } from "@/components/Page";
import { ShieldCheck } from "lucide-react";
export const metadata = { robots: { index: false, follow: false } };
export default async function Dashboard() {
  const logged = authenticated((await cookies()).get("trustify")?.value);
  const today = istDate();
  const rows = logged
    ? (await customers(today))
        .map((c) => {
          const m = reminder(c, today);
          return {
            ...c,
            days: daysLeft(c.expiryDate, today),
            preview:
              demo() && m
                ? (m.owner ? "Owner · " : "Customer · ") + preview(m)
                : "",
          };
        })
        .sort((a, b) => a.days - b.days)
    : null;
  const mode = demo() ? "Demo mode" : "Owner access";
  if (!rows)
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
          <Admin rows={null} />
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
            Policy <Highlight>renewals</Highlight>
          </h1>
        </div>
      </div>
      <div className="wrap board-content">
        <Admin rows={rows} />
      </div>
    </section>
  );
}
