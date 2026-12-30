import { metadataFor } from "@/lib/seo";
import Page from "@/components/Page";
import ToolLinks from "@/components/ToolLinks";
import Services from "@/components/Services";
import Link from "next/link";
export const metadata = metadataFor("/services");

export default function Plans() {
  return (
    <Page
      label="Insurance"
      art="compass"
      actions={
        <Link className="btn" href="/finder">
          Find my cover →
        </Link>
      }
      title="Explore insurance"
      description="Select a category to see what to compare. Cover, waiting periods and exclusions depend on the policy you choose."
    >
      <Services />
      <ToolLinks />
      <Link className="actions font-bold" href="/partners">
        Explore all 19 insurance partners →
      </Link>
    </Page>
  );
}
