import Guide from "./Guide";

import Page from "@/components/Page";
import { contact, types } from "@/lib/catalog";
export const dynamic = "force-dynamic";
export default async function Claims({
  searchParams,
}: {
  searchParams: Promise<{ type?: string }>;
}) {
  const { type } = await searchParams;
  const initial = types.find((t) => t === type);
  return (
    <Page
      art="claim"
      label="Claims support"
      title="Help with a claim"
      description="Report the incident directly to your insurer and keep your claim number handy. Rishab can guide you through the paperwork, but messaging him does not register a claim."
    >
      <Guide key={initial} initial={initial} url={contact()} />
    </Page>
  );
}
