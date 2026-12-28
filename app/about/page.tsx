import Hero from "@/components/Hero";
import Phone from "@/components/Phone";
import Link from "next/link";
import { ArrowRight } from "lucide-react";
import "../orbit.css";
export default function About() {
  return (
    <section className="about">
      <div className="hero wrap">
        <div>
          <small>About Trustify</small>
          <h1>Insurance guidance from Rishab Sareen</h1>
          <p>
            Based in Indore, Rishab helps you compare policies from 19 insurers
            across India. Bring a renewal notice or a shortlist of plans to
            discuss premiums, exclusions and what to do if you need to claim.
          </p>
          <div className="actions">
            <Link className="btn" href="/contact">
              Ask Rishab <ArrowRight size={18} />
            </Link>
            <Phone />
          </div>
        </div>
        <Hero />
      </div>
    </section>
  );
}
