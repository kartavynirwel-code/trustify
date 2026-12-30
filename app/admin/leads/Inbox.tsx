"use client";
import { useRef, useState, useTransition } from "react";
import { Phone, RefreshCw, CalendarDays, GripVertical, X } from "lucide-react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import type { Lead } from "@/lib/leadTypes";
import { column, columns, finished, labels } from "@/lib/pipeline";
import { display, istDate } from "@/lib/dates";

type Stage = Lead["stage"];
const choices = [...columns, "Follow-up", "Closed"] as const;
const due = (r: Lead) =>
  !finished(r.stage) && !!r.followup && r.followup <= istDate();

export default function Inbox({ rows }: { rows: Lead[] }) {
  const [query, setQuery] = useState("");
  const [filter, setFilter] = useState("All");
  const [over, setOver] = useState<string>();
  const [selected, select] = useState<Lead>();
  const [stage, setStage] = useState<Stage>("New");
  const [error, setError] = useState("");
  const [saving, setSaving] = useState(false);
  const [pending, transition] = useTransition();
  const busy = saving || pending;
  const router = useRouter();
  const dialog = useRef<HTMLDialogElement>(null);

  async function save(
    row: Lead,
    next: Stage | "delete",
    notes = row.notes,
    followup = row.followup,
  ) {
    if (busy) return;
    if (
      next === "delete" &&
      !confirm(
        "Delete this enquiry and its notes permanently? A client with no remaining wins will disappear from Clients.",
      )
    )
      return;
    if (
      row.stage === "Converted" &&
      next !== "Converted" &&
      next !== "delete" &&
      !confirm(
        "Remove this win? Clients with no other wins will leave the client list.",
      )
    )
      return;
    setSaving(true);
    setError("");
    try {
      const edit =
        next === "delete"
          ? { action: "delete" }
          : {
              action: "update",
              stage: next,
              notes,
              followup: finished(next) ? "" : followup,
            };
      const response = await fetch("/api/leads", {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ id: row.id, revision: row.revision, ...edit }),
      });
      const data = await response.json();
      if (!response.ok)
        return setError(data.error || "Unable to save. Please refresh.");
      dialog.current?.close();
      if (next === "Converted" && row.stage !== next) setFilter("All");
      transition(() => router.refresh());
    } catch {
      setError("Couldn’t confirm this change. Refresh before retrying.");
    } finally {
      setSaving(false);
    }
  }

  const matches = rows.filter(
    (r) =>
      (filter === "All" ||
        (filter === "Due"
          ? due(r)
          : (filter === "Follow-up" ? r.stage : column(r.stage)) === filter)) &&
      [r.name, r.phone, r.interest]
        .join(" ")
        .toLowerCase()
        .includes(query.trim().toLowerCase()),
  );
  const visible =
    filter === "All" || filter === "Due"
      ? columns
      : choices.filter((s) => s === filter);
  return (
    <>
      <div className="filters">
        <label>
          Search leads
          <input
            type="search"
            value={query}
            placeholder="Name, number or cover"
            onChange={(e) => setQuery(e.target.value)}
          />
        </label>
        <label>
          Show
          <select value={filter} onChange={(e) => setFilter(e.target.value)}>
            <option value="All">Pipeline</option>
            <option value="Due">
              Due or overdue ({rows.filter(due).length})
            </option>
            {choices.map((s) => (
              <option value={s} key={s}>
                {labels[s]} (
                {
                  rows.filter(
                    (r) =>
                      (s === "Follow-up" ? r.stage : column(r.stage)) === s,
                  ).length
                }
                )
              </option>
            ))}
          </select>
        </label>
        <button
          className="btn alt"
          disabled={busy}
          onClick={() => {
            setError("");
            transition(() => router.refresh());
          }}
        >
          <RefreshCw size={16} /> Refresh
        </button>
      </div>
      <p role="status" className="lead-intro">
        {busy
          ? "Updating pipeline…"
          : "Drag cards between stages or open a card to edit. Won leads appear in Clients."}
      </p>
      {!selected && error && <p role="alert">{error}</p>}
      <div className="pipeline" aria-label="Lead stages" aria-busy={busy}>
        {visible.map((s) => {
          const group = matches.filter(
            (r) => (s === "Follow-up" ? r.stage : column(r.stage)) === s,
          );
          return (
            <section
              key={s}
              className="lane"
              data-stage={s}
              data-over={over === s}
              onDragOver={(e) => {
                e.preventDefault();
                setOver(s);
              }}
              onDragLeave={(e) => {
                if (!e.currentTarget.contains(e.relatedTarget as Node | null))
                  setOver(undefined);
              }}
              onDrop={(e) => {
                e.preventDefault();
                setOver(undefined);
                const row = rows.find(
                  (r) =>
                    r.revision ===
                    e.dataTransfer.getData("application/x-trustify"),
                );
                if (row && column(row.stage) !== s) void save(row, s);
              }}
            >
              <h2>
                {labels[s]} <span>{group.length}</span>
              </h2>
              {group.map((r) => (
                <article
                  key={r.id}
                  draggable={!busy}
                  className="lead-card"
                  onDragStart={(e) => {
                    e.dataTransfer.setData(
                      "application/x-trustify",
                      r.revision,
                    );
                    e.dataTransfer.effectAllowed = "move";
                  }}
                  onDragEnd={() => setOver(undefined)}
                >
                  <button
                    disabled={busy}
                    onClick={() => {
                      select(r);
                      setStage(r.stage);
                      setError("");
                      dialog.current?.showModal();
                    }}
                  >
                    <span className="crm-line">
                      <b>{r.interest}</b>
                      <GripVertical size={16} />
                    </span>
                    <strong>{r.name}</strong>
                    {r.phone}
                    <small>
                      {r.stage === "Follow-up" ? "Follow-up · " : ""}
                      {r.preferred} · IST
                    </small>
                    <small className={due(r) ? "due" : ""}>
                      <CalendarDays size={14} />{" "}
                      {r.followup
                        ? "Due " + display(r.followup)
                        : display(r.created)}
                    </small>
                  </button>
                  {s === "Converted" && (
                    <Link prefetch={false} href={"/admin/clients?id=" + r.id}>
                      Client 360 →
                    </Link>
                  )}
                </article>
              ))}
              {!group.length && (
                <p>{query || filter === "Due" ? "No matches" : "No leads"}</p>
              )}
            </section>
          );
        })}
      </div>
      <dialog
        ref={dialog}
        className="call-modal edit-lead"
        aria-labelledby="lead-name"
        onCancel={(e) => {
          if (busy) e.preventDefault();
        }}
        onClose={() => {
          select(undefined);
          setError("");
        }}
      >
        {selected && (
          <form
            key={selected.revision}
            onSubmit={(e) => {
              e.preventDefault();
              const form = new FormData(e.currentTarget);
              void save(
                selected,
                stage,
                String(form.get("notes") || ""),
                String(form.get("followup") || ""),
              );
            }}
          >
            <div className="crm-line">
              <h2 id="lead-name">{selected.name}</h2>
              <button
                type="button"
                aria-label="Close"
                disabled={busy}
                onClick={() => dialog.current?.close()}
              >
                <X />
              </button>
            </div>
            <p>
              {selected.interest} · {selected.source} ·{" "}
              {display(selected.created)}
              <br />
              {selected.preferred} · IST
            </p>
            <a className="btn alt" href={"tel:" + selected.phone}>
              <Phone size={17} />
              {selected.phone}
            </a>
            <label>
              Stage
              <select
                value={stage}
                onChange={(e) => setStage(e.target.value as Stage)}
              >
                {choices.map((s) => (
                  <option key={s} value={s}>
                    {labels[s]}
                  </option>
                ))}
              </select>
            </label>
            <label hidden={finished(stage)}>
              Follow-up date (IST)
              <input
                type="date"
                name="followup"
                required={stage === "Follow-up"}
                defaultValue={selected.followup}
              />
            </label>
            <label>
              Private notes
              <textarea
                name="notes"
                maxLength={600}
                defaultValue={selected.notes}
                placeholder="Avoid medical details and identity numbers."
              />
            </label>
            {error && <p role="alert">{error}</p>}
            <button className="btn" disabled={busy}>
              {busy ? "Saving…" : "Save changes"}
            </button>
            <button
              type="button"
              className="due"
              disabled={busy}
              onClick={() => save(selected, "delete")}
            >
              Delete request
            </button>
          </form>
        )}
      </dialog>
    </>
  );
}
