"use client";

import { ArrowUpRight } from "lucide-react";
import { types } from "@/lib/catalog";
import Link from "next/link";
import type { PointerEvent } from "react";

const descriptions = [
  "Cars & two-wheelers",
  "Individuals & families",
  "Buildings & belongings",
  "Domestic & overseas",
  "Property & liability",
];

// React Bits SpotlightCard adapted to a single anchor, with no global event loop.
// See licenses/React-Bits.md. The two gradients share the same local coordinates.
function illuminate(event: PointerEvent<HTMLAnchorElement>) {
  if (
    event.pointerType !== "mouse" ||
    matchMedia("(prefers-reduced-motion: reduce)").matches
  )
    return;
  const card = event.currentTarget;
  const bounds = card.getBoundingClientRect();
  const x = event.clientX - bounds.left,
    y = event.clientY - bounds.top;
  card.style.setProperty("--x", x + "px");
  card.style.setProperty("--y", y + "px");
  card.style.setProperty("--tilt", (x / bounds.width - 0.5) * 10 + "deg");
  card.style.setProperty("--pitch", (0.5 - y / bounds.height) * 8 + "deg");
}
export default function Services() {
  return (
    <div className="cover-grid">
      {types.map((type, i) => {
        const slug = type.toLowerCase();
        return (
          <Link
            prefetch={false}
            key={type}
            href={"/services/" + slug}
            onPointerMove={illuminate}
            className="cover-tile"
          >
            <div className="cover-copy">
              <h3>{type}</h3>
              <p>{descriptions[i]}</p>
              <span>
                Explore <ArrowUpRight aria-hidden size={17} />
              </span>
            </div>
            <div className="product-stage" aria-hidden>
              <img
                src={"/cover/" + slug + ".webp"}
                loading="lazy"
                alt=""
                draggable={false}
              />
            </div>
          </Link>
        );
      })}
    </div>
  );
}
