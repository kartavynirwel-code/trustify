import Enquiry from "@/components/Enquiry";
import Page from "@/components/Page";
import { contact } from "@/lib/catalog";
export default async function Quote({
  searchParams,
}: {
  searchParams: Promise<{ type?: string }>;
}) {
  return (
    <Page label="Plan comparison" title="Request a quote">
      <Enquiry initial={(await searchParams).type || "Motor"} url={contact()} />
    </Page>
  );
}
