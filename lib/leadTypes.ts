import { types } from "./catalog";
export const interests = [...types, "Not sure yet"] as const;
export const stages = [
  "New",
  "Contacted",
  "Qualified",
  "Quoted",
  "Follow-up",
  "Converted",
  "Closed",
] as const;
export const times = ["Any time", "Morning", "Afternoon", "Evening"] as const;
export const consentText =
  "I agree to a call from Trustify about this enquiry.";
export type Lead = {
  id: string;
  name: string;
  phone: string;
  interest: (typeof interests)[number];
  preferred: (typeof times)[number];
  source: string;
  created: string;
  stage: (typeof stages)[number];
  followup: string;
  notes: string;
  revision: string;
};
