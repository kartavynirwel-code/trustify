import Callback from "@/components/Callback";
import "./globals.css";
import "./leads.css";
import "./tools.css";
import "./theme.css";
import Reveal from "@/components/Reveal";
import Phone from "@/components/Phone";
import "@fontsource-variable/manrope/index.css";
import "@fontsource-variable/dm-sans/index.css";

import Header from "@/components/Header";
import Link from "next/link";
export const metadata = {
  icons: { icon: "/logo.png" },
  title: "Trustify | All Insurances, One Trusted Name",
  description:
    "Explore motor, health, home, travel and business insurance with Rishab Sareen at Trustify.",
};
export default function Layout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en-IN">
      <body>
        <Header />
        <main>
          {children}
          <Reveal />
        </main>
        <Callback />
        <footer>
          <div className="wrap foot">
            <div>
              <img
                className="rounded-xl"
                src="/logo.png"
                loading="lazy"
                width="86"
                height="86"
                alt="Trustify"
              />
              <span>Indore, Madhya Pradesh</span>
            </div>
            <div>
              <strong>Insurance</strong>
              <Link prefetch={false} href="/services">
                All covers
              </Link>
              <Link prefetch={false} href="/finder">
                Cover finder
              </Link>
              <Link prefetch={false} href="/partners">
                Partners
              </Link>
            </div>
            <div>
              <strong>Policy help</strong>
              <Link prefetch={false} href="/renew">
                Renewals
              </Link>
              <Link prefetch={false} href="/claims">
                Claims
              </Link>
              <Link prefetch={false} href="/quote">
                Get a quote
              </Link>
            </div>
            <div>
              <strong>Trustify</strong>
              <Link prefetch={false} href="/about">
                About us
              </Link>
              <Link prefetch={false} href="/contact">
                Talk to Rishab
              </Link>
              <Phone />
            </div>
          </div>
          <div className="wrap copyright">
            © {new Date().getFullYear()} Trustify · Rishab Sareen
          </div>
        </footer>
      </body>
    </html>
  );
}
