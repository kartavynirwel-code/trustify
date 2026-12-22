"use client";

import { useEffect } from "react";
import { usePathname } from "next/navigation";
import { prefersLightweightRendering } from "./heroDevice";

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

type Piece = {
  node: HTMLElement;
  side: number;
  order: number;
  state: "ready" | "playing" | "shown";
  animation?: Animation;
};

function finish(piece: Piece, state: "ready" | "shown") {
  piece.animation?.cancel();
  piece.animation = undefined;
  piece.node.classList.toggle("reveal-ready", state === "ready");
  piece.state = state;
}

function play(piece: Piece, mobile: boolean, reduced: boolean) {
  const { node, side, order } = piece;
  // Fade in early so the short slide stays visible as the row settles.
  const x = side * (reduced ? 10 : 52);
  const y = side || reduced ? 0 : mobile ? 32 : 12;
  const from = `translate3d(${x}px,${y}px,0)`;
  const frames: Keyframe[] =
    mobile && reduced
      ? [{ opacity: 0.35 }, { opacity: 1 }]
      : [
          { opacity: mobile ? 0 : 0.35, transform: from },
          ...(!mobile ? [{ opacity: 1, offset: 0.3 }] : []),
          { opacity: 1, transform: "translate3d(0,0,0)" },
        ];
  piece.state = "playing";
  node.classList.remove("reveal-ready");
  piece.animation = node.animate(frames, {
    duration: mobile ? (reduced ? 240 : 410) : reduced ? 480 : 950,
    delay: reduced ? 0 : order * (mobile ? 28 : 65),
    fill: "backwards",
    easing: mobile
      ? "cubic-bezier(.22,.66,.28,1)"
      : "cubic-bezier(.25,.35,.28,1)",
  });
}

export default function Reveal() {
  const route = usePathname();
  useEffect(() => {
    const main = document.querySelector("main");
    if (
      !main ||
      route.startsWith("/admin") ||
      route.startsWith("/pay/") ||
      typeof Element.prototype.animate !== "function"
    )
      return;
    const reduce = matchMedia("(prefers-reduced-motion: reduce)");
    const mobile = prefersLightweightRendering();
    const sky = main.querySelector<HTMLElement>(".sky");
    const visibility = new IntersectionObserver(
      ([entry]) => {
        sky?.classList.toggle("sky-asleep", !entry.isIntersecting);
      },
      { rootMargin: "80px 0px" },
    );
    if (sky) visibility.observe(sky);

    const threshold = mobile ? 0.25 : 0.42;
    const pieces = new Map<HTMLElement, Piece>();
    // No scroll handlers. Let the browser notify us only at row boundaries.
    const observer = new IntersectionObserver(
      (entries) => {
        for (const entry of entries) {
          const node = entry.target as HTMLElement;
          const piece = pieces.get(node);
          if (!piece || piece.state === "playing") continue;
          if (node.matches(":focus-within")) finish(piece, "shown");
          else if (!entry.isIntersecting) {
            if (piece.state !== "ready") finish(piece, "ready");
          } else if (
            piece.state === "ready" &&
            entry.intersectionRatio >= threshold
          ) {
            // A fast fling can cross a whole screen at once. Only animate
            // newly arriving phone rows, never queue a full page of effects.
            if (mobile && entry.boundingClientRect.top < innerHeight * 0.45)
              finish(piece, "shown");
            else {
              observer.unobserve(node);
              play(piece, mobile, reduce.matches);
              const active = piece.animation!;
              active.onfinish = () => {
                if (piece.animation !== active) return;
                finish(piece, "shown");
                observer.observe(node);
              };
            }
          }
        }
      },
      { threshold: [0, threshold] },
    );
    function measure() {
      const seen = new Set<HTMLElement>();
      main!.querySelectorAll<HTMLElement>(groups).forEach((group) => {
        const box = group.getBoundingClientRect();
        let row = -1,
          column = 0;
        Array.from(group.children).forEach((child, index) => {
          const node = child as HTMLElement;
          seen.add(node);
          if (node.offsetTop !== row) {
            row = node.offsetTop;
            column = 0;
          }
          const old = pieces.get(node);
          const rect = node.getBoundingClientRect();
          const dx = rect.left + rect.width / 2 - box.left - box.width / 2;
          const side =
            rect.width > box.width * 0.76
              ? index % 2
                ? 1
                : -1
              : Math.abs(dx) < 25
                ? 0
                : Math.sign(dx);
          const order = column++;
          if (old) {
            if (old.state !== "playing") Object.assign(old, { side, order });
            return;
          }
          const piece: Piece = { node, side, order, state: "shown" };
          pieces.set(node, piece);
          if (rect.top >= innerHeight * 0.8 || rect.bottom < 0)
            finish(piece, "ready");
          observer.observe(node);
        });
      });
      for (const [node, piece] of pieces)
        if (!seen.has(node)) {
          observer.unobserve(node);
          finish(piece, "shown");
          pieces.delete(node);
        }
    }
    function focus(event: FocusEvent) {
      if (!(event.target instanceof Element)) return;
      const node = event.target.closest<HTMLElement>(".reveal-ready");
      if (node && pieces.has(node)) finish(pieces.get(node)!, "shown");
    }
    const changes = new MutationObserver(measure);
    let width = innerWidth;
    function onResize() {
      // Mobile browser controls can resize the viewport on every scroll.
      if (width === innerWidth) return;
      width = innerWidth;
      measure();
    }
    function stop() {
      observer.disconnect();
      changes.disconnect();
      removeEventListener("resize", onResize);
      main!.removeEventListener("focusin", focus);
      pieces.forEach((p) => finish(p, "shown"));
      pieces.clear();
    }
    function start() {
      stop();

      measure();
      main!
        .querySelectorAll(".directory")
        .forEach((list) => changes.observe(list, { childList: true }));
      addEventListener("resize", onResize);
      main!.addEventListener("focusin", focus);
    }
    start();
    reduce.addEventListener("change", start);
    return () => {
      stop();
      visibility.disconnect();
      sky?.classList.remove("sky-asleep");
      reduce.removeEventListener("change", start);
    };
  }, [route]);
  return null;
}
