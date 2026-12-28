import { CallButton } from "@/components/Callback";
import Enquiry from "@/components/Enquiry";
import Page from "@/components/Page";
import { contact } from "@/lib/catalog";
export default async function Quote({
  searchParams,
}: {
  searchParams: Promise<{ type?: string }>;
}) {
  return (
    <Page
      description="Tell Rishab what you want to insure. You can review your request in WhatsApp before sending it."
      art="quote"
      split
      label="Plan comparison"
      title="Request a quote"
    >
      <Enquiry initial={(await searchParams).type || "Motor"} url={contact()} />
      <CallButton source="Quote" />
    </Page>
  );
}
