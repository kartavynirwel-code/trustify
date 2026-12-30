import { metadataFor } from "@/lib/seo";
import Hero from "@/components/Hero";
import Page from "@/components/Page";
import Phone from "@/components/Phone";
import Link from "next/link";
import { ArrowRight, Files, CalendarClock, Headset } from "lucide-react";
import "../orbit.css";

export const metadata = metadataFor("/about");

export default function About() {
  return (
    <Page
      label="About Trustify"
      title="Meet Rishab Sareen"
      description="From Indore, Rishab helps people across India compare insurance from 19 partners. Bring your questions about a new policy, an upcoming renewal or a claim."
      actions={
        <>
          <Link className="btn" href="/contact">
            Ask Rishab <ArrowRight size={18} />
          </Link>
          <Phone />
        </>
      }
      visual={
        <div className="hero orbit-window">
          <Hero />
        </div>
      }
    >
      <h2>How Rishab can help</h2>
      <div className="support">
        {(
          [
            [
              Files,
              "Compare cover",
              "Check what each policy includes and what you would pay yourself.",
              "/services",
            ],
            [
              CalendarClock,
              "Review a renewal",
              "See what has changed since your last policy and set a reminder.",
              "/renew",
            ],
            [
              Headset,
              "Prepare for a claim",
              "Find your insurer’s instructions and the documents to keep handy.",
              "/claims",
            ],
          ] as const
        ).map(([Icon, title, copy, url]) => (
          <Link href={url} key={url}>
            <Icon />
            <h3>{title}</h3>
            <p>{copy}</p>
            <ArrowRight size={18} />
          </Link>
        ))}
      </div>
    </Page>
  );
}
