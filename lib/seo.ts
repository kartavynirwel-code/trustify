import type { Metadata } from "next";
import { contact, types } from "./catalog";

// Keep canonical links on the active public origin until the domain cutover.
const configured = process.env.NEXT_PUBLIC_SITE_URL?.trim();
export const site = configured?.startsWith("https://")
  ? new URL(configured).origin : "https://trustify.org.in";

export const pages = {
  "/": ["Trustify | Insurance in Indore with Rishab Sareen", "Compare motor, health, home, travel and business insurance with Trustify in Indore. Get help from Rishab Sareen with quotes, renewals and claims across India."],
  "/about": ["About Trustify and Rishab Sareen | Indore", "Meet Rishab Sareen in Indore and learn how Trustify helps families and businesses compare insurance and manage renewals."],
  "/services": ["Insurance Plans in Indore | Trustify", "Explore motor, health, home, travel and business cover with Trustify. Choose a category to compare benefits and request a quote."],
  "/partners": ["Insurance Partners | Trustify India", "Search Trustify’s 19 insurance partners by current or former name and find the insurer for your policy."],
  "/claims": ["Insurance Claims Assistance | Trustify", "Select your insurer and policy type for a claims checklist, reporting steps and support from Rishab Sareen."],
  "/renew": ["Insurance Renewals and Reminders | Trustify", "Set a policy expiry reminder and ask Trustify to review your renewal options before your insurance expires."],
  "/quote": ["Request an Insurance Quote | Trustify Indore", "Request a personalised insurance quote from Rishab Sareen at Trustify and review your enquiry before sending it on WhatsApp."],
  "/contact": ["Contact Trustify | Rishab Sareen, Indore", "Contact Rishab Sareen by phone or WhatsApp, or request a callback about insurance, renewals or claim documents."],
  "/finder": ["Insurance Cover Finder | Trustify", "Answer a few questions about what you want to protect and build a checklist to discuss with Trustify."],
  "/tools": ["Health Insurance Premium Estimator and Family Planner | Trustify", "Compare health insurance benefits, estimate example premiums and plan cover for your family with Trustify."],
};
const topics = {
  Motor: "car and two-wheeler insurance, own damage, third-party cover and IDV",
  Health: "health cover for individuals and families, hospital networks and waiting periods",
  Home: "building and contents cover for homeowners and tenants",
  Travel: "domestic and international travel cover, medical emergencies and baggage benefits",
  Business: "commercial property and liability cover for your business",
};
export function metadataFor(path: keyof typeof pages): Metadata {
  return describe(path, ...pages[path] as [string,string]);
}
export function productMetadata(slug: string): Metadata {
  const name = types.find(t=> t.toLowerCase() === slug);
  if (!name) return {robots:{index:false}};
  return describe("/services/"+slug, name+" Insurance in Indore | Trustify",
    "Compare "+topics[name]+" with Rishab Sareen at Trustify. Request a quote or get renewal support.");
}
function describe(path:string, title:string, description:string): Metadata {
  const url = site + path;
  return {
    title, description, alternates:{canonical:url},
    openGraph:{type:"website",siteName:"Trustify",locale:"en_IN",title,description,url,images:[site+"/family.webp"]},
  };
}
export function brandSchema() {
  const phone = contact().split("/").pop();
  return JSON.stringify({
    "@context":"https://schema.org",
    "@graph":[
      {"@type":"WebSite",name:"Trustify",alternateName:"Trustify Insurance",url:site+"/",publisher:{"@id":site+"/#organization"}},
      {"@type":"Organization","@id":site+"/#organization",name:"Trustify",url:site+"/",logo:site+"/logo.png",
        telephone:phone ? "+"+phone : undefined,
        address:{"@type":"PostalAddress",addressLocality:"Indore",addressRegion:"Madhya Pradesh",addressCountry:"IN"},
        areaServed:"India",slogan:"All Insurances, One Trusted Name"}
    ]
  }).replace(/</g,"\\u003c");
}
