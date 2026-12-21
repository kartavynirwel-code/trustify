import Story from "@/components/Story";
import Link from "next/link";
import {
  ArrowRight,
  ArrowDown,
  ArrowUpRight,
  RefreshCw,
  ShieldCheck,
  Headset,
} from "lucide-react";
import Directory from "./partners/Directory";
import Services from "@/components/Services";
import Hero from "@/components/Hero";
import Waves from "@/components/Waves";
export default function Home() {
  return (
    <>
      <section className="sky">
        <Waves />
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
              Explore cover from 19 insurance partners with Rishab Sareen by
              your side, from your first policy to your next claim.
            </p>
            <div className="actions">
              <a href="#insurance" className="btn">
                Explore insurance <ArrowRight size={19} />
              </a>
              <Link className="btn alt" href="/renew">
                <RefreshCw size={17} />
                Renew a policy
              </Link>
            </div>
          </div>
          <Hero />
        </div>
      </section>
      <section id="insurance" className="wrap blockspace">
        <div className="flex justify-between items-end gap-3">
          <div>
            <small>Choose your cover</small>
            <h2>What would you like to protect?</h2>
          </div>
          <a className="more" href="#partners">
            Our 19 partners <ArrowDown size={18} />
          </a>
        </div>
        <Services />
      </section>
      <section className="wrap support">
        {(
          [
            [
              RefreshCw,
              "Renew a policy",
              "Review your current cover and check what’s changed.",
              "/renew",
            ],
            [
              ShieldCheck,
              "Get claim support",
              "Find out who to contact and what to keep handy.",
              "/claims",
            ],
            [
              Headset,
              "Ask Rishab",
              "Talk through a policy term or compare your options.",
              "/contact",
            ],
          ] as const
        ).map(([Icon, title, desc, href]) => (
          <Link key={String(href)} href={String(href)}>
            <Icon size={25} />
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
            <h2 id="network-heading">Insurance partners</h2>
          </div>
          <Link
            className="inline-flex items-center gap-2 font-bold text-[#6cffe2]"
            href="/partners"
          >
            Open partners page <ArrowUpRight size={18} />
          </Link>
        </div>
        <Directory embedded />
      </section>
      <Story />
    </>
  );
}
