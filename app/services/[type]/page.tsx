import { CallButton } from "@/components/Callback";
import Link from "next/link";
import { notFound } from "next/navigation";
import { types } from "@/lib/catalog";
import Page from "@/components/Page";
import { ArrowRight } from "lucide-react";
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
  return (
    <Page
      art={type}
      label="Insurance guide"
      title={types[index] + " insurance"}
    >
      {type === "health" && (
        <Link className="choose-link" href="/tools">
          Compare plans and estimate your premium →
        </Link>
      )}
      <div className="guide">
        <article className="glass">
          <h3>{name}</h3>
          <p>{start}</p>
        </article>
        <article className="glass">
          <h3>What to compare</h3>
          <p>{compare}</p>
        </article>
      </div>
      <div className="actions">
        <Link className="btn" href={"/quote?type=" + types[index]}>
          Get a quote <ArrowRight size={18} />
        </Link>
        <Link className="btn alt" href={"/finder?type=" + types[index]}>
          Build a checklist
        </Link>
        <Link className="btn alt" href="/services">
          All insurance types
        </Link>
      </div>
      <p>
        Benefits and exclusions depend on the insurer and the wording of your
        policy.
      </p>
      <CallButton source="Service" />
    </Page>
  );
}
