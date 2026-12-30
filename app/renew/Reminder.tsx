"use client";
import { CalendarPlus, Download } from "lucide-react";
import { useEffect, useState } from "react";
import { reminderDay, reminderFile } from "@/lib/calendar";
import { daysLeft, display, istDate, offset } from "@/lib/dates";

export default function Reminder() {
  const [today, setToday] = useState("");
  useEffect(() => {
    const refresh = () => setToday(istDate());
    refresh();
    document.addEventListener("visibilitychange", refresh);
    return () => document.removeEventListener("visibilitychange", refresh);
  }, []);
  const [expiry, setExpiry] = useState("");
  const [lead, setLead] = useState(7);
  const date = reminderDay(expiry, today, lead);
  const left = daysLeft(expiry, today);
  return (
    <aside className="glass panel calendar">
      <CalendarPlus size={30} />
      <h2>Set a renewal reminder</h2>
      <label>
        Policy expiry date
        <input
          type="date"
          min={today || undefined}
          onFocus={() => setToday(istDate())}
          max={today ? offset(today, 3650) : undefined}
          value={expiry}
          onChange={(e) => setExpiry(e.target.value)}
        />
      </label>
      <label>
        Remind me
        <select value={lead} onChange={(e) => setLead(Number(e.target.value))}>
          {[1, 7, 14, 30].map((n) => (
            <option key={n} value={n}>
              {n} day{n === 1 ? "" : "s"} before expiry
            </option>
          ))}
        </select>
      </label>
      <div aria-live="polite">
        {date ? (
          <>
            <strong>
              {left === 0
                ? "Expires today"
                : left + " day" + (left === 1 ? "" : "s") + " left"}
            </strong>
            <p>
              {date === today ? "Review today" : "Review on " + display(date)} ·
              India time
            </p>
          </>
        ) : expiry ? (
          "Choose today or a future date within 10 years."
        ) : (
          "Your date stays on this device."
        )}
      </div>
      <button
        className="btn"
        disabled={!date}
        onClick={() => {
          const link = document.createElement("a");
          const file = new Blob([reminderFile(expiry, today, lead)], {
            type: "text/calendar;charset=utf-8",
          });
          link.href = URL.createObjectURL(file);
          link.download = "Trustify-renewal-" + expiry + ".ics";
          link.click();
          setTimeout(() => URL.revokeObjectURL(link.href), 30000);
        }}
      >
        <Download size={17} />
        Download calendar event
      </button>
      <p>
        Open the .ics file in your calendar and save the event. Alerts follow
        your calendar settings.
      </p>
    </aside>
  );
}
