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

function play(piece: Piece, mobile: boolean) {
  const { node, side, order } = piece;
  const x =
    side *
    (mobile
      ? Math.min(innerWidth * 0.24, 112)
      : Math.min(innerWidth * 0.46, 680));
  const y = mobile ? (side ? 0 : 28) : side ? 32 : 105;
  const pose = (fraction: number) =>
    mobile
      ? `translate3d(${x * fraction}px,${y * fraction}px,0)`
      : `perspective(950px) translate3d(${x * fraction}px,${y * fraction}px,0) rotateY(${-side * 25 * fraction}deg) scale(${1 - 0.12 * fraction})`;
  piece.state = "playing";
  node.classList.remove("reveal-ready");
  const animation = node.animate(
    [
      { opacity: 0, transform: pose(1), offset: 0 },
      { opacity: 0.85, transform: pose(0.55), offset: 0.32 },
      { opacity: 1, transform: pose(0.085), offset: 0.68 },
      { opacity: 1, transform: pose(0), offset: 1 },
    ],
    {
      duration: mobile ? 520 : 1080,
      delay: order * (mobile ? 40 : 115),
      fill: "backwards",
      easing: "cubic-bezier(.32,0,.28,1)",
    },
  );
  piece.animation = animation;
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
    const preview =
      new URLSearchParams(location.search).get("motion") === "full";
    const mobile = prefersLightweightRendering();
    const sky = main.querySelector<HTMLElement>(".sky");
    const visibility = new IntersectionObserver(
      ([entry]) => {
        sky?.classList.toggle("sky-asleep", !entry.isIntersecting);
      },
      { rootMargin: "80px 0px" },
    );
    if (mobile && sky) visibility.observe(sky);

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
            entry.intersectionRatio >= 0.25
          ) {
            // A fast fling can cross a whole screen at once. Only animate
            // newly arriving phone rows, never queue a full page of effects.
            if (mobile && entry.boundingClientRect.top < innerHeight * 0.45)
              finish(piece, "shown");
            else {
              observer.unobserve(node);
              play(piece, mobile);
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
      { threshold: [0, 0.25] },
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
    function stop() {
      observer.disconnect();
      changes.disconnect();
      removeEventListener("resize", measure);
      main!.removeEventListener("focusin", focus);
      pieces.forEach((p) => finish(p, "shown"));
      pieces.clear();
    }
    function start() {
      stop();
      if (reduce.matches && !preview) return;
      measure();
      changes.observe(main!, { childList: true, subtree: true });
      addEventListener("resize", measure);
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
