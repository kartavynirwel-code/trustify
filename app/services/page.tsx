import Page from "@/components/Page";
import ToolLinks from "@/components/ToolLinks";
import Services from "@/components/Services";
import Link from "next/link";
export default function Plans() {
  return (
    <Page
      label="Services"
      title="What would you like to insure?"
      description="Select a category to see what to compare. Cover, waiting periods and exclusions depend on the policy you choose."
    >
      <Link className="choose-link" href="/finder">
        Find my cover →
      </Link>
      <Services />
      <ToolLinks />
      <Link className="actions font-bold" href="/partners">
        Explore all 19 insurance partners →
      </Link>
    </Page>
  );
}
