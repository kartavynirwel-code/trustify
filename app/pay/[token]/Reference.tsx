"use client";
import { useState } from "react";
export default function Reference({ token }: { token: string }) {
  const [busy, setBusy] = useState(false),
    [error, setError] = useState("");
  return (
    <form
      method="post"
      className="grid gap-4 mt-5"
      onSubmit={async (e) => {
        e.preventDefault();
        const reference = new FormData(e.currentTarget).get("reference");
        setBusy(true);
        try {
          const res = await fetch("/api/reference", {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify({ token, reference }),
          });
          if (res.ok) location.reload();
          else setError((await res.json()).error);
        } catch {
          setError("Check your connection and retry.");
        } finally {
          setBusy(false);
        }
      }}
    >
      <label>
        UPI transaction reference (UTR)
        <input
          name="reference"
          required
          inputMode="numeric"
          pattern="[0-9]{12}"
          placeholder="12 digits"
          className="block border p-3 rounded-lg w-full"
        />
      </label>
      <button className="btn" disabled={busy}>
        Submit for verification
      </button>
      <p role="alert">{error}</p>
    </form>
  );
}
