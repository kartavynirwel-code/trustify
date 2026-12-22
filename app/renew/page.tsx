import Reminder from "./Reminder";
import { istDate } from "@/lib/dates";
import Enquiry from "@/components/Enquiry";
import Page from "@/components/Page";
import { contact } from "@/lib/catalog";
export const dynamic = "force-dynamic";
export default function Renew() {
  return (
    <Page
      art="renew"
      label="Policy renewals"
      title="Review your renewal"
      description="Tell Rishab which policy is coming up for renewal. Include the insurer and expiry date if you know them. If you already have a payment link, open it directly from your WhatsApp message."
    >
      <div className="renew-layout">
        <Reminder today={istDate()} />
        <Enquiry url={contact()} initial="Motor" purpose="renew" />
      </div>
    </Page>
  );
}
