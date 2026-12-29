"use client";
import { useState } from "react";
import { istDate } from "@/lib/dates";
import { metrics } from "@/lib/planning";
import type { Lead } from "@/lib/leadTypes";
export default function Analytics({ rows }: { rows: Lead[] }) {
  const current = istDate().slice(0, 7);
  const [month, setMonth] = useState(current);
  const { total, converted, rate } = metrics(rows, month);
  return (
    <section className="lead-report" aria-label="Lead analytics">
      <label>
        Enquiry month · IST
        <select value={month} onChange={(e) => setMonth(e.target.value)}>
          {Array.from(
            new Set([
              current,
              ...rows.map((r) => istDate(new Date(r.created)).slice(0, 7)),
            ]),
          )
            .sort()
            .reverse()
            .map((m) => (
              <option key={m} value={m}>
                {new Date(m + "-01").toLocaleDateString("en-IN", {
                  month: "long",
                  year: "numeric",
                  timeZone: "Asia/Kolkata",
                })}
              </option>
            ))}
        </select>
      </label>
      <div aria-live="polite">
        <span>
          Enquiries<strong>{total}</strong>
        </span>
        <span>
          Converted<strong>{converted}</strong>
        </span>
        <span>
          Conversion<strong>{rate === null ? "—" : rate + "%"}</strong>
        </span>
      </div>
      <small>
        Based on requests received in the selected month and currently marked
        Converted. Deleted records are excluded. The inbox below covers all
        months.
      </small>
    </section>
  );
}
