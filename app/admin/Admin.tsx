"use client";
import {
  Eye,
  EyeOff,
  LockKeyhole,
  ArrowRight,
  Inbox,
  LogOut,
  Megaphone,
} from "lucide-react";
import Link from "next/link";
import { useState } from "react";
import type { Customer } from "@/lib/customers";
import { display } from "@/lib/dates";
import { money } from "@/lib/catalog";
type Result = {
  id: string;
  ok: boolean;
  status: string;
  preview?: string;
  receiptExample?: string;
};
export default function Admin({
  rows,
}: {
  rows: (Customer & { days: number; preview: string })[] | null;
}) {
  const [busy, setBusy] = useState(false),
    [error, setError] = useState(""),
    [results, setResults] = useState<Result[]>([]),
    [links, setLinks] = useState<Record<string, string>>({});
  const [show, setShow] = useState(false);
  const [filter, setFilter] = useState("");
  const [period, setPeriod] = useState("all");
  async function run(action: string, fields: Record<string, unknown> = {}) {
    setBusy(true);
    setError("");
    try {
      const res = await fetch("/api/admin", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ action, ...fields }),
      });
      const data = await res.json();
      if (!res.ok) {
        setError(data.error);
        return;
      }
      if (!data.results) {
        location.reload();
        return;
      }
      setResults(data.results);
      if (data.url)
        setLinks((old) => ({ ...old, [String(fields.id)]: data.url }));
    } catch {
      setError(
        "Request failed. Check the connection and server configuration.",
      );
    } finally {
      setBusy(false);
    }
  }
  if (!rows)
    return (
      <form
        className="glass panel login-form"
        onSubmit={(e) => {
          e.preventDefault();
          run("login", {
            password: new FormData(e.currentTarget).get("password"),
          });
        }}
      >
        <LockKeyhole className="login-lock" size={42} />
        <h2>Welcome back</h2>
        <label htmlFor="owner-password">Admin password</label>
        <div className="secret-input">
          <input
            id="owner-password"
            name="password"
            type={show ? "text" : "password"}
            autoComplete="current-password"
            required
            maxLength={256}
          />
          <button
            type="button"
            aria-label={show ? "Hide password" : "Show password"}
            onClick={() => setShow(!show)}
          >
            {show ? <EyeOff size={19} /> : <Eye size={19} />}
          </button>
        </div>
        <button className="btn" disabled={busy}>
          {busy ? "Signing in…" : "Sign in"} <ArrowRight size={18} />
        </button>
        <p role="alert">{error}</p>
      </form>
    );
  const count = rows.filter((c) => c.whatsappOptIn).length;
  const windows = [
    ["all", "All policies"],
    ["7", "Due in 7 days"],
    ["30", "Due in 30 days"],
    ["expired", "Expired"],
  ];
  function inPeriod(days: number, key: string) {
    return (
      key === "all" ||
      (key === "expired" ? days < 0 : days >= 0 && days <= Number(key))
    );
  }
  const visible = rows.filter((c) => {
    const match = [c.name, c.policyNumber, c.insurer, c.phone, c.policyType]
      .join(" ")
      .toLowerCase()
      .includes(filter.trim().toLowerCase());
    return match && inPeriod(c.days, period);
  });
  return (
    <>
      <div className="board-stats" aria-label="Filter policies by expiry">
        {windows.map(([key, title]) => (
          <button
            key={key}
            aria-pressed={period === key}
            onClick={() => setPeriod(key)}
          >
            {title}
            <strong>{rows.filter((c) => inPeriod(c.days, key)).length}</strong>
          </button>
        ))}
      </div>
      <div className="actions board-actions">
        <Link className="btn" href="/admin/leads">
          <Inbox size={18} /> Lead pipeline
        </Link>
        <Link className="btn alt" href="/admin/clients">Clients</Link>
        <button
          className="btn alt"
          disabled={busy}
          onClick={() => run("logout")}
        >
          <LogOut size={17} />
          Sign out
        </button>
      </div>
      <details className="broadcast">
        <summary>
          <Megaphone size={18} /> Message all opted-in customers ({count})
        </summary>
        <form
          className="glass panel"
          onSubmit={(e) => {
            e.preventDefault();
            const message = new FormData(e.currentTarget).get("message");
            if (
              confirm(
                "Send this announcement to " +
                  count +
                  " opted-in customers?\n" +
                  message,
              )
            )
              run("broadcast", { message, confirm: true });
          }}
        >
          <label>
            Announcement · {count} recipients
            <input required name="message" maxLength={500} />
          </label>
          <button disabled={busy} className="btn">
            Message all opted-in customers
          </button>
          {results[0]?.id && results.length > 1 && (
            <p role="status">
              {results.filter((r) => r.ok).length} successful ·{" "}
              {results.filter((r) => !r.ok).length} failed. See each policy
              below.
            </p>
          )}
        </form>
      </details>
      <p role="alert" className="sticky top-0 bg-white text-red-800 z-10">
        {error}
      </p>
      <h2>Policy records</h2>
      <p>
        Save &amp; Send creates a new 7-day quote link. Previous links remain
        valid until expiry. Copy the link before leaving this page.
      </p>
      <div className="filters">
        <label>
          Search policies
          <input
            type="search"
            placeholder="Customer, insurer or policy number"
            value={filter}
            onChange={(e) => setFilter(e.target.value)}
          />
        </label>
        <label>
          Expiry
          <select value={period} onChange={(e) => setPeriod(e.target.value)}>
            <option value="all">All dates</option>
            <option value="7">Within 7 days</option>
            <option value="30">Within 30 days</option>
            <option value="expired">Expired</option>
          </select>
        </label>
        <p role="status">
          {visible.length} of {rows.length} policies
        </p>
      </div>
      <div className="grid lg:grid-cols-2 gap-4 mt-6">
        {visible.map((c) => {
          const result = results.find((r) => r.id === c.id);
          return (
            <article key={c.id} className="glass policy-card min-w-0">
              <small
                className={c.days < 0 ? "past" : c.days <= 7 ? "near" : "later"}
              >
                {display(c.expiryDate)} ·{" "}
                {c.days < 0
                  ? "Expired"
                  : c.days === 0
                    ? "Expires today"
                    : c.days === 1
                      ? "1 day left"
                      : c.days + " days left"}
              </small>
              <h3 className="mt-3">
                {c.name} · {c.policyType}
              </h3>
              <p>
                {c.insurer} · {c.policyNumber}
                <br />
                {c.phone} · Last premium {money(c.lastPremium * 100)}
              </p>
              {c.preview && (
                <p className="my-3 output">Scheduled preview · {c.preview}</p>
              )}
              {c.whatsappOptIn ? (
                <form
                  className="flex flex-wrap items-end gap-3 my-4"
                  onSubmit={(e) => {
                    e.preventDefault();
                    run("quote", {
                      id: c.id,
                      amount: Math.round(
                        Number(new FormData(e.currentTarget).get("amount")) *
                          100,
                      ),
                    });
                  }}
                >
                  <label>
                    Quote (₹)
                    <input
                      type="number"
                      required
                      name="amount"
                      min="1"
                      max="1000000"
                      step=".01"
                    />
                  </label>
                  <button className="btn" disabled={busy}>
                    Save &amp; Send
                  </button>
                </form>
              ) : (
                <strong>WhatsApp opted out</strong>
              )}
              {result && (
                <div className="output" role="status">
                  <b>{result.status}</b> {result.preview}
                  {result.receiptExample && (
                    <p className="mt-3">
                      Sample owner alert after capture · {result.receiptExample}
                    </p>
                  )}
                </div>
              )}
              {links[c.id] && (
                <a
                  className="underline"
                  href={links[c.id]}
                  target="_blank"
                  rel="noreferrer"
                >
                  Open payment link ↗
                </a>
              )}
            </article>
          );
        })}
      </div>
    </>
  );
}
