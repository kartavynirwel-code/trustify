import Page from "@/components/Page";
import Planner from "./Planner";
export default async function Tools({
  searchParams,
}: {
  searchParams: Promise<{ tab?: string }>;
}) {
  const { tab } = await searchParams;
  return (
    <Page
      label="Health insurance tools"
      title="Plan your health cover"
      description="Compare benefits, estimate a premium or make a checklist for your family. Your answers stay on this device."
      art="health"
    >
      <Planner tab={tab === "premium" || tab === "family" ? tab : "compare"} />
    </Page>
  );
}
