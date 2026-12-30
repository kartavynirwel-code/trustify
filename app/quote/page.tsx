import { metadataFor } from "@/lib/seo";
import { Suspense } from "react";
import { CallButton } from "@/components/Callback";
import Enquiry, { EnquiryFromUrl } from "@/components/Enquiry";
import Page from "@/components/Page";
import { contact } from "@/lib/catalog";
export const metadata = metadataFor("/quote");

export default function Quote() {
  return (
    <Page
      description="Tell Rishab what you want to insure. You can review your request in WhatsApp before sending it."
      art="quote"
      split
      label="Plan comparison"
      title="Request a quote"
    >
      <Suspense fallback={<Enquiry initial="Motor" url={contact()} />}>
        <EnquiryFromUrl url={contact()} />
      </Suspense>
      <CallButton source="Quote" />
    </Page>
  );
}
