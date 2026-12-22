import Story from "@/components/Story";
import Link from "next/link";
import { ArrowRight, Compass, ArrowUpRight, RefreshCw } from "lucide-react";
import Directory from "./partners/Directory";
import Services from "@/components/Services";
import Hero from "@/components/Hero";
export default function Home() {
  return (
    <>
      <section className="sky">
        <div className="horizon" aria-hidden="true" />
        <div className="wrap hero">
          <div className="copy">
            <span className="eyebrow">
              <i /> Insurance guidance across India
            </span>
            <h1>
              All Insurances,
              <br />
              <em>One Trusted Name</em>
            </h1>
            <p>
              Compare cover from 19 insurers with Rishab sareen. Get help
              choosing a policy, renewing it or making a claim.
            </p>
            <div className="actions">
              <a href="#insurance" className="btn">
                Explore insurance <ArrowRight size={19} />
              </a>
              <Link prefetch={false} className="btn alt" href="/renew">
                <RefreshCw size={17} />
                Renew a policy
              </Link>
            </div>
          </div>
          <Hero />
        </div>
      </section>
      <section id="insurance" className="wrap blockspace">
        <div className="collection-heading">
          <div>
            <small>Explore insurance</small>
            <h2>
              Protect <em>what matters.</em>
            </h2>
          </div>
          <Link prefetch={false} className="choose-link" href="/finder">
            <Compass size={21} /> Find my cover <ArrowRight size={17} />
          </Link>
        </div>
        <Services />
      </section>
      <section className="wrap support">
        {(
          [
            [
              "renew",
              "Renew a policy",
              "Review your current cover and check what’s changed.",
              "/renew",
            ],
            [
              "claim",
              "Get claim support",
              "Find out who to contact and what to keep handy.",
              "/claims",
            ],
            [
              "chat",
              "Ask Rohit",
              "Talk through a policy term or compare your options.",
              "/contact",
            ],
          ] as const
        ).map(([art, title, desc, href]) => (
          <Link prefetch={false} key={String(href)} href={String(href)}>
            <img src={"/cover/" + art + ".webp"} alt="" loading="lazy" />
            <h3>{String(title)}</h3>
            <p>{String(desc)}</p>
            <ArrowUpRight className="corner" />
          </Link>
        ))}
      </section>
      <section
        id="partners"
        className="wrap home-network"
        aria-labelledby="network-heading"
      >
        <div className="flex flex-wrap items-end justify-between gap-3">
          <div>
            <small>Our network</small>
            <h2 id="network-heading">
              Insurance <em>partners.</em>
            </h2>
          </div>
          <Link
            prefetch={false}
            className="inline-flex items-center gap-2 font-bold text-[#6cffe2]"
            href="/partners"
          >
            View directory <ArrowUpRight size={18} />
          </Link>
        </div>
        <Directory embedded />
      </section>
      <Story />
    </>
  );
}
