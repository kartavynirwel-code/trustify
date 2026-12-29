"use client";
import { useEffect, useRef, useState } from "react";
import Link from "next/link";
import { Search, ArrowUpRight, X } from "lucide-react";
import { partners, types } from "@/lib/catalog";

const options = [
  ["Compare health policies", "/tools", "benefits plans room rent"],
  ["Premium estimator", "/tools?tab=premium", "calculator price cost"],
  ["Family insurance finder", "/tools?tab=family", "parents age children"],
  ["Find my cover", "/finder", "checklist compare"],
  ["Renew a policy", "/renew", "calendar reminder expiry"],
  ["Claim support", "/claims", "help"],
  ["Talk to Rishab", "/contact", "whatsapp phone contact"],
  ["Insurance partners", "/partners", "companies"],
  ...types.map((t, i) => [
    t + " insurance",
    "/services/" + t.toLowerCase(),
    [
      "car bike vehicle motorbike two wheeler",
      "hospital family parents",
      "house property belongings",
      "trip flight overseas",
      "company shop liability",
    ][i],
  ]),
  ...partners.map((name) => [
    name,
    "/partners?q=" + encodeURIComponent(name),
    "insurer",
  ]),
];
const clean = (value: string) => value.toLowerCase().replace(/[^a-z0-9]/g, "");
export default function QuickSearch({ closeMenu }: { closeMenu: () => void }) {
  const dialog = useRef<HTMLDialogElement>(null);
  const [term, setTerm] = useState("");
  function open() {
    setTerm("");
    closeMenu();
    dialog.current?.showModal();
    dialog.current?.querySelector("input")?.focus();
  }
  useEffect(() => {
    function shortcut(event: KeyboardEvent) {
      if ((event.metaKey || event.ctrlKey) && event.key.toLowerCase() === "k") {
        event.preventDefault();
        if (!dialog.current?.open) open();
      }
    }
    window.addEventListener("keydown", shortcut);
    return () => window.removeEventListener("keydown", shortcut);
  });
  const results = term.trim()
    ? options.filter(([name, , tags]) =>
        clean(name + tags).includes(clean(term)),
      )
    : options.slice(0, 5);
  return (
    <>
      <button
        className="lookup"
        aria-label="Search Trustify"
        aria-haspopup="dialog"
        onClick={open}
      >
        <Search size={19} />
        <kbd>Ctrl K</kbd>
      </button>
      <dialog
        className="palette"
        ref={dialog}
        aria-label="Search Trustify"
        onClick={(e) => {
          if (e.target === e.currentTarget) dialog.current?.close();
        }}
        onKeyDown={(e) => {
          const nodes = Array.from(
            dialog.current!.querySelectorAll<HTMLElement>("input,a"),
          );
          const at = nodes.indexOf(document.activeElement as HTMLElement);
          if (e.key === "Enter" && at === 0) {
            e.preventDefault();
            nodes[1]?.click();
          }
          if (e.key === "ArrowDown" || e.key === "ArrowUp") {
            e.preventDefault();
            nodes[
              (at + (e.key === "ArrowDown" ? 1 : -1) + nodes.length) %
                nodes.length
            ].focus();
          }
        }}
      >
        <div>
          <div className="lookup-bar">
            <Search size={21} />
            <input
              type="search"
              placeholder="Search covers, insurers, claims…"
              aria-label="Search covers and insurers"
              value={term}
              onChange={(e) => setTerm(e.target.value)}
              maxLength={90}
            />
            <button
              aria-label="Close search"
              onClick={() => dialog.current?.close()}
            >
              <X size={20} />
            </button>
          </div>
          <div className="matches">
            <small role="status">
              {!term.trim() ? "Quick links" : results.length + " results"}
            </small>
            {results.map(([name, url]) => (
              <Link
                prefetch={false}
                key={url}
                href={url}
                onClick={() => dialog.current?.close()}
              >
                {name}
                <ArrowUpRight size={17} />
              </Link>
            ))}
            {!results.length && (
              <p>Try “car”, “renewal” or an insurer’s name.</p>
            )}
          </div>
        </div>
      </dialog>
    </>
  );
}
