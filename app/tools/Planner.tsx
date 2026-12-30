"use client";
import { useSearchParams } from "next/navigation";
import Link from "next/link";
import { useState } from "react";
import { CallButton } from "@/components/Callback";
import { annual, levels, family } from "@/lib/planning";
import { money } from "@/lib/catalog";
const base = "https://www.newindia.co.in/assets/docs/know-more/health/";
const doc =
  base + "arogya-sanjeevani/Prospectus%20Arogya%20Sanjeevani%20Policy.pdf";
const basic =
  base +
  "new-india-mediclaim-policy/Prospectus%20New%20India%20Mediclaim%20Policy%20Updated%20.pdf";
const rupees = (v: number) => money(Math.round(v) * 100);
export default function Planner({ tab }: { tab: string }) {
  const [amount, setAmount] = useState(5),
    [age, setAge] = useState("32"),
    [eldest, setEldest] = useState("38"),
    [adults, setAdults] = useState(2),
    [kids, setKids] = useState(1),
    [parents, setParents] = useState(0),
    [goal, setGoal] = useState("Access");
  const rate = annual(Number(age), amount);
  const hints = family(Number(eldest), adults, kids, parents, goal);
  const cover = (
    <label>
      Sum insured
      <select value={amount} onChange={(e) => setAmount(+e.target.value)}>
        {levels.map((n) => (
          <option value={n} key={n}>
            ₹{n} lakh
          </option>
        ))}
      </select>
    </label>
  );
  return (
    <div className="health-plan">
      <div className="tool-tabs" role="navigation" aria-label="Planning tools">
        {[
          ["compare", "Compare plans"],
          ["premium", "Premium estimator"],
          ["family", "Family finder"],
        ].map(([key, title]) => (
          <Link
            key={key}
            href={"/tools?tab=" + key}
            scroll={false}
            aria-current={tab === key ? "page" : undefined}
          >
            {title}
          </Link>
        ))}
      </div>
      {tab === "compare" ? (
        <>
          <div className="plan-head">
            <div>
              <small>New India Assurance</small>
              <h2>Health benefits side by side</h2>
            </div>
            {cover}
          </div>
          <table>
            <thead>
              <tr>
                <th>Benefit</th>
                <th>Arogya Sanjeevani</th>
                <th>New India Mediclaim · Basic</th>
              </tr>
            </thead>
            <tbody>
              {[
                [
                  "Family structure",
                  "Separate or shared limits",
                  "Separate limit per person",
                ],
                [
                  "Room per day",
                  rupees(Math.min(amount * 2000, 5000)),
                  rupees(amount * 1000),
                ],
                [
                  "ICU per day",
                  rupees(Math.min(amount * 5000, 10000)),
                  rupees(amount * 2000),
                ],
                ["Before admission", "30 days", "30 days"],
                ["After discharge", "60 days", "60 days"],
                [
                  "Policy terms",
                  <a
                    key="a"
                    href={doc}
                    target="_blank"
                    rel="noopener noreferrer"
                  >
                    Arogya PDF ↗
                  </a>,
                  <a
                    key="b"
                    href={basic}
                    target="_blank"
                    rel="noopener noreferrer"
                  >
                    Mediclaim PDF ↗
                  </a>,
                ],
              ].map(([label, a, b]) => (
                <tr key={String(label)}>
                  <th scope="row">{label}</th>
                  <td>{a}</td>
                  <td>{b}</td>
                </tr>
              ))}
            </tbody>
          </table>
          <p>
            These are limits for eligible expenses. Pre- and
            post-hospitalisation costs must relate to an admitted claim. Arogya
            Sanjeevani includes a 5% co-payment. Check your policy schedule for
            exclusions, waiting periods and other conditions.
          </p>
        </>
      ) : tab === "premium" ? (
        <div className="tool-grid">
          <div>
            <small>New India Assurance · Arogya Sanjeevani</small>
            <h2>One adult, one year</h2>
            <label>
              Age in completed years
              <input
                type="number"
                min="18"
                max="65"
                value={age}
                onChange={(e) => setAge(e.target.value)}
              />
            </label>
            {cover}
          </div>
          <div className="estimate" aria-live="polite">
            <small>Estimated annual base premium</small>
            {rate ? (
              <>
                <strong>{rupees(rate)}</strong>
                <p>
                  About {rupees(rate / 12)} per month when budgeting for an
                  annual payment.
                </p>
              </>
            ) : (
              <p>Enter a whole age from 18 to 65.</p>
            )}
            <p>
              Illustration before discounts, taxes and underwriting adjustments.
              Your quote may differ.
            </p>
            <a
              href={doc + "#page=17"}
              target="_blank"
              rel="noopener noreferrer"
            >
              View rate table ↗
            </a>
            <small>UIN NIAHLIP25044V022425</small>
          </div>
        </div>
      ) : (
        <div className="tool-grid">
          <div>
            <h2>Who needs cover?</h2>
            <label>
              Oldest adult, including parents
              <input
                type="number"
                min="18"
                max="110"
                value={eldest}
                onChange={(e) => setEldest(e.target.value)}
              />
            </label>
            <div className="counts">
              {(
                [
                  ["Adults", adults, setAdults, 1, 2],
                  ["Children", kids, setKids, 0, 6],
                  ["Parents", parents, setParents, 0, 4],
                ] as const
              ).map(([label, val, set, min, max]) => (
                <label key={label}>
                  {label}
                  <select value={val} onChange={(e) => set(+e.target.value)}>
                    {Array.from({ length: max - min + 1 }, (_, i) => (
                      <option key={i}>{min + i}</option>
                    ))}
                  </select>
                </label>
              ))}
            </div>
            <label>
              Adults exclude parents. What matters most?
              <select value={goal} onChange={(e) => setGoal(e.target.value)}>
                <option value="Access">Hospital access</option>
                <option value="Cost">Out-of-pocket costs</option>
                <option value="Work">Supplementing work cover</option>
              </select>
            </label>
          </div>
          <div className="estimate" aria-live="polite">
            <h3>Your family checklist</h3>
            {hints.length ? (
              <ul>
                {hints.map((x) => (
                  <li key={x}>{x}</li>
                ))}
              </ul>
            ) : (
              <p>Enter an age from 18 to 110 in whole years.</p>
            )}
            <small>
              Discussion guide only. Insurers determine eligibility.
            </small>
          </div>
        </div>
      )}
      <div className="actions">
        <Link href="/quote?type=Health" className="btn">
          Get a health quote →
        </Link>
        <CallButton source="Tools" />
      </div>
    </div>
  );
}

export function PlannerFromUrl() {
  const value = useSearchParams().get("tab");
  const initial = value === "premium" || value === "family" ? value : "compare";
  return <Planner tab={initial} />;
}
