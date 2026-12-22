import Reveal from "@/components/Reveal";
import Phone from "@/components/Phone";
import "@fontsource-variable/manrope/index.css";
import "@fontsource-variable/dm-sans/index.css";
import "./globals.css";
import "./cinema.css";
import "./night.css";
import "./experience.css";
import "./glass.css";
import Header from "@/components/Header";
import Link from "next/link";
export const metadata = {
  title: "Trustify | All Insurances, One Trusted Name",
  description:
    "Explore motor, health, home, travel and business insurance with Rohit Sareen at Trustify.",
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
        <footer>
          <div className="wrap foot">
            <div>
              <img src="/logo.png" width="86" height="86" alt="Trustify" />
              <span>Indore, Madhya Pradesh</span>
            </div>
            <div>
              <strong>Insurance</strong>
              <Link href="/services">All covers</Link>
              <Link href="/finder">Cover finder</Link>
              <Link href="/partners">Partners</Link>
            </div>
            <div>
              <strong>Policy help</strong>
              <Link href="/renew">Renewals</Link>
              <Link href="/claims">Claims</Link>
              <Link href="/quote">Get a quote</Link>
            </div>
            <div>
              <strong>Trustify</strong>
              <Link href="/about">Our story</Link>
              <Link href="/contact">Talk to Rohit</Link>
              <Phone />
            </div>
          </div>
          <div className="wrap copyright">
            © {new Date().getFullYear()} Trustify · Rohit Sareen
          </div>
        </footer>
      </body>
    </html>
  );
}
