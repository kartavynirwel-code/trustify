"use client";
import { useEffect, useRef, useState } from "react";
import { usePathname } from "next/navigation";
import { ArrowRight, CheckCircle, Headset, PhoneCall, X } from "lucide-react";
import Link from "next/link";
import { types } from "@/lib/catalog";
import { interests, times, consentText } from "@/lib/leadTypes";

type Source = "Prompt" | "Footer" | "Home" | "Service" | "Quote" | "Contact";
export function CallButton({ source }: { source: Source }) {
  return (
    <button
      type="button"
      className="call-button"
      onClick={() =>
        window.dispatchEvent(
          new CustomEvent("trustify:callback", { detail: source }),
        )
      }
    >
      <PhoneCall size={17} /> Request a call
    </button>
  );
}

const key = "trustify:call-offer";
export default function Callback() {
  const path = usePathname();
  const [offer, setOffer] = useState(false),
    [busy, setBusy] = useState(false),
    [error, setError] = useState(""),
    [done, setDone] = useState(false);
  const modal = useRef<HTMLDialogElement>(null),
    time = useRef(0),
    shown = useRef(false),
    source = useRef<Source>("Prompt");
  const eligible =
    ["/", "/services", "/partners", "/about"].includes(path) ||
    path.startsWith("/services/");
  const privatePage = path.startsWith("/admin") || path.startsWith("/pay");
  function dismiss() {
    shown.current = true;
    setOffer(false);
    try {
      sessionStorage.setItem(key, "1");
    } catch {}
  }
  function launch(from: Source) {
    const el = modal.current;
    if (!el || el.open || busy) return;
    dismiss();
    source.current = from;
    setError("");
    setDone(false);
    const value = path.startsWith("/services/")
      ? path.split("/")[2]
      : new URLSearchParams(location.search).get("type");
    const topic = types.find((t) => t.toLowerCase() === value?.toLowerCase());
    const form = el.querySelector("form");
    if (form) {
      form.reset();
      (form.elements.namedItem("interest") as HTMLSelectElement).value =
        topic || "Not sure yet";
    }
    el.showModal();
  }
  useEffect(() => {
    function open(e: Event) {
      launch((e as CustomEvent<Source>).detail);
    }
    window.addEventListener("trustify:callback", open);
    return () => window.removeEventListener("trustify:callback", open);
  });
  useEffect(() => {
    setOffer(false);
    modal.current?.close();
    if (!eligible || shown.current) return;
    try {
      if (sessionStorage.getItem(key)) return;
    } catch {}
    let lastInput = Date.now(),
      tick = lastInput;
    function active() {
      lastInput = Date.now();
    }
    const events = ["pointerdown", "keydown", "scroll", "pointermove", "focus"];
    events.forEach((e) =>
      window.addEventListener(e, active, { passive: true }),
    );
    const timer = setInterval(() => {
      const now = Date.now(),
        elapsed = Math.min(now - tick, 1200);
      tick = now;
      if (shown.current) {
        clearInterval(timer);
        return;
      }
      if (
        document.hidden ||
        !document.hasFocus() ||
        now - lastInput > 45000 ||
        document.querySelector(
          "dialog[open],nav.open,input:focus,textarea:focus,select:focus",
        )
      )
        return;
      time.current += elapsed;
      if (time.current >= 30000) {
        clearInterval(timer);
        dismiss();
        setOffer(true);
      }
    }, 1000);
    return () => {
      clearInterval(timer);
      events.forEach((e) => window.removeEventListener(e, active));
    };
  }, [path, eligible]);
  if (privatePage) return null;
  return (
    <>
      {eligible && offer && (
        <aside className="call-offer" aria-label="Callback offer">
          <button
            className="call-close"
            aria-label="Dismiss callback offer"
            onClick={dismiss}
          >
            <X size={18} />
          </button>
          <Headset size={26} />
          <div>
            <strong>Need a hand choosing?</strong>
            <p>Talk through your options with Rishab.</p>
            <button onClick={() => launch("Prompt")}>
              Request a call <ArrowRight size={16} />
            </button>
          </div>
        </aside>
      )}
      <dialog
        className="call-modal"
        ref={modal}
        aria-labelledby="call-title"
        onClose={() => setDone(false)}
      >
        <button
          type="button"
          aria-label="Close callback form"
          className="call-close"
          onClick={() => modal.current?.close()}
        >
          <X />
        </button>
        <small>Trustify · Callback</small>
        <h2 id="call-title">
          {done ? "Request received" : "When can we call?"}
        </h2>
        {done ? (
          <div role="status">
            <CheckCircle />
            <p>
              Rishab has your request. Your preferred time is a guide, not a
              confirmed appointment.
            </p>
            <button className="btn" onClick={() => modal.current?.close()}>
              Done
            </button>
          </div>
        ) : (
          <form
            onSubmit={async (e) => {
              e.preventDefault();
              if (busy) return;
              const data = new FormData(e.currentTarget);
              setBusy(true);
              setError("");
              try {
                const res = await fetch("/api/leads", {
                  method: "POST",
                  headers: { "Content-Type": "application/json" },
                  body: JSON.stringify({
                    ...Object.fromEntries(data),
                    consent: data.has("consent"),
                    source: source.current,
                  }),
                });
                const result = await res.json();
                if (res.ok && result.ok) setDone(true);
                else
                  setError(result.error || "Request failed. Please try again.");
              } catch {
                setError(
                  "We couldn’t confirm your request. Please check your connection.",
                );
              } finally {
                setBusy(false);
              }
            }}
          >
            <label>
              Your name
              <input
                autoComplete="name"
                name="name"
                required
                minLength={2}
                maxLength={70}
              />
            </label>
            <label>
              Indian mobile number
              <input
                autoComplete="tel"
                type="tel"
                inputMode="tel"
                name="phone"
                placeholder="+91 98765 43210"
                required
                maxLength={20}
              />
            </label>
            <div className="call-options">
              <label>
                Insurance
                <select name="interest" defaultValue="Not sure yet">
                  {interests.map((i) => (
                    <option key={i}>{i}</option>
                  ))}
                </select>
              </label>
              <label>
                Time (IST)
                <select name="preferred">
                  {times.map((i) => (
                    <option key={i}>{i}</option>
                  ))}
                </select>
              </label>
            </div>
            <label className="call-consent">
              <input type="checkbox" required name="consent" />
              {consentText}
            </label>
            <p>
              Rishab will save your details to follow up on this request. This
              does not sign you up for marketing.
            </p>
            <button className="btn" disabled={busy}>
              {busy ? "Submitting…" : "Request a call"}
              <ArrowRight size={17} />
            </button>
            {error && (
              <div role="alert">
                {error}{" "}
                <Link href="/contact" onClick={() => modal.current?.close()}>
                  Contact Rishab
                </Link>
              </div>
            )}
          </form>
        )}
      </dialog>
    </>
  );
}
