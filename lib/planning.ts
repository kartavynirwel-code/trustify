import { istDate } from "./dates";
import type { Lead } from "./leadTypes";
export function metrics(
  rows: Pick<Lead, "created" | "stage">[],
  month: string,
) {
  const group = rows.filter(
    (r) => istDate(new Date(r.created)).slice(0, 7) === month,
  );
  const converted = group.filter((r) => r.stage === "Converted").length;
  return {
    total: group.length,
    converted,
    rate: group.length
      ? Math.round((converted * 1000) / group.length) / 10
      : null,
  };
}
// New India Assurance, NIAHLIP25044V022425, annual table pp. 17–19.
export const levels = [3, 5, 10] as const;
const rates = [
  [35, 5746, 6665, 8033],
  [45, 6034, 7000, 8437],
  [50, 10357, 12032, 14501],
  [55, 13442, 15623, 18829],
  [60, 17436, 20271, 24431],
  [65, 23207, 26990, 32529],
];
export function annual(age: number, lakh: number) {
  const column = levels.findIndex((n) => n === lakh);
  if (column < 0 || !Number.isInteger(age) || age < 18 || age > 65) return null;
  return rates.find((row) => age <= row[0])![column + 1];
}
export function family(
  age: number,
  adults: number,
  kids: number,
  parents: number,
  priority: string,
) {
  if (
    ![age, adults, kids, parents].every(Number.isInteger) ||
    age < 18 ||
    age > 110 ||
    adults < 1 ||
    adults > 2 ||
    kids < 0 ||
    kids > 6 ||
    parents < 0 ||
    parents > 4
  )
    return [];
  const suggestions = [
    adults + kids > 1
      ? "Compare a family floater with separate policies. A floater shares one limit across covered members."
      : "Start with individual cover and check the annual limit available to you.",
  ];
  if (kids)
    suggestions.push(
      "Check each child’s entry age, dependency rules and when they must move to separate cover.",
    );
  if (parents)
    suggestions.push(
      "Request a separate quote for parents as well as a combined quote. Compare co-payments and waiting periods for each parent.",
    );
  if (age >= 60)
    suggestions.push(
      "Ask for senior and standard options. Check entry age, renewal conditions and any required medical tests.",
    );
  if (priority === "Access")
    suggestions.push(
      "Ask the insurer to confirm cashless access at your preferred hospitals for the exact plan.",
    );
  if (priority === "Cost")
    suggestions.push(
      "Compare the annual premium alongside deductibles, room limits and the share of each bill you pay.",
    );
  if (priority === "Work")
    suggestions.push(
      "Check when employer cover ends and whether a separate policy or super top-up would cover gaps in the meantime.",
    );
  return suggestions;
}
