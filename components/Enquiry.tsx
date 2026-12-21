"use client";
import { useState } from "react";
import { types } from "@/lib/catalog";
export default function Enquiry({
  url,
  initial,
  purpose,
}: {
  url: string;
  initial?: string;
  purpose?: "claim" | "renew";
}) {
  const [message, set] = useState(""),
    [status, setStatus] = useState("");
  return (
    <form
      className="glass panel"
      onChange={() => {
        set("");
        setStatus("");
      }}
      onSubmit={(e) => {
        e.preventDefault();
        let d = new FormData(e.currentTarget);
        const name = String(d.get("name")).trim(),
          note = String(d.get("note")).trim();
        if (!name || (!initial && !note)) {
          setStatus("Please complete the required fields.");
          return;
        }
        const text =
          "Hi Rishab, I’m " +
          name +
          ". " +
          (initial
            ? "I’d like help with " +
              d.get("type") +
              " insurance. " +
              (purpose === "claim"
                ? "I have a claim question. "
                : purpose === "renew"
                  ? "Please review my renewal. "
                  : "Please share a quote. ")
            : "") +
          note;
        if (url) {
          window.location.assign(url + "?text=" + encodeURIComponent(text));
          return;
        }
        setStatus(
          "Direct messaging is not configured. Copy your enquiry to share with Rishab.",
        );
        set(text);
      }}
    >
      <label>
        Your name
        <input name="name" autoComplete="name" required maxLength={60} />
      </label>
      {initial && (
        <label>
          Insurance type
          <select
            name="type"
            defaultValue={types.find((t) => t === initial) || types[0]}
          >
            {types.map((t) => (
              <option key={t}>{t}</option>
            ))}
          </select>
        </label>
      )}
      <label>
        {initial ? "Additional details (optional)" : "Your question"}
        <textarea
          name="note"
          required={!initial}
          maxLength={500}
          placeholder="Leave out personal documents and medical information."
        />
      </label>
      <p>
        {url
          ? "Review your message and press Send in WhatsApp."
          : "Prepare a message to share with Rishab."}
      </p>
      <button className="btn">
        {url ? "Continue to WhatsApp" : "Prepare message"}
      </button>
      <p role="status">{status}</p>
      {message && (
        <>
          <textarea readOnly value={message} aria-label="Prepared message" />
          <button
            type="button"
            className="btn alt"
            onClick={async () => {
              try {
                await navigator.clipboard.writeText(message);
                setStatus("Copied to clipboard.");
              } catch {
                setStatus("Select and copy the text below.");
              }
            }}
          >
            Copy message
          </button>
        </>
      )}
    </form>
  );
}
