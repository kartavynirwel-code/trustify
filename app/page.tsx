import { metadataFor, brandSchema } from "@/lib/seo";
import { CallButton } from "@/components/Callback";
import Link from "next/link";
import {
  ArrowRight,
  ArrowUpRight,
  RefreshCw,
  ShieldCheck,
  Headset,
  Compass,
} from "lucide-react";
import Directory from "./partners/Directory";
import ToolLinks from "@/components/ToolLinks";
import Services from "@/components/Services";

export const metadata = metadataFor("/");

export default function Home() {
  return (
    <>
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: brandSchema() }} />
      <section className="sunny">
        <div className="wrap welcome">
          <div className="intro">
            <div className="region">
              <ShieldCheck size={19} /> Insurance guidance across India
            </div>
            <h1>
              All Insurances,
              <br />
              One{" "}
              <span>
                Trusted
                <svg
                  viewBox="0 0 235 15"
                  aria-hidden="true"
                  preserveAspectRatio="none"
                >
                  <path
                    d="M3 13 Q95 -7 230 8 Q235 9 229 11 Q109 6 4 15Z"
                    fill="currentColor"
                  />
                </svg>
              </span>{" "}
              Name.
            </h1>
            <p>
              Trustify helps you compare policies from 19 insurers. Based in Indore, Rishab Sareen supports you from your first quote to your next claim.
            </p>
            <div className="actions">
              <Link href="/quote" className="btn">
                Get a quote <ArrowRight size={19} />
              </Link>
              <Link href="/renew" className="btn alt">
                <RefreshCw size={17} /> Renew a policy
              </Link>
            </div>
          </div>
          <img
            className="family"
            src="/family.webp"
            alt="A family outside their home with their car"
            width="1536"
            height="1024"
            fetchPriority="high"
          />
        </div>
      </section>
      <section id="insurance" className="wrap section">
        <div className="row">
          <h2>Explore insurance</h2>
          <Link className="textlink" href="/finder">
            <Compass size={19} /> Find my cover <ArrowRight size={17} />
          </Link>
        </div>
        <Services />
        <ToolLinks />
        <div className="call-strip">
          <div>
            <h3>Prefer to talk it through?</h3>
            <p>Choose a time for Rishab to call you about your cover.</p>
          </div>
          <CallButton source="Home" />
        </div>
      </section>
      <section className="help">
        <div className="wrap section">
          <h2>Already have a policy?</h2>
          <div className="support">
            {[
              {
                Icon: RefreshCw,
                title: "Renew a policy",
                desc: "Check your expiry date and set a calendar reminder.",
                href: "/renew",
              },
              {
                Icon: ShieldCheck,
                title: "Get claim support",
                desc: "Find out who to contact and what details to keep handy.",
                href: "/claims",
              },
              {
                Icon: Headset,
                title: "Ask Rishab",
                desc: "Get help understanding a policy term or comparing quotes.",
                href: "/contact",
              },
            ].map(({ Icon, title, desc, href }) => (
              <Link key={href} href={href}>
                <Icon />
                <h3>
                  {title} <ArrowUpRight size={19} />
                </h3>
                <p>{desc}</p>
              </Link>
            ))}
          </div>
        </div>
      </section>
      <section className="wrap section" id="partners">
        <div className="row">
          <h2>Insurance partners</h2>
          <Link className="textlink" href="/partners">
            View directory <ArrowRight size={17} />
          </Link>
        </div>
        <Directory embedded />
      </section>
      <section className="wrap common">
        <h2>Common questions</h2>
        <div>
          <details>
            <summary>How can I compare two policies?</summary>
            <p>
              Use the <Link href="/finder">cover finder</Link> to build a
              checklist. Ask about exclusions, deductibles and claim conditions
              alongside the premium.
            </p>
          </details>
          <details>
            <summary>Can I set a renewal reminder?</summary>
            <p>
              Choose your expiry date on the{" "}
              <Link href="/renew">renewal page</Link> and save the downloaded
              event to your calendar. The date stays on your device.
            </p>
          </details>
          <details>
            <summary>Does a callback request register a claim?</summary>
            <p>
              No. Report a claim directly to your insurer using the instructions
              in your policy. For help preparing, visit{" "}
              <Link href="/claims">claim support</Link>.
            </p>
          </details>
        </div>
      </section>
    </>
  );
}
