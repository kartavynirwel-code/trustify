"use client";
import { useEffect, useRef, useState } from "react";
import { partners, types, money } from "@/lib/catalog";
import type { Person } from "@/lib/records";
import type { Edit, Run } from "./Office";
export default function Editor({
  edit,
  people,
  run,
  error,
  close,
  busy,
  demo,
}: {
  edit: Edit;
  people: Person[];
  run: Run;
  error: string;
  close: () => void;
  busy: boolean;
  demo: boolean;
}) {
  const { kind, customer: c, policy: p } = edit;
  const dialog = useRef<HTMLDialogElement>(null);
  useEffect(() => {
    const el = dialog.current!;
    el.showModal();
    return () => el.close();
  }, []);
  const [amount, setAmount] = useState(String(p?.premium || ""));
  const item = kind === "customer" ? c : p;
  const identity = item ? { id: item.id, version: item.version } : undefined;
  const title =
    kind === "renew"
      ? "Record renewal"
      : kind === "quote"
        ? "Prepare quote"
        : (item ? "Edit " : "Add ") + kind;
  return (
    <dialog
      aria-label={title}
      ref={dialog}
      onCancel={(e) => {
        e.preventDefault();
        if (!busy) close();
      }}
    >
      <form
        method="post"
        className="tf-pad"
        onSubmit={(e) => {
          e.preventDefault();
          const f = Object.fromEntries(new FormData(e.currentTarget));
          if (kind === "customer")
            run({
              action: "person",
              edit: identity,
              data: {
                name: f.name,
                phone: f.phone,
                marketing: !!f.marketing,
                service: !!f.service,
                evidence: f.evidence,
              },
              reconsent: !!f.reconsent,
            });
          else if (kind === "quote") {
            if (
              confirm(
                "Create a seven-day link for " +
                  money(Math.round(Number(amount) * 100)) +
                  "? This replaces any open quote.",
              )
            )
              run({
                action: "quote",
                ...identity,
                amount: Math.round(Number(amount) * 100),
                notify: !!f.notify,
              });
          } else {
            const { person, ...fields } = f;
            run({
              action: "policy",
              edit: identity,
              person,
              renew: kind === "renew",
              data: { ...fields, followup: !!fields.followup },
            });
          }
        }}
      >
        <div className="tf-row">
          <h2>{title}</h2>
          <button type="button" disabled={busy} onClick={close}>
            Close
          </button>
        </div>
        {kind === "customer" ? (
          <>
            <label>
              Customer name
              <input
                name="name"
                required
                minLength={2}
                defaultValue={c?.name}
              />
            </label>
            <label>
              Indian mobile number
              <input name="phone" required type="tel" defaultValue={c?.phone} />
            </label>
            <label className="tf-check">
              <input
                type="checkbox"
                name="service"
                defaultChecked={c?.service}
              />
              WhatsApp service updates, quotes and receipts
            </label>
            <label className="tf-check">
              <input
                type="checkbox"
                name="marketing"
                defaultChecked={c?.marketing}
              />
              WhatsApp marketing permission
            </label>
            <label>
              Consent source & date (required for opt-ins)
              <input
                name="evidence"
                maxLength={180}
                placeholder="Signed form · YYYY-MM-DD"
                defaultValue={c?.evidence}
              />
            </label>
            <label className="tf-check">
              <input type="checkbox" name="reconsent" />
              Fresh consent recorded after STOP or mobile change
            </label>
          </>
        ) : kind === "quote" && c && p ? (
          <>
            <p>
              {c.name} · {p.number}
            </p>
            <label>
              Premium in INR
              <input
                type="number"
                min="1"
                step=".01"
                max="1000000"
                value={amount}
                required
                onChange={(e) => setAmount(e.target.value)}
              />
            </label>
            <div className="tf-note">
              Hello {c.name}, your renewal quote for policy {p.number} is{" "}
              {money(Number(amount) * 100)}. Pay here: [private link] within
              seven days.
            </div>
            <label className="tf-check">
              <input type="checkbox" disabled={!c.service} name="notify" />
              {!c.service
                ? "No service consent · Link only"
                : demo
                  ? "Preview WhatsApp message"
                  : "Send WhatsApp message"}
            </label>
          </>
        ) : (
          <>
            {p ? (
              <>
                <input type="hidden" name="person" value={p.person} />
                <p>
                  {c?.name} · Updating cancels open quotes. Review pending
                  payments first.
                </p>
              </>
            ) : (
              <label>
                Customer
                <select name="person" defaultValue={c?.id} required>
                  {people.map((a) => (
                    <option key={a.id} value={a.id}>
                      {a.name} · {a.phone}
                    </option>
                  ))}
                </select>
              </label>
            )}
            <label>
              Insurance type
              <select name="cover" defaultValue={p?.cover}>
                {types.map((t) => (
                  <option key={t}>{t}</option>
                ))}
              </select>
            </label>
            <label>
              Insurer
              <input
                list="insurers"
                name="insurer"
                required
                defaultValue={p?.insurer}
              />
            </label>
            <datalist id="insurers">
              {partners.map((t) => (
                <option key={t}>{t}</option>
              ))}
            </datalist>
            <label>
              Policy number
              <input required name="number" defaultValue={p?.number} />
            </label>
            <label>
              {kind === "renew"
                ? "New expiry after " + p?.expiry
                : "Expiry date"}
              <input
                name="expiry"
                type="date"
                required
                defaultValue={kind === "renew" ? "" : p?.expiry}
              />
            </label>
            <label>
              Last premium in INR
              <input
                name="premium"
                type="number"
                min="0"
                step=".01"
                required
                defaultValue={p?.premium}
              />
            </label>
            <label className="tf-check">
              <input
                type="checkbox"
                name="followup"
                defaultChecked={p?.followup}
              />
              Also remind 3 days before expiry
            </label>
          </>
        )}
        {error && <p role="alert">{error}</p>}
        <div className="tf-row">
          <button className="solid" disabled={busy}>
            {busy
              ? "Saving…"
              : kind === "quote"
                ? "Create payment link"
                : kind === "renew"
                  ? title
                  : "Save " + kind}
          </button>
          {item && (kind === "customer" || kind === "policy") && (
            <button
              type="button"
              className="danger"
              disabled={busy}
              onClick={() => {
                if (confirm("Permanently delete this " + kind + "?"))
                  run({
                    action: "delete",
                    kind: kind === "customer" ? "person" : "policy",
                    ...identity,
                  });
              }}
            >
              Delete
            </button>
          )}
        </div>
      </form>
    </dialog>
  );
}
