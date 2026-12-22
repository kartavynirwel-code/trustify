"use client";

import { useEffect } from "react";
import { usePathname } from "next/navigation";

// Only prepare below-the-fold content. Server HTML stays readable without JavaScript.
export default function Reveal() {
  const route = usePathname();
  useEffect(() => {
    const main = document.querySelector("main");
    if (
      !main ||
      !("IntersectionObserver" in window) ||
      matchMedia("(prefers-reduced-motion: reduce)").matches ||
      route.startsWith("/admin") ||
      route.startsWith("/pay/")
    )
      return;
    const observer = new IntersectionObserver(
      (entries) => {
        for (const entry of entries) {
          if (!entry.isIntersecting) continue;
          const element = entry.target as HTMLElement;
          observer.unobserve(element);
          element.classList.remove("waiting");
          element.classList.add("arriving");
        }
      },
      { rootMargin: "0px 0px -3% 0px" },
    );
    const groups = main.querySelectorAll(
      ".cover-grid,.support,.directory,.founder,.guide",
    );
    const nodes: HTMLElement[] = [];
    groups.forEach((group) => {
      const items = Array.from(group.children) as HTMLElement[];
      if (!items.length) return;
      const width = group.getBoundingClientRect().width;
      const columns = Math.max(
        1,
        Math.round(width / items[0].getBoundingClientRect().width),
      );
      items.forEach((item, index) => {
        const rect = item.getBoundingClientRect();
        if (rect.top < window.innerHeight * 0.95) return;
        const col = index % columns;
        const direction =
          columns === 1
            ? index % 2
              ? 1
              : -1
            : Math.sign(col - (columns - 1) / 2);
        item.style.setProperty("--from", String(direction));
        item.style.setProperty(
          "--delay",
          Math.min(col, columns - col - 1) * 70 + "ms",
        );
        item.classList.add("waiting");
        observer.observe(item);
        nodes.push(item);
      });
    });
    const done = (event: AnimationEvent) => {
      if (
        event.animationName === "enter-frame" &&
        event.target instanceof HTMLElement
      )
        event.target.classList.remove("arriving");
    };
    main.addEventListener("animationend", done);
    return () => {
      observer.disconnect();
      main.removeEventListener("animationend", done);
      nodes.forEach((item) => item.classList.remove("arriving", "waiting"));
    };
  }, [route]);
  return null;
}
