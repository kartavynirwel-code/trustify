import Page from "@/components/Page";
import Directory from "./Directory";
export default async function Partners({
  searchParams,
}: {
  searchParams: Promise<{ q?: string }>;
}) {
  const { q } = await searchParams;
  const initial = typeof q === "string" ? q.slice(0, 100) : "";
  return (
    <Page
      label="Our network"
      title="Insurance partners"
      description="Search by current or former name to find an insurer in our network."
      art="business"
    >
      <Directory key={initial} initial={initial} />
    </Page>
  );
}
