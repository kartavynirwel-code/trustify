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
import Services from "@/components/Services";

export default function Home() {
  return (
    <>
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
              Compare policies from 19 insurers with Rishab Sareen by your side,
              from your first quote to your next claim.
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
    </>
  );
}
