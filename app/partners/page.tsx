import { metadataFor } from "@/lib/seo";
import { Suspense } from "react";
import Page from "@/components/Page";
import Directory, { DirectoryFromUrl } from "./Directory";
export const metadata = metadataFor("/partners");

export default function Partners() {
  return (
    <Page
      label="Our network"
      title="Insurance partners"
      description="Search by current or former name to find an insurer in our network."
      art="business"
    >
      <Suspense fallback={<Directory />}>
        <DirectoryFromUrl />
      </Suspense>
    </Page>
  );
}
