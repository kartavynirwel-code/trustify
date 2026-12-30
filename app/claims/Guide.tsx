"use client";
import { useSearchParams } from "next/navigation";
import { ListChecks, MessageCircle } from "lucide-react";
import Enquiry from "@/components/Enquiry";
import { useState } from "react";
import { partners, types } from "@/lib/catalog";
const resources: Record<string, [string, string, string]> = {
  "Tata AIG": [
    "Motor",
    "www.tataaig.com/motor-insurance/car-insurance",
    "Check the car claims section and keep the garage estimate for the survey.",
  ],
  "ICICI Lombard": [
    "Motor",
    "www.icicilombard.com/motor-Insurance-Claims",
    "Report the loss and arrange inspection. For reimbursement keep the paid invoice and receipt.",
  ],
  "Bajaj General Insurance": [
    "Motor",
    "www.bajajgeneralinsurance.com/motor-insurance/motor-insurance-claim-process.html",
    "Follow the motor claim process and confirm survey arrangements before authorising repairs.",
  ],
  "Go Digit": [
    "Motor",
    "www.godigit.com/motor-insurance/file-motor-claims-online-on-digit-app",
    "Select your policy in the Digit app. Record the incident location, time and damage photos.",
  ],
  "HDFC ERGO": [
    "Health",
    "www.hdfcergo.com/claim/track-health-insurance-claim/document-check-list",
    "Use the checklist for your claim. Match the hospital bills with prescriptions and test reports.",
  ],
  "Generali Central": [
    "Motor",
    "www.generalicentralinsurance.com/motor-insurance/motor-claim-process",
    "Request the motor claim form and confirm whether your vehicle needs additional commercial documents.",
  ],
  "Care Health Insurance": [
    "Health",
    "www.careinsurance.com/health-insurance/health-insurance-claim",
    "For cashless care ask the hospital to request approval. For reimbursement check the submission deadline and bill requirements.",
  ],
  "New India Assurance": [
    "Health",
    "www.newindia.co.in/health-claim-info",
    "Identify your third-party administrator on your policy and follow its claim registration link.",
  ],
  "Oriental Insurance": [
    "Health",
    "www.orientalinsurance.org.in/tpa",
    "Match your health card with the administrator directory before contacting the claims team.",
  ],
  "National Insurance": [
    "Motor",
    "nationalinsurance.nic.co.in/",
    "Use the insurer’s website or the claim contact on your schedule to confirm the reporting channel.",
  ],
  "Liberty Insurance": [
    "Motor",
    "www.libertyinsurance.in/claims/motor-claims.html",
    "Use the motor claims page to check the signed form and vehicle documents required.",
  ],
  "Zuno Insurance": [
    "Motor",
    "www.hizuno.com/claims",
    "Choose motor claims and follow the instructions for reporting and assessment.",
  ],
  "United India Insurance": [
    "Health",
    "www.uiic.co.in/web/sites/default/files/Circular/Claim%20Documents%20Check%20List%2009032017.pdf",
    "Contact the administrator on your health card. Confirm the latest requirements before relying on this older checklist.",
  ],
  "SBI General Insurance": [
    "Motor",
    "www.sbigeneral.in/claim/motor",
    "Open the motor claim channel and keep the policy and incident details ready for registration.",
  ],
  "IFFCO Tokio General Insurance": [
    "Motor",
    "www.iffcotokio.co.in/motor-insurance/claims",
    "Follow the motor claims guide and give the vehicle location for inspection.",
  ],
  "Shriram General Insurance": [
    "Motor",
    "www.shriramgi.com/motor-insurance/how-to-claim",
    "Report the incident online or by phone and retain the registration reference.",
  ],
  "IndusInd General Insurance": [
    "Motor",
    "www.indusindinsurance.com/motor-insurance/",
    "Use the insurer’s app or claims page promptly. Check reimbursement requirements for a non-network garage.",
  ],
  "Magma General Insurance": [
    "Motor",
    "www.magmainsurance.com/claims",
    "Select the motor claim route and request the correct claim form for your vehicle.",
  ],
};
const documents = {
  Motor:
    "Registration certificate, driving licence, incident photos, repair estimate and police report if required.",
  Health:
    "Health card, admission details, discharge summary, itemised bills, receipts, prescriptions and reports.",
  Travel:
    "Travel itinerary, tickets, evidence of the disruption or loss and related receipts.",
  Home: "Evidence of damage, ownership records, inventory and repair estimates.",
  Business:
    "Incident report, loss inventory, invoices and supporting business records.",
};
export default function Guide({
  url,
  initial,
}: {
  url: string;
  initial?: (typeof types)[number];
}) {
  const [insurer, set] = useState(""),
    [kind, choose] = useState<(typeof types)[number]>(initial ?? "Health");
  const entry = resources[insurer.split(" (")[0]];
  return (
    <div className="tool-grid claim-columns">
      <section className="claim-guide">
        <h2>
          <ListChecks />
          Claim checklist
        </h2>
        <label>
          Insurer
          <select
            value={insurer}
            onChange={(e) => {
              set(e.target.value);
              const guide = resources[e.target.value.split(" (")[0]];
              if (!initial && guide) choose(guide[0] as typeof kind);
            }}
          >
            <option value="">Choose your insurer</option>
            {partners.map((name) => (
              <option key={name}>{name}</option>
            ))}
          </select>
        </label>
        <label>
          Policy type
          <select
            value={kind}
            onChange={(e) => choose(e.target.value as typeof kind)}
          >
            {types.map((t) => (
              <option key={t}>{t}</option>
            ))}
          </select>
        </label>
        <div aria-live="polite">
          <h3>Report it promptly</h3>
          {entry && entry[0] === kind ? (
            <>
              <p>{entry[2]}</p>
              <a
                href={"https://" + entry[1]}
                target="_blank"
                rel="noopener noreferrer"
              >
                Insurer resource {entry[1].endsWith("pdf") ? "(PDF)" : ""} ↗
              </a>
            </>
          ) : (
            <p>
              Use the claim number on your policy for reporting instructions and
              deadlines.{" "}
              {insurer &&
                "We don’t have a verified online guide for this combination."}
            </p>
          )}
          <h3>Documents you may need</h3>
          <p>{documents[kind]}</p>
          <small>
            Confirm the list with your insurer. Submit documents only through
            its authorised channels.
          </small>
        </div>
      </section>
      <div>
        <h2>
          <MessageCircle />
          Ask Rishab for help
        </h2>
        <Enquiry url={url} initial={kind} purpose="claim" setKind={choose} />
      </div>
    </div>
  );
}

export function GuideFromUrl({ url }: { url: string }) {
  const value = useSearchParams().get("type");
  const initial = types.find((t) => t === value);
  return <Guide key={initial} initial={initial} url={url} />;
}
