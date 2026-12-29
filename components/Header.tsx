"use client";
import QuickSearch from "./QuickSearch";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { Menu, X, Phone, ChevronDown } from "lucide-react";
import { useState } from "react";
import { types } from "@/lib/catalog";

const pages = [
  ["Home", "/"],
  ["Insurance", "/services"],
  ["Renewals", "/renew"],
  ["Claims", "/claims"],
  ["Partners", "/partners"],
  ["About", "/about"],
];
export default function Header() {
  const path = usePathname();
  const [open, set] = useState(false),
    [sub, toggle] = useState(false);
  function close() {
    set(false);
    toggle(false);
  }
  return (
    <header
      onKeyDown={(e) => {
        if (e.key === "Escape") close();
      }}
      onBlur={(e) => {
        if (!e.currentTarget.contains(e.relatedTarget)) close();
      }}
    >
      <div className="wrap top">
        <Link href="/" className="brand" onClick={close}>
          Trustify<span>.</span>
        </Link>
        <nav aria-label="Main" className={open ? "open" : ""}>
          {pages.map(([title, url]) =>
            url === "/services" ? (
              <div className="submenu" key={url}>
                <button aria-expanded={sub} onClick={() => toggle(!sub)}>
                  {title}
                  <ChevronDown size={15} />
                </button>
                {sub && (
                  <div className="flyout">
                    {types.map((t) => (
                      <Link
                        key={t}
                        href={url + "/" + t.toLowerCase()}
                        onClick={close}
                      >
                        {t} insurance
                      </Link>
                    ))}
                    <Link href="/tools" onClick={close}>
                      Health tools
                    </Link>
                    <Link href={url} onClick={close}>
                      All insurance types
                    </Link>
                  </div>
                )}
              </div>
            ) : (
              <Link
                key={url}
                href={url}
                aria-current={path === url ? "page" : undefined}
                onClick={close}
              >
                {title}
              </Link>
            ),
          )}
        </nav>
        <div className="header-tools">
          <QuickSearch closeMenu={close} />
          <Link href="/contact" className="btn" onClick={close}>
            <Phone size={16} /> Talk to Rishab
          </Link>
          <button
            aria-label="Toggle navigation"
            className="hamburger"
            aria-expanded={open}
            onClick={() => {
              set(!open);
              toggle(false);
            }}
          >
            {open ? <X /> : <Menu />}
          </button>
        </div>
      </div>
    </header>
  );
}
