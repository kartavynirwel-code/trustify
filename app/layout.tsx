import Reveal from "@/components/Reveal";
import Phone from "@/components/Phone";
import "@fontsource-variable/manrope/index.css";
import "@fontsource-variable/dm-sans/index.css";
import "./globals.css";
import "./cinema.css";
import "./night.css";
import "./experience.css";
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
          <div className="wrap flex flex-wrap gap-5 justify-between">
            <span>© {new Date().getFullYear()} Trustify · Rohit Sareen</span>
            <Phone />
            <Link href="/contact">Contact us →</Link>
          </div>
        </footer>
      </body>
    </html>
  );
}
