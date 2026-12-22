"use client";
import { useState } from "react";
type Checkout = new (options: Record<string, unknown>) => { open: () => void };
declare global {
  interface Window {
    Razorpay?: Checkout;
  }
}
async function post(path: string, body: object) {
  const response = await fetch("/api/" + path, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(body),
  });
  const data = await response.json();
  if (!response.ok) throw Error(data.error);
  return data;
}
export default function Pay({ token }: { token: string }) {
  const [busy, set] = useState(false),
    [status, show] = useState("");
  async function pay() {
    set(true);
    show("Checking your order…");
    try {
      const data = await post("orders", { token });
      if (data.demo) {
        show(
          "Demo only. Your signed quote is valid. Razorpay test keys are needed to open checkout.",
        );
        set(false);
        return;
      }
      if (!window.Razorpay)
        await new Promise<void>((resolve, reject) => {
          const s = document.createElement("script");
          s.src = "https://checkout.razorpay.com/v1/checkout.js";
          s.onload = () => resolve();
          s.onerror = () => reject(Error("Could not load Razorpay."));
          document.head.appendChild(s);
        });
      if (!window.Razorpay) throw Error("Checkout unavailable.");
      show("");
      new window.Razorpay({
        key: process.env.NEXT_PUBLIC_RAZORPAY_KEY_ID,
        name: "Trustify",
        order_id: data.id,
        currency: data.currency,
        amount: data.amount,
        theme: { color: "#008A66" },
        modal: { ondismiss: () => set(false) },
        handler: async (result: object) => {
          try {
            const verified = await post("verify", { ...result, token });
            show(
              verified.paid
                ? "Test payment received."
                : "Checkout verified. Awaiting capture.",
            );
          } catch {
            show("Unable to confirm. Check with Rishab before retrying.");
          }
        },
      }).open();
    } catch (e) {
      show(e instanceof Error ? e.message : "Unable to start payment.");
      set(false);
    }
  }
  return (
    <>
      <button className="btn" disabled={busy} onClick={pay}>
        Pay
      </button>
      <p role="status">{status}</p>
    </>
  );
}
