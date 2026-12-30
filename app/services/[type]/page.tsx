import { productMetadata } from "@/lib/seo";
import { CallButton } from "@/components/Callback";
import Link from "next/link";
import { notFound } from "next/navigation";
import { types } from "@/lib/catalog";
import Page from "@/components/Page";
import {
  ArrowRight,
  ClipboardList,
  Scale,
  RefreshCw,
  Headset,
} from "lucide-react";
const details = [
  [
    "Your vehicle",
    "Share whether you drive a car or a two-wheeler, the model and the registration year.",
    "Compare third-party and own-damage cover. Ask how the insured value, deductibles and add-ons affect the premium.",
  ],
  [
    "Your family",
    "Start with who needs cover and their age ranges. Leave medical records out of the initial enquiry.",
    "Compare room limits, waiting periods, co-payments and the hospitals near you in each insurer’s network.",
  ],
  [
    "Your property",
    "Tell us if you own or rent your home and whether you want to cover the structure, contents or both.",
    "Ask which events are covered, how belongings are valued and what limits apply to valuables.",
  ],
  [
    "Your itinerary",
    "Share the destination, dates, number of travellers and any activities you have planned.",
    "Check emergency medical limits, baggage delays, cancellation conditions and exclusions for activities.",
  ],
  [
    "Your business",
    "Describe your work, locations, equipment and how many people are on your team.",
    "Consider property damage, interruption and third-party liability. Ask which risks need separate cover.",
  ],
];
export async function generateMetadata({ params }: { params: Promise<{type:string}> }) {
  return productMetadata((await params).type);
}

export function generateStaticParams() {
  return types.map((t) => ({ type: t.toLowerCase() }));
}
export default async function Product({
  params,
}: {
  params: Promise<{ type: string }>;
}) {
  const { type } = await params;
  const index = types.findIndex((t) => t.toLowerCase() === type);
  if (index < 0) notFound();
  const [name, start, compare] = details[index];
  const summaries = [
    "Compare cover for your car or two-wheeler, from third-party liability to repairs after an accident.",
    "Explore individual and family plans with your preferred hospitals and everyday budget in mind.",
    "Choose protection for the building, the belongings inside it or both, whether you rent or own.",
    "Plan for medical expenses, lost bags and changes to your itinerary at home or abroad.",
    "Explore cover for your premises, equipment and liabilities based on the work you do.",
  ];
  return (
    <Page
      art={type}
      label={types[index]}
      back={["/services", "All insurance"]}
      title={types[index] + " insurance"}
      description={summaries[index]}
      actions={
        <>
          <Link className="btn" href={"/quote?type=" + types[index]}>
            Get a quote <ArrowRight size={18} />
          </Link>
          <CallButton source="Service" />
        </>
      }
    >
      <div className="row product-heading">
        <h2>Before you choose a policy</h2>
        <Link className="textlink" href={"/finder?type=" + types[index]}>
          Build a checklist <ArrowRight size={17} />
        </Link>
      </div>
      <div className="guide product-guide">
        <article>
          <ClipboardList />
          <div>
            <h3>{name}</h3>
            <p>{start}</p>
          </div>
        </article>
        <article>
          <Scale />
          <div>
            <h3>What to compare</h3>
            <p>{compare}</p>
          </div>
        </article>
      </div>
      {type === "health" && (
        <Link className="textlink health-shortcut" href="/tools">
          Compare plans and estimate your premium <ArrowRight size={17} />
        </Link>
      )}
      <div className="policy-help">
        <h3>Already insured?</h3>
        <Link href="/renew">
          <RefreshCw size={18} />
          Renew a policy
        </Link>
        <Link href={"/claims?type=" + types[index]}>
          <Headset size={19} />
          Get claim support
        </Link>
      </div>
      <p className="terms-note">
        Benefits and exclusions depend on the insurer and your policy wording.
      </p>
    </Page>
  );
}
