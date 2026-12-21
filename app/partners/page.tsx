import Page from "@/components/Page";
import { partners } from "@/lib/catalog";
import { ShieldCheck } from "lucide-react";
export default function Partners() {
  return (
    <Page label="Our network" title="Insurance partners">
      <div className="partners">
        {partners.map((p) => (
          <div key={p} className="glass">
            <ShieldCheck />
            {p}
          </div>
        ))}
      </div>
    </Page>
  );
}
