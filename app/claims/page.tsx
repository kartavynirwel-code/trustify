import Enquiry from "@/components/Enquiry";
import Page from "@/components/Page";
import { contact } from "@/lib/catalog";
export const dynamic = "force-dynamic";
export default function Claims() {
  return (
    <Page
      art="claim"
      split
      label="Claims support"
      title="Need help with a claim?"
      description="Report the incident directly to your insurer through the claims channel on your policy. Keep your reference number handy. Messaging Rishab here does not register a claim."
    >
      <Enquiry url={contact()} initial="Health" purpose="claim" />
    </Page>
  );
}
