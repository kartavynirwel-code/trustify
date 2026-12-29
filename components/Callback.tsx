"use client";
import { useEffect, useRef, useState } from "react";
import { usePathname } from "next/navigation";
import { ArrowRight, CheckCircle, PhoneCall, X } from "lucide-react";
import Link from "next/link";
import { types, contact } from "@/lib/catalog";
import { interests, times, consentText } from "@/lib/leadTypes";

type Source = "Prompt" | "Tools" | "Home" | "Service" | "Quote" | "Contact";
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
  const [direct, setDirect] = useState(false),
    [destination, setDestination] = useState(contact),
    [busy, setBusy] = useState(false),
    [error, setError] = useState(""),
    [done, setDone] = useState(false);
  const modal = useRef<HTMLDialogElement>(null),
    time = useRef(0),
    shown = useRef(false),
    source = useRef<Source>("Prompt");
  const eligible =
    ["/", "/services", "/partners", "/about", "/tools"].includes(path) ||
    path.startsWith("/services/");
  const privatePage = path.startsWith("/admin") || path.startsWith("/pay");
  function dismiss() {
    shown.current = true;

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
    const value =
      path === "/tools"
        ? "Health"
        : path.startsWith("/services/")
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
    el.scrollTop = 0;
    const controller = new AbortController();
    el.addEventListener("close", () => controller.abort(), { once: true });
    fetch("/api/leads", { cache: "no-store", signal: controller.signal })
      .then(async (response) => {
        if (!response.ok) return;
        const mode = await response.json();
        if (controller.signal.aborted) return;
        if (/^https:\/\/wa\.me\/91[6-9]\d{9}$/.test(mode.whatsapp)) {
          setDestination(mode.whatsapp);
          setDirect(!mode.online);
        }
      })
      .catch(() => {});
  }
  useEffect(() => {
    function open(e: Event) {
      launch((e as CustomEvent<Source>).detail);
    }
    window.addEventListener("trustify:callback", open);
    return () => window.removeEventListener("trustify:callback", open);
  });
  useEffect(() => {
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
      if (time.current >= 20000) {
        clearInterval(timer);
        launch("Prompt");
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
      <dialog
        className="call-modal"
        ref={modal}
        aria-labelledby="call-title"
        onClose={() => setDone(false)}
      >
        <div className="call-top">
          <small>Trustify · Callback</small>
          <button
            type="button"
            aria-label="Close callback form"
            className="call-close"
            onClick={() => modal.current?.close()}
          >
            <X />
          </button>
        </div>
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
              if (direct && destination) {
                const name = String(data.get("name")).trim();
                const phone = String(data.get("phone")).replace(/[ ()-]/g, "");
                if (
                  !/^(?:\+?91)?[6-9]\d{9}$/.test(phone) ||
                  name.length < 2 ||
                  !data.has("consent")
                ) {
                  setError("Check your name and Indian mobile number.");
                  return;
                }
                const message = [
                  "Hi Rishab, I’m " +
                    name +
                    ". Please call me on +91" +
                    phone.slice(-10) +
                    ".",
                  "Insurance interest: " + data.get("interest") + ".",
                  "Preferred time: " + data.get("preferred") + " (IST).",
                  consentText,
                ].join("\n");
                window.location.assign(
                  destination + "?text=" + encodeURIComponent(message),
                );
                return;
              }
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
                else if (res.status >= 500 && destination) {
                  setDirect(true);
                  setError("We couldn’t confirm the online booking.");
                } else
                  setError(result.error || "Request failed. Please try again.");
              } catch {
                if (destination) setDirect(true);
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
              {direct
                ? "Open WhatsApp to review your details and tap Send to request a callback. This draft won’t be saved in the online inbox."
                : "Rishab will use these details to follow up on your request. This does not sign you up for marketing."}
            </p>
            <button className="btn" disabled={busy}>
              {busy
                ? "Submitting…"
                : direct
                  ? "Continue to WhatsApp"
                  : "Request a call"}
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
