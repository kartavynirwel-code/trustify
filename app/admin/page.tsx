import { cookies } from "next/headers";
import { authenticated, demo } from "@/lib/security";
import { customers } from "@/lib/customers";
import { daysLeft, istDate } from "@/lib/dates";
import { preview, reminder } from "@/lib/messages";
import Admin from "./Admin";
import Page from "@/components/Page";
export const metadata = { robots: { index: false, follow: false } };
export default async function Dashboard() {
  const logged = authenticated((await cookies()).get("trustify")?.value);
  const today = istDate();
  const rows = logged
    ? (await customers(today))
        .map((c) => {
          const m = reminder(c, today);
          return {
            ...c,
            days: daysLeft(c.expiryDate, today),
            preview:
              demo() && m
                ? (m.owner ? "Owner · " : "Customer · ") + preview(m)
                : "",
          };
        })
        .sort((a, b) => a.days - b.days)
    : null;
  return (
    <Page
      art={logged ? undefined : "quote"}
      split={!logged}
      description={
        logged
          ? undefined
          : "Sign in to review upcoming renewals, prepare quotations and manage customer messages."
      }
      title={logged ? "Policy renewals" : "Owner sign in"}
      label={"Trustify admin" + (demo() ? " · Demo mode" : "")}
    >
      <Admin rows={rows} />
    </Page>
  );
}
