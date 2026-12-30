import { metadataFor } from "@/lib/seo";
import { Suspense } from "react";
import Guide, { GuideFromUrl } from "./Guide";

import Page from "@/components/Page";
import { contact } from "@/lib/catalog";
export const metadata = metadataFor("/claims");

export default function Claims() {
  return (
    <Page
      art="claim"
      label="Claims support"
      title="Help with a claim"
      description="Report the incident directly to your insurer and keep your claim number handy. Rishab can guide you through the paperwork, but messaging him does not register a claim."
    >
      <Suspense fallback={<Guide url={contact()} />}>
        <GuideFromUrl url={contact()} />
      </Suspense>
    </Page>
  );
}
