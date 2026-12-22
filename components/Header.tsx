"use client";
import QuickSearch from "./QuickSearch";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { Menu, X, MessageCircle } from "lucide-react";
import { useState } from "react";
const pages = [
  ["Home", "/"],
  ["Insurance", "/services"],
  ["Renewals", "/renew"],
  ["Claims", "/claims"],
  ["Partners", "/partners"],
  ["About", "/about"],
];
export default function Header() {
  const path = usePathname(),
    [open, set] = useState(false);
  return (
    <header>
      <div className="wrap flex items-center justify-between">
        <Link href="/" className="brand" onClick={() => set(false)}>
          <span>
            <img src="/logo.png" width="76" height="76" alt="Trustify" />
          </span>
        </Link>
        <nav className={open ? "open" : ""}>
          {pages.map(([title, href]) => (
            <Link
              key={href}
              href={href}
              onClick={() => set(false)}
              aria-current={path === href ? "page" : undefined}
            >
              {title}
            </Link>
          ))}
        </nav>
        <div className="header-tools">
          <QuickSearch closeMenu={() => set(false)} />
          <Link className="btn" href="/contact" onClick={() => set(false)}>
            <MessageCircle size={18} /> Talk to Rishab
          </Link>
        </div>
        <button
          className="md:hidden"
          aria-label="Toggle navigation"
          aria-expanded={open}
          onClick={() => set(!open)}
        >
          {open ? <X /> : <Menu />}
        </button>
      </div>
    </header>
  );
}
