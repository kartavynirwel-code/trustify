"use client";

import { useEffect } from "react";
import { usePathname } from "next/navigation";

const groups = [
  ".cover-grid",
  ".support",
  ".directory",
  ".founder",
  ".guide",
  "#insurance > .collection-heading",
  ".home-network > div:first-child",
  ".findbar",
].join(",");

// Measure in layout coordinates, so the animated positions never feed back into
// scroll progress. A paused scroll lets the visible row finish its entrance.
export default function Reveal() {
  const route = usePathname();
  useEffect(() => {
    const main = document.querySelector("main");
    if (!main || route.startsWith("/admin") || route.startsWith("/pay/"))
      return;
    const reduce = matchMedia("(prefers-reduced-motion: reduce)");
    let items: {
      node: HTMLElement;
      top: number;
      delay: number;
      value: number;
      side: number;
    }[] = [];
    let frame = 0,
      timer = 0,
      last = 0,
      idle = true;
    function wake() {
      if (!frame && !reduce.matches) frame = requestAnimationFrame(draw);
    }
    function draw(time: number) {
      frame = 0;
      const dt = Math.min(50, time - last);
      last = time;
      const bottom = scrollY + innerHeight;
      let moving = false;
      for (const item of items) {
        const { node, top, delay, side } = item;
        const distance = bottom - top;
        // Ease the last few pixels into place, even after a fast wheel flick.
        const target =
          distance <= 0
            ? 0
            : idle || top < scrollY + innerHeight * 0.52
              ? 1
              : Math.min(
                  1,
                  Math.max(
                    0,
                    (distance - delay) / Math.min(280, innerHeight * 0.32),
                  ),
                );
        // Never rewind a settled card when scrolling resumes after a pause.
        if (target === item.value || (distance > 0 && target < item.value)) continue;
        if (distance <= 0 || top < scrollY - node.offsetHeight)
          item.value = target;
        else item.value += (target - item.value) * (1 - Math.exp(-dt / 115));
        if (Math.abs(target - item.value) < 0.002) item.value = target;
        else moving = true;
        const t = item.value;
        const remaining = Math.pow(1 - t, 1.45);
        node.style.setProperty("--shift", (side * remaining).toFixed(4));
        node.style.setProperty("--lift", remaining.toFixed(4));
        node.style.setProperty("--appear", Math.min(1, t * 1.65).toFixed(3));
      }
      if (moving) wake();
    }
    function layout() {
      const previous = new Map(items.map((i) => [i.node, i]));
      items = [];
      main!.querySelectorAll(groups).forEach((group) => {
        const children = Array.from(group.children) as HTMLElement[];
        const middle =
          group.getBoundingClientRect().left + group.clientWidth / 2;
        children.forEach((node, index) => {
          let top = 0,
            left = 0;
          for (
            let el: HTMLElement | null = node;
            el;
            el = el.offsetParent as HTMLElement | null
          ) {
            top += el.offsetTop;
            left += el.offsetLeft;
          }
          const dx = left + node.offsetWidth / 2 - middle;
          const single = node.offsetWidth > group.clientWidth * 0.76;
          const side = single
            ? index % 2
              ? 1
              : -1
            : Math.abs(dx) < 24
              ? 0
              : Math.sign(dx);
          const value =
            previous.get(node)?.value ??
            (top < scrollY + innerHeight * 0.75 ? 1 : 0);
          items.push({
            node,
            top,
            side,
            delay: side === 0 ? 52 : side > 0 ? 22 : 0,
            value,
          });
        });
      });
      for (const item of items) {
        if (!previous.has(item.node)) {
          item.node.classList.add("scroll-piece");
          if (!item.value) {
            item.node.style.setProperty("--appear", "0");
            item.node.style.setProperty("--shift", String(item.side));
            item.node.style.setProperty("--lift", "1");
          }
        }
      }
      wake();
    }
    function scroll() {
      idle = false;
      clearTimeout(timer);
      timer = window.setTimeout(() => {
        idle = true;
        wake();
      }, 150);
      wake();
    }
    const resize = new ResizeObserver(layout);
    const mutations = new MutationObserver(layout);
    function reset() {
      resize.disconnect();
      mutations.disconnect();
      window.removeEventListener("scroll", scroll);
      window.removeEventListener("resize", layout);
      clearTimeout(timer);
      cancelAnimationFrame(frame);
      frame = 0;
      for (const { node } of items) {
        node.classList.remove("scroll-piece");
        for (const key of ["--shift", "--appear", "--lift"])
          node.style.removeProperty(key);
      }
      items = [];
    }
    function init() {
      reset();
      if (reduce.matches) return;
      layout();
      resize.observe(main!);
      main!
        .querySelectorAll(".directory")
        .forEach((node) => mutations.observe(node, { childList: true }));
      window.addEventListener("scroll", scroll, { passive: true });
      window.addEventListener("resize", layout);
    }
    init();
    reduce.addEventListener("change", init);
    return () => {
      reset();
      reduce.removeEventListener("change", init);
    };
  }, [route]);
  return null;
}
