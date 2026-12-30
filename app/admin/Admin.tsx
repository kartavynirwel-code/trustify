"use client";
import { useState } from "react";
import { LockKeyhole, ArrowRight } from "lucide-react";
export default function Admin() {
  const [recover, setRecover] = useState(false),
    [busy, setBusy] = useState(false),
    [error, setError] = useState(""),
    [code, setCode] = useState("");
  if (code)
    return (
      <div className="glass panel">
        <h2>Save your recovery code</h2>
        <p>
          Store it in a password manager. It works once and replaces any
          previous code.
        </p>
        <code className="block break-all my-5 select-all">{code}</code>
        <button className="btn" onClick={() => location.reload()}>
          I saved it · Continue
        </button>
      </div>
    );
  return (
    <form
      method="post"
      className="glass panel login-form"
      key={String(recover)}
      onSubmit={async (e) => {
        e.preventDefault();
        setBusy(true);
        setError("");
        const fields = Object.fromEntries(new FormData(e.currentTarget));
        try {
          const res = await fetch("/api/admin", {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify({
              ...fields,
              action: recover ? "recover" : "login",
            }),
          });
          const data = await res.json();
          if (!res.ok) setError(data.error);
          else if (data.recovery) setCode(data.recovery);
          else location.reload();
        } catch {
          setError("Check your connection and try again.");
        } finally {
          setBusy(false);
        }
      }}
    >
      <LockKeyhole className="login-lock" size={40} />
      <h2>{recover ? "Recover account" : "Welcome back"}</h2>
      {recover && (
        <>
          <p>Recovery signs out all devices and replaces your password.</p>
          <label>
            Recovery code
            <input name="code" required type="password" autoComplete="off" />
          </label>
        </>
      )}
      <label>
        {recover ? "New password" : "Admin password"}
        <input
          required
          minLength={recover ? 12 : 1}
          maxLength={256}
          type="password"
          name="password"
          autoComplete={recover ? "new-password" : "current-password"}
        />
      </label>
      {!recover && (
        <details>
          <summary>First device setup</summary>
          <label>
            Private setup code
            <input name="setup" type="password" autoComplete="off" />
          </label>
        </details>
      )}
      <button className="btn" disabled={busy}>
        {recover ? "Reset and sign in" : "Sign in"} <ArrowRight size={18} />
      </button>
      <button
        type="button"
        onClick={() => {
          setRecover(!recover);
          setError("");
        }}
      >
        {recover ? "Back to sign in" : "Forgot password or lost device?"}
      </button>
      <p role="alert">{error}</p>
    </form>
  );
}
