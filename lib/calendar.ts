import { daysLeft, offset, display } from "./dates";

export function reminderDay(expiry: string, today: string, lead: number) {
  if (
    !/^\d{4}-\d{2}-\d{2}$/.test(expiry) ||
    !Number.isFinite(Date.parse(expiry)) ||
    offset(expiry, 0) !== expiry ||
    daysLeft(expiry, today) < 0 ||
    daysLeft(expiry, today) > 3650 ||
    ![1, 7, 14, 30].includes(lead)
  )
    return null;
  return offset(expiry, -Math.min(lead, daysLeft(expiry, today)));
}

export function reminderFile(expiry: string, today: string, lead: number) {
  const date = reminderDay(expiry, today, lead);
  if (!date) throw Error("Invalid reminder");
  const compact = (s: string) => s.replaceAll("-", "");
  return [
    "BEGIN:VCALENDAR",
    "VERSION:2.0",
    "PRODID:-//Trustify//Renewals//EN",
    "BEGIN:VEVENT",
    "UID:trustify-" + expiry + "-" + date + "@renewals.local",
    "DTSTAMP:" +
      new Date().toISOString().replace(/[-:]/g, "").split(".")[0] +
      "Z",
    "DTSTART;VALUE=DATE:" + compact(date),
    "DTEND;VALUE=DATE:" + compact(offset(date, 1)),
    "SUMMARY:Review insurance renewal",
    "DESCRIPTION:Policy expires on " +
      display(expiry).replaceAll(",", "\\,") +
      ". Contact Trustify.",
    "TRANSP:TRANSPARENT",
    "END:VEVENT",
    "END:VCALENDAR",
    "",
  ].join("\r\n");
}
