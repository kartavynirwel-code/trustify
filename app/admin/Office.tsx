"use client";
import { useRouter } from "next/navigation";
import Link from "next/link";
import { useState, useTransition, useRef } from "react";
import {
  ArrowUpRight,
  Plus,
  Search,
  Clock,
  Users,
  FileText,
  Wallet,
} from "lucide-react";
import { money } from "@/lib/catalog";
import { daysLeft, display, istDate, offset } from "@/lib/dates";
import {
  csv,
  inspect,
  type Person,
  type Policy,
  type Office as State,
} from "@/lib/records";
import { sheet } from "@/lib/sheet";
import Editor from "./Editor";
const tabs = [
  "Policies",
  "Customers",
  "Import & export",
  "Campaigns",
  "Payments",
  "Delivery",
  "Access",
];
const date = (s: string) =>
  new Date(s).toLocaleString("en-IN", {
    timeZone: "Asia/Kolkata",
    day: "numeric",
    month: "short",
    year: "numeric",
    hour: "numeric",
    minute: "2-digit",
  });
function download(rows: string[][], name: string) {
  const a = document.createElement("a");
  a.href = URL.createObjectURL(
    new Blob(["\uFEFF", csv(rows)], { type: "text/csv;charset=utf-8" }),
  );
  a.download = name + ".csv";
  a.click();
  setTimeout(() => URL.revokeObjectURL(a.href), 1000);
}
export type Edit = {
  kind: "customer" | "policy" | "renew" | "quote";
  customer?: Person;
  policy?: Policy;
};
export type Run = (body: Record<string, unknown>) => Promise<boolean>;
export default function Office({ data: d }: { data: State }) {
  const router = useRouter(),
    [pending, start] = useTransition();
  const [busy, setBusy] = useState(false),
    [error, setError] = useState(""),
    [success, setSuccess] = useState("");
  const [tab, setTab] = useState(tabs[0]),
    [search, setSearch] = useState(""),
    [windowDays, setWindow] = useState("all");
  const [edit, setEdit] = useState<Edit>(),
    [link, setLink] = useState(""),
    [code, setCode] = useState("");
  const [rows, setRows] = useState<string[][]>([]),
    [message, setMessage] = useState(""),
    [chosen, choose] = useState<string[] | null>(null);
  const [paymentFilter, showPayments] = useState("All");
  const batch = useRef("");
  const { people, policies, bills } = d;
  const peopleById = new Map(people.map((p) => [p.id, p]));
  const customer = (p: Policy) => peopleById.get(p.person)!;
  const ready = people.filter((p) => p.marketing && !p.stopped);
  const targets = ready.filter((p) => !chosen || chosen.includes(p.id));
  const upcoming = policies.filter(
    (p) => daysLeft(p.expiry) >= 0 && daysLeft(p.expiry) <= 30,
  );
  const due = policies.filter(
    (p) => daysLeft(p.expiry) >= 0 && daysLeft(p.expiry) <= 7,
  );
  const review = bills.filter((b) => b.status === "Pending");
  const matches = (...items: string[]) =>
    items.join(" ").toLowerCase().includes(search.trim().toLowerCase());
  const shown = policies.filter((p) => {
    const days = daysLeft(p.expiry),
      c = customer(p);
    return (
      matches(c.name, c.phone, p.number, p.cover, p.insurer) &&
      (windowDays === "all" ||
        (windowDays === "expired"
          ? days < 0
          : days >= 0 && days <= Number(windowDays)))
    );
  });
  function refresh() {
    start(() => router.refresh());
  }
  function go(t: string, filter = "all") {
    setTab(t);
    setSearch("");
    setWindow(filter);
    setError("");
    setSuccess("");
    setEdit(undefined);
    setLink("");
    setCode("");
    showPayments("All");
  }
  async function run(body: Record<string, unknown>) {
    if (busy || pending) return false;
    setBusy(true);
    setError("");
    setSuccess("");
    setLink("");
    setCode("");
    try {
      const res = await fetch(
        body.action === "logout" ? "/api/admin" : "/api/office",
        {
          method: "POST",
          headers: { "content-type": "application/json" },
          body: JSON.stringify(body),
        },
      );
      const out = await res.json();
      if (!res.ok) {
        setError(out.error);
        return false;
      }
      if (body.action === "logout") {
        location.replace("/admin");
        return true;
      }
      setEdit(undefined);
      setLink(out.url || "");
      setCode(out.recovery || "");
      setSuccess(out.message || "Saved.");
      refresh();
      return true;
    } catch {
      setError(
        "Connection interrupted. Refresh to check the result before retrying.",
      );
      return false;
    } finally {
      setBusy(false);
    }
  }
  function exportFile() {
    const output: string[][] = [];
    for (const c of people) {
      const common = [
        c.name,
        c.phone.slice(-10),
        String(c.service),
        String(c.marketing),
        c.evidence,
      ];
      const owned = policies.filter((p) => p.person === c.id);
      if (!owned.length) output.push([...common, "", "", "", "", "", ""]);
      for (const p of owned)
        output.push([
          ...common,
          p.cover,
          p.insurer,
          p.number,
          p.expiry,
          String(p.premium),
          String(p.followup),
        ]);
    }
    download(output, "Trustify-" + istDate());
  }
  const report = rows.length ? inspect(rows, people, policies) : [];
  const count = report.filter((r) => !r.reason).length;
  const stats = [
    {
      icon: FileText,
      title: "Policies",
      value: policies.length,
      open: () => go("Policies"),
    },
    {
      icon: Clock,
      title: "Due in 7 days",
      value: due.length,
      open: () => go("Policies", "7"),
    },
    {
      icon: Users,
      title: "Customers",
      value: people.length,
      open: () => go("Customers"),
    },
    {
      icon: Wallet,
      title: "Awaiting review",
      value: review.length,
      open: () => {
        go("Payments");
        showPayments("Pending");
      },
    },
  ];
  return (
    <div className="office">
      <div className="tf-stats">
        {stats.map(({ icon: Icon, title, value, open }) => (
          <button key={title} onClick={open}>
            <Icon size={20} />
            {title}
            <strong>{value}</strong>
          </button>
        ))}
      </div>
      <div className="tf-top">
        <div>
          <Link href="/admin/leads">
            Lead pipeline <ArrowUpRight size={16} />
          </Link>
          <Link href="/admin/clients">
            Client 360 <ArrowUpRight size={16} />
          </Link>
        </div>
        <button onClick={() => run({ action: "logout" })}>Sign out</button>
      </div>
      <fieldset disabled={busy || pending} className="tf-box">
        <div className="tf-tabs">
          {tabs.map((t) => (
            <button key={t} aria-pressed={tab === t} onClick={() => go(t)}>
              {t}
            </button>
          ))}
        </div>
        <div className="tf-pad">
          <div className="tf-row">
            <h2>{tab}</h2>
            <span className="tf-tag">
              {d.demo ? "Preview · No messages or money sent" : "Live mode"} ·
              IST
            </span>
          </div>
          {error && (
            <p role="alert" className="tf-toast">
              {error}
            </p>
          )}
          {(busy || pending || success) && (
            <p role="status" className="tf-toast">
              {busy || pending ? "Updating…" : success}
            </p>
          )}
          {link && (
            <div className="tf-note">
              <strong>
                Private payment link · valid for 7 days from issue
              </strong>
              <a
                className="block underline break-all"
                href={link}
                target="_blank"
                rel="noreferrer"
              >
                {link}
              </a>
              <button
                onClick={() =>
                  navigator.clipboard
                    .writeText(link)
                    .catch(() =>
                      setError("Select the link to copy it manually."),
                    )
                }
              >
                Copy link
              </button>
            </div>
          )}
          {code && (
            <div className="tf-note">
              Save this one-time recovery code before leaving.
              <code className="block break-all select-all">{code}</code>
            </div>
          )}
          {(tab === "Policies" || tab === "Customers") && (
            <>
              <div className="tf-row">
                <div className="tf-search">
                  <Search size={18} />
                  <input
                    aria-label="Search records"
                    placeholder="Search name, mobile or policy"
                    value={search}
                    onChange={(e) => setSearch(e.target.value)}
                  />
                </div>
                {tab === "Policies" && (
                  <select
                    aria-label="Expiry period"
                    value={windowDays}
                    onChange={(e) => setWindow(e.target.value)}
                  >
                    <option value="all">All expiries</option>
                    <option value="7">Next 7 days</option>
                    <option value="30">Next 30 days</option>
                    <option value="expired">Expired</option>
                  </select>
                )}
                <button
                  className="solid"
                  onClick={() =>
                    setEdit({
                      kind:
                        tab === "Customers" || !people.length
                          ? "customer"
                          : "policy",
                    })
                  }
                >
                  <Plus size={16} />{" "}
                  {tab === "Customers" || !people.length
                    ? "Add customer"
                    : "Add policy"}
                </button>
              </div>
              {tab === "Policies" ? (
                <>
                  <p>
                    Owner alert 8 days before expiry · Customer reminder 7 days
                    before · Optional 3-day follow-up
                  </p>
                  <details className="tf-note">
                    <summary>
                      Reminder schedule · {upcoming.length} policies expiring in
                      30 days
                    </summary>
                    <p>
                      Planned dates only. Check Delivery for actual results.
                    </p>
                    {upcoming.map((p) => {
                      const c = customer(p);
                      return (
                        <article key={p.id}>
                          <div>
                            <strong>{c.name}</strong>
                            <small>{p.number}</small>
                          </div>
                          <div>
                            Owner<small>{display(offset(p.expiry, -8))}</small>
                          </div>
                          <div>
                            Customer
                            <small>
                              {c.service && !c.stopped
                                ? [7, ...(p.followup ? [3] : [])]
                                    .map((n) => display(offset(p.expiry, -n)))
                                    .join(" · ")
                                : "No service permission"}
                            </small>
                          </div>
                        </article>
                      );
                    })}
                  </details>
                  {!shown.length && (
                    <p className="tf-empty">
                      {policies.length
                        ? "No matching policies."
                        : "Add a customer and their first policy, or import a spreadsheet."}
                    </p>
                  )}
                  {shown.map((p) => {
                    const c = customer(p),
                      days = daysLeft(p.expiry);
                    return (
                      <article key={p.id}>
                        <div>
                          <strong>{c.name}</strong>
                          <small>
                            {p.cover} · {p.insurer}
                          </small>
                          <small>
                            {p.number} · {money(p.premium * 100)}
                          </small>
                        </div>
                        <div>
                          <span
                            className={"tf-tag " + (days <= 7 ? "amber" : "")}
                          >
                            {days < 0
                              ? "Expired"
                              : days === 0
                                ? "Due today"
                                : days + " days left"}
                          </span>
                          <small>
                            {display(p.expiry)}
                            {p.followup ? " · 3-day follow-up" : ""}
                          </small>
                        </div>
                        <div className="tf-actions">
                          {(["policy", "renew", "quote"] as const).map(
                            (kind) => (
                              <button
                                key={kind}
                                onClick={() =>
                                  setEdit({ kind, customer: c, policy: p })
                                }
                              >
                                {kind === "policy"
                                  ? "Edit"
                                  : kind === "renew"
                                    ? "Renew"
                                    : "Quote"}
                              </button>
                            ),
                          )}
                        </div>
                      </article>
                    );
                  })}
                </>
              ) : (
                <>
                  {!people.length && (
                    <p className="tf-empty">
                      Add your first customer or import records.
                    </p>
                  )}
                  {people
                    .filter((c) => matches(c.name, c.phone))
                    .map((c) => (
                      <article key={c.id}>
                        <div>
                          <strong>{c.name}</strong>
                          <small>{c.phone}</small>
                        </div>
                        <div>
                          {policies.filter((p) => p.person === c.id).length}{" "}
                          policies
                          <small>
                            {c.stopped
                              ? "STOP recorded"
                              : "Service " +
                                (c.service ? "on" : "off") +
                                " · Marketing " +
                                (c.marketing ? "on" : "off")}
                          </small>
                        </div>
                        <div className="tf-actions">
                          <button
                            onClick={() =>
                              setEdit({ kind: "customer", customer: c })
                            }
                          >
                            Edit
                          </button>
                          <button
                            onClick={() =>
                              setEdit({ kind: "policy", customer: c })
                            }
                          >
                            Add policy
                          </button>
                        </div>
                      </article>
                    ))}
                </>
              )}
            </>
          )}
          {tab === "Import & export" && (
            <>
              <p>
                Use the CSV template or save it as Excel (.xlsx). First
                worksheet, up to 500 rows and 1 MB. Use YYYY-MM-DD dates,
                premiums in rupees and yes/no for permissions. Leave policy
                fields empty for customer-only records. Existing contact
                permissions stay unchanged.
              </p>
              <div className="tf-actions">
                <button onClick={() => download([], "Trustify-template")}>
                  Download template
                </button>
                <button
                  onClick={async () => {
                    if (await run({ action: "export" })) exportFile();
                  }}
                >
                  Export customers & policies
                </button>
              </div>
              <label>
                Choose a spreadsheet
                <input
                  type="file"
                  accept=".csv,.xlsx"
                  onChange={async (e) => {
                    const file = e.target.files?.[0];
                    setRows([]);
                    setError("");
                    e.target.value = "";
                    if (file)
                      try {
                        const input = await sheet(file);
                        inspect(input, people, policies);
                        setRows(input);
                      } catch (e) {
                        setError(
                          e instanceof Error ? e.message : "Check file format.",
                        );
                      }
                  }}
                />
              </label>
              {!!rows.length && (
                <>
                  <div className="tf-row">
                    <strong>
                      {count} ready · {report.length - count} skipped
                    </strong>
                    <button
                      className="solid"
                      disabled={!count}
                      onClick={async () => {
                        if (
                          confirm(
                            "Import " +
                              count +
                              " valid rows? No messages will be sent.",
                          ) &&
                          (await run({ action: "import", rows, confirm: true }))
                        )
                          setRows([]);
                      }}
                    >
                      Confirm import
                    </button>
                  </div>
                  <div className="tf-scroll">
                    {report.map((r) => (
                      <article key={r.line}>
                        <strong>
                          {r.line} · {r.name}
                        </strong>
                        <span>
                          {r.reason ||
                            ("person" in r && r.person.marketing
                              ? "Marketing opt-in"
                              : "No marketing")}
                        </span>
                        <span>{"policy" in r ? r.policy?.number : ""}</span>
                      </article>
                    ))}
                  </div>
                </>
              )}
            </>
          )}
          {tab === "Campaigns" && (
            <>
              <p>
                Only recorded marketing permissions qualify. Select customers
                after importing. A callback or renewal request does not grant
                promotional consent.
              </p>
              <label>
                Announcement
                <textarea
                  rows={3}
                  maxLength={500}
                  value={message}
                  onChange={(e) => {
                    batch.current = "";
                    setMessage(e.target.value);
                  }}
                />
              </label>
              <div className="tf-note">
                Hello {targets[0]?.name || "[name]"}, a message from Trustify:{" "}
                {message.trim() || "…"}. Reply STOP to opt out.
              </div>
              <div className="tf-row">
                <strong>
                  {targets.length} selected · {people.length - targets.length}{" "}
                  skipped
                </strong>
                <button
                  onClick={() => {
                    batch.current = "";
                    choose(chosen === null ? [] : null);
                  }}
                >
                  {chosen === null ? "Clear selection" : "Select eligible"}
                </button>
              </div>
              <div className="tf-scroll">
                {people.map((p) => (
                  <label key={p.id} className="tf-check">
                    <input
                      type="checkbox"
                      disabled={!ready.includes(p)}
                      checked={targets.includes(p)}
                      onChange={(e) => {
                        batch.current = "";
                        choose(
                          e.target.checked
                            ? [...targets.map((t) => t.id), p.id]
                            : targets.filter((t) => t !== p).map((t) => t.id),
                        );
                      }}
                    />
                    {p.name} · {p.phone}{" "}
                    {p.stopped
                      ? " · STOP"
                      : !p.marketing
                        ? " · No permission"
                        : ""}
                  </label>
                ))}
              </div>
              <button
                className="solid"
                disabled={
                  !targets.length || !message.trim() || targets.length > 500
                }
                onClick={async () => {
                  if (
                    !confirm(
                      (d.demo ? "Preview" : "Send") +
                        " for " +
                        targets.length +
                        " customers?\n" +
                        message,
                    )
                  )
                    return;
                  batch.current ||= crypto.randomUUID();
                  if (
                    await run({
                      action: "campaign",
                      targets: targets.map(({ id, version }) => ({
                        id,
                        version,
                      })),
                      message,
                      batch: batch.current,
                      confirm: true,
                    })
                  ) {
                    setMessage("");
                    batch.current = "";
                  }
                }}
              >
                {d.demo ? "Confirm preview" : "Confirm send"} · {targets.length}{" "}
                / 500
              </button>
            </>
          )}
          {tab === "Payments" && (
            <>
              <p>
                Verify the reference, amount and recipient in your bank account
                before approving. Approval sends a receipt to eligible
                customers. It does not issue or renew a policy.
              </p>
              <select
                aria-label="Payment status"
                value={paymentFilter}
                onChange={(e) => showPayments(e.target.value)}
              >
                {[
                  "All",
                  "Pending",
                  "Approved",
                  "Rejected",
                  "Quoted",
                  "Cancelled",
                ].map((s) => (
                  <option key={s}>{s}</option>
                ))}
              </select>
              {!bills.length && (
                <p className="tf-empty">
                  Create a quote from Policies to start.
                </p>
              )}
              {bills
                .filter(
                  (b) => paymentFilter === "All" || b.status === paymentFilter,
                )
                .map((b) => {
                  const p = policies.find((p) => p.id === b.policy)!;
                  return (
                    <article key={b.id}>
                      <div>
                        <strong>
                          {customer(p).name} · {money(b.amount)}
                        </strong>
                        <small>
                          {p.number} · {date(b.created)}
                        </small>
                      </div>
                      <div>
                        <strong>{b.status}</strong>
                        <small>
                          {b.reference
                            ? "UTR " + b.reference
                            : "Valid until " + date(b.expires)}
                        </small>
                      </div>
                      <div className="tf-actions">
                        {b.status === "Quoted" && (
                          <button
                            onClick={() => run({ action: "link", id: b.id })}
                          >
                            View link
                          </button>
                        )}
                        {b.status === "Pending" && (
                          <>
                            <button
                              onClick={() => {
                                if (confirm("Reject this reference?"))
                                  run({
                                    action: "review",
                                    id: b.id,
                                    verified: false,
                                    decision: "Rejected",
                                  });
                              }}
                            >
                              Reject
                            </button>
                            <button
                              className="solid"
                              onClick={() => {
                                if (
                                  confirm(
                                    "I verified bank credit of " +
                                      money(b.amount) +
                                      " against UTR " +
                                      b.reference +
                                      ". Approve?",
                                  )
                                )
                                  run({
                                    action: "review",
                                    id: b.id,
                                    verified: true,
                                    decision: "Approved",
                                  });
                              }}
                            >
                              Approve
                            </button>
                          </>
                        )}
                      </div>
                    </article>
                  );
                })}
            </>
          )}
          {tab === "Delivery" && (
            <>
              <div className="tf-row">
                <p>
                  Latest 500 messages. Accepted means the provider received the
                  request.
                </p>
                <button onClick={refresh}>Refresh</button>
                <button onClick={() => run({ action: "drain" })}>
                  Process queue
                </button>
              </div>
              {!d.delivery.length && (
                <p className="tf-empty">No messages yet.</p>
              )}
              {d.delivery.map((m, i) => (
                <article key={i}>
                  <div>
                    <strong>{m.recipient}</strong>
                    <small>{date(m.created)}</small>
                  </div>
                  <span>{m.template.replaceAll("_", " ")}</span>
                  <strong>
                    {m.demo ? "Demo · " : ""}
                    {m.status}
                  </strong>
                </article>
              ))}
            </>
          )}
          {tab === "Access" && (
            <>
              <div className="tf-row">
                <p>
                  Match the device code before approval. Revocation ends access
                  immediately.
                </p>
                <button
                  onClick={() => {
                    if (confirm("Replace your existing recovery code?"))
                      run({ action: "recovery" });
                  }}
                >
                  Replace recovery code
                </button>
              </div>
              {d.devices.map((v) => (
                <article key={v.id}>
                  <div>
                    <strong>
                      {v.id.slice(0, 8)}{" "}
                      {v.id === d.device ? "· This device" : ""}
                    </strong>
                    <small>{v.label}</small>
                  </div>
                  <div>
                    {v.state}
                    <small>{date(v.last_seen || v.created)}</small>
                  </div>
                  <div className="tf-actions">
                    {v.state === "pending" && (
                      <button
                        onClick={() => {
                          if (
                            confirm("Approve device " + v.id.slice(0, 8) + "?")
                          )
                            run({
                              action: "device",
                              id: v.id,
                              state: "approved",
                            });
                        }}
                      >
                        Approve
                      </button>
                    )}
                    {v.state !== "revoked" && v.id !== d.device && (
                      <button
                        onClick={() => {
                          if (confirm("Revoke this device?"))
                            run({
                              action: "device",
                              id: v.id,
                              state: "revoked",
                            });
                        }}
                      >
                        Revoke
                      </button>
                    )}
                  </div>
                </article>
              ))}
              <h3>Activity & sign-ins</h3>
              {d.events.map((v, i) => (
                <article key={i}>
                  <strong>{v.event}</strong>
                  <span>
                    {v.device?.slice(0, 8) || "Unknown device"}{" "}
                    {v.target && "· " + v.target.slice(0, 8)}
                  </span>
                  <small>{date(v.created)}</small>
                </article>
              ))}
            </>
          )}
        </div>
      </fieldset>
      {edit && (
        <Editor
          edit={edit}
          people={people}
          busy={busy || pending}
          demo={d.demo}
          run={run}
          close={() => {
            setEdit(undefined);
            setError("");
          }}
          error={error}
        />
      )}
    </div>
  );
}
