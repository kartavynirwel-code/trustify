import Page from "@/components/Page";
import Link from "next/link";
export default function About() {
  return (
    <Page
      label="About Trustify"
      title="Meet Rishab Sareen"
      description="Rishab owns Trustify and helps individuals, families and businesses in India make sense of insurance."
    >
      <div className="glass panel">
        <h2>One person to turn to</h2>
        <p>
          Bring your current policy or start with a question. Rishab can walk
          you through the premium, exclusions and claim process so you know what
          each option covers before you decide.
        </p>
        <p>
          When it’s time to renew, ask Rishab to review what’s changed and
          compare the options again.
        </p>
        <Link className="btn" href="/contact">
          Talk to Rishab →
        </Link>
      </div>
    </Page>
  );
}
