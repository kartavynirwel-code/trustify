import { metadataFor } from "@/lib/seo";
import { Suspense } from "react";
import { contact } from "@/lib/catalog";
import Finder, { FinderFromUrl } from "./Finder";


export const metadata = metadataFor("/finder");

export default function FinderPage() {
  return (
    <section className="inner sunny finder-page">
      <div className="wrap">
        <Suspense fallback={<Finder contact={contact()} />}>
          <FinderFromUrl contact={contact()} />
        </Suspense>
      </div>
    </section>
  );
}
