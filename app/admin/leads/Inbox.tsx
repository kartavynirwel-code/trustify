"use client";
import { useState } from "react";
import { Phone, RefreshCw } from "lucide-react";
import { useRouter } from "next/navigation";
import { stages, type Lead } from "@/lib/leadTypes";
import { display, istDate } from "@/lib/dates";

function Ticket({ row }: { row: Lead }) {
  const router = useRouter();
  const [stage, setStage] = useState(row.stage);
  const [busy, setBusy] = useState(false),
    [error, setError] = useState("");
  async function change(values: Record<string, unknown>) {
    if (busy) return;
    setBusy(true);
    setError("");
    try {
      const res = await fetch("/api/leads", {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ id: row.id, revision: row.revision, ...values }),
      });
      const data = await res.json();
      if (!res.ok) setError(data.error);
      else {
        router.refresh();
        return;
      }
    } catch {
      setError("Couldn’t confirm this change. Please refresh.");
    }
    setBusy(false);
  }
  return (
    <details className="ticket">
      <summary>
        <span>
          {row.name}
          <small>{row.phone}</small>
        </span>
        <span>
          {row.interest}
          <small>{row.preferred} · IST</small>
        </span>
        <span>
          {row.stage}
          <small>
            {row.followup
              ? display(row.followup)
              : "Requested " + display(row.created)}
          </small>
        </span>
        <span className="ticket-open">Review</span>
      </summary>
      <div className="ticket-body">
        <div>
          <small>
            {row.source} ·{" "}
            {new Date(row.created).toLocaleString("en-IN", {
              timeZone: "Asia/Kolkata",
              dateStyle: "medium",
              timeStyle: "short",
            })}{" "}
            IST
          </small>
          <a className="btn" href={"tel:" + row.phone}>
            <Phone size={16} /> Call {row.name}
          </a>
        </div>
        <form
          onSubmit={(e) => {
            e.preventDefault();
            const form = new FormData(e.currentTarget);
            change({
              action: "update",
              stage,
              followup: form.get("followup") || "",
              notes: form.get("notes"),
            });
          }}
        >
          <div className="call-options">
            <label>
              Status
              <select
                value={stage}
                onChange={(e) => setStage(e.target.value as Lead["stage"])}
              >
                {stages.map((s) => (
                  <option key={s}>{s}</option>
                ))}
              </select>
            </label>
            {stage === "Follow-up" && (
              <label>
                Follow-up date
                <input
                  type="date"
                  required
                  name="followup"
                  defaultValue={row.followup}
                />
              </label>
            )}
          </div>
          <label>
            Private notes
            <textarea
              maxLength={600}
              name="notes"
              defaultValue={row.notes}
              placeholder="Avoid medical information and identity document numbers."
            />
          </label>
          <div className="actions">
            <button className="btn" disabled={busy}>
              {busy ? "Saving…" : "Save changes"}
            </button>
            <button
              type="button"
              disabled={busy}
              onClick={() => {
                if (
                  confirm(
                    "Permanently delete this callback request and its notes?",
                  )
                )
                  change({ action: "delete" });
              }}
            >
              Delete request
            </button>
          </div>
          {error && <p role="alert">{error}</p>}
        </form>
      </div>
    </details>
  );
}
export default function Inbox({ rows }: { rows: Lead[] }) {
  const [query, setQuery] = useState(""),
    [status, setStatus] = useState("All");
  const router = useRouter();
  const due = (r: Lead) => r.stage === "Follow-up" && r.followup <= istDate();
  const matches = rows.filter(
    (r) =>
      (status === "All" ||
        status === r.stage ||
        (status === "Due" && due(r))) &&
      [r.name, r.phone, r.interest]
        .join(" ")
        .toLowerCase()
        .includes(query.trim().toLowerCase()),
  );
  return (
    <>
      <div className="filters">
        <label>
          Search requests
          <input
            type="search"
            value={query}
            placeholder="Name, number or cover"
            onChange={(e) => setQuery(e.target.value)}
          />
        </label>
        <label>
          Status
          <select value={status} onChange={(e) => setStatus(e.target.value)}>
            {["All", "Due", ...stages].map((s) => (
              <option key={s} value={s}>
                {s === "Due" ? "Due or overdue" : s}
              </option>
            ))}
          </select>
        </label>
        <button className="btn alt" onClick={() => router.refresh()}>
          <RefreshCw size={16} /> Refresh
        </button>
      </div>
      <p className="lead-intro" role="status">
        {matches.length} of {rows.length} requests ·{" "}
        {rows.filter((r) => r.stage === "New").length} new ·{" "}
        {rows.filter(due).length} due
      </p>
      {matches.map((r) => (
        <Ticket key={r.revision} row={r} />
      ))}
      {!matches.length && (
        <div className="glass">
          {rows.length
            ? "Try another search or status."
            : "New callback requests will appear here."}
        </div>
      )}
    </>
  );
}
