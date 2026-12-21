import { partners, types } from "@/lib/catalog";
import { offset } from "@/lib/dates";
// Deliberately unroutable Indian demo numbers. Premiums in INR.
export function fixtures(today: string) {
  return [
    "Asha Mehra",
    "Arjun Rao",
    "Isha Jain",
    "Rohan Shah",
    "Leena Das",
    "Kabir Sen",
    "Zoya Ali",
    "Vivek Patel",
    "Prisha Nair",
  ].map((name, i) => ({
    id: "demo" + (i + 1),
    name,
    phone: "+91000000000" + (i + 1),
    policyType: types[i % 5],
    insurer: partners[i],
    policyNumber: "TF-2026-00" + (11 + i),
    expiryDate: offset(today, [8, 7, 3, 8, 12, 7, 26, 35, 1][i]),
    lastPremium: [14500, 21000, 7200, 3400, 21700, 8500, 13200, 6200, 2300][i],
    whatsappOptIn: i !== 5 && i !== 8,
  }));
}
