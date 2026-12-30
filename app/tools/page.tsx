import { metadataFor } from "@/lib/seo";
import { Suspense } from "react";
import Page from "@/components/Page";
import Planner, { PlannerFromUrl } from "./Planner";
export const metadata = metadataFor("/tools");

export default function Tools() {
  return (
    <Page
      label="Health insurance tools"
      title="Plan your health cover"
      description="Compare benefits, estimate a premium or make a checklist for your family. Your answers stay on this device."
      art="health"
    >
      <Suspense fallback={<Planner tab="compare" />}>
        <PlannerFromUrl />
      </Suspense>
    </Page>
  );
}
