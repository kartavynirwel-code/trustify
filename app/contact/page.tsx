import { metadataFor } from "@/lib/seo";
import { CallButton } from "@/components/Callback";
import Phone from "@/components/Phone";
import Enquiry from "@/components/Enquiry";
import Page from "@/components/Page";
import { contact } from "@/lib/catalog";
export const metadata = metadataFor("/contact");

export default function Contact() {
  return (
    <Page
      art="chat"
      split
      label="Contact"
      title="Talk to Rishab Sareen"
      description="Ask about a plan, a renewal or the next steps for a claim."
    >
      <div className="mt-5">
        <Phone />
      </div>
      <Enquiry url={contact()} />
      <CallButton source="Contact" />
    </Page>
  );
}
