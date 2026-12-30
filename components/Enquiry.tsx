"use client";
import { useSearchParams } from "next/navigation";
import { useState } from "react";
import { MessageCircle } from "lucide-react";
import { types } from "@/lib/catalog";
export default function Enquiry({
  url,
  initial,
  purpose,
  setKind,
}: {
  url: string;
  initial?: string;
  setKind?: (kind: (typeof types)[number]) => void;
  purpose?: "claim" | "renew";
}) {
  const [message, set] = useState(""),
    [status, setStatus] = useState("");
  const recipient = url
    .split("/")
    .pop()
    ?.replace(/^91(\d{5})(\d{5})$/, "+91 $1 $2");
  return (
    <form
      className="glass panel"
      onChange={() => {
        set("");
        setStatus("");
      }}
      onSubmit={(e) => {
        e.preventDefault();
        const d = new FormData(e.currentTarget);
        const name = String(d.get("name") || "")
          .trim()
          .replace(/\s+/g, " ");
        const note = String(d.get("note") || "").trim();
        const type = types.find((t) => t === d.get("type"));
        if (
          !name ||
          name.length > 60 ||
          note.length > 500 ||
          (initial ? !type : !note)
        ) {
          setStatus("Please complete the required fields.");
          return;
        }
        const request =
          purpose === "claim"
            ? "I have a question about a claim."
            : purpose === "renew"
              ? "Please help me review my renewal."
              : "Please share a quote.";
        const text = [
          "Hi Rishab, I’m " + name + ".",
          "I’m contacting you through Trustify.",
          ...(type ? [type + " insurance — " + request] : []),
          note,
        ]
          .filter(Boolean)
          .join("\n");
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
            {...(setKind
              ? {
                  value: initial,
                  onChange: (e: React.ChangeEvent<HTMLSelectElement>) =>
                    setKind(e.target.value as (typeof types)[number]),
                }
              : { defaultValue: types.find((t) => t === initial) || types[0] })}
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
        {url ? (
          <>
            WhatsApp will open a chat with Rishab Sareen ({recipient}). Tap{" "}
            <strong>Send</strong> there to message him from your own number.
          </>
        ) : (
          "Prepare a message to share with Rishab."
        )}
      </p>
      <button type="submit" className="btn">
        {url ? (
          <>
            <MessageCircle size={18} />
            Continue to WhatsApp
          </>
        ) : (
          "Prepare message"
        )}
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

export function EnquiryFromUrl({ url }: { url: string }) {
  const value = useSearchParams().get("type");
  const initial = types.find((t) => t === value) ?? "Motor";
  return <Enquiry key={initial} initial={initial} url={url} />;
}
