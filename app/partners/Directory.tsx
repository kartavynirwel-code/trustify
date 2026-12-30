"use client";
import { useSearchParams } from "next/navigation";
import { useState } from "react";
import { Search, X } from "lucide-react";
import { partners } from "@/lib/catalog";
import { logos } from "@/lib/partnerLogos";
const compact = (text: string) => text.toLowerCase().replace(/[^a-z0-9]/g, "");
const insurers = partners.map((text, i) => {
  const [name, old] = text.replace(/\)$/, "").split(" (formerly ");
  return { name, old, src: logos[i], key: compact(text) };
});
export default function Directory({
  embedded = false,
  initial = "",
}: {
  embedded?: boolean;
  initial?: string;
}) {
  const Heading = embedded ? "h3" : "h2";
  const [query, set] = useState(initial);
  const [expanded, showAll] = useState(false);
  const rows = insurers.filter((item) => item.key.includes(compact(query)));
  return (
    <>
      <div className="findbar">
        <div className="finder">
          <Search size={21} />
          <input
            aria-label="Search insurance partners"
            value={query}
            placeholder="Search insurer or former name"
            onChange={(e) => set(e.target.value)}
            maxLength={100}
          />
          {query && (
            <button onClick={() => set("")} aria-label="Clear search">
              <X size={21} />
            </button>
          )}
        </div>
        <span role="status">
          {query ? rows.length + " of " : ""}
          {insurers.length} partners
        </span>
      </div>
      <ul className="directory">
        {(embedded && !query && !expanded ? rows.slice(0, 6) : rows).map(
          ({ name, old, src }) => (
            <li className="glass" key={name}>
              <div className="mark">
                <img
                  alt=""
                  loading="lazy"
                  src={"/partners/" + src}
                  draggable={false}
                />
              </div>
              <div>
                <Heading>{name}</Heading>
                {old && <p>Formerly {old}</p>}
              </div>
            </li>
          ),
        )}
      </ul>
      {embedded && !query && (
        <button
          className="more"
          aria-expanded={expanded}
          onClick={() => showAll(!expanded)}
        >
          {expanded ? "Show fewer partners" : "Show all 19 partners"}
        </button>
      )}
      {!rows.length && (
        <div className="glass panel">
          <p>No matching insurer found. Try a shorter name.</p>
          <button className="btn alt" onClick={() => set("")}>
            Show all partners
          </button>
        </div>
      )}
    </>
  );
}

export function DirectoryFromUrl() {
  const value = useSearchParams().get("q");
  const initial = value?.slice(0, 100) ?? "";
  return <Directory key={initial} initial={initial} />;
}
