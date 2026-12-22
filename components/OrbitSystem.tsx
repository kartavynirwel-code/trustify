"use client";
import { CarFront, HeartPulse, House, Motorbike } from "lucide-react";
import { useEffect, useRef } from "react";
import { prefersLightweightRendering } from "./heroDevice";
import { motion } from "framer-motion";

// One 3D plane carries the moving rail, its light streaks and four billboards.
// The billboards undo the spin and both camera angles, retaining their depth.
export default function OrbitSystem({ reduced }: { reduced: boolean }) {
  const system = useRef<HTMLDivElement>(null);
  useEffect(() => {
    // Keep the compositor animation running uninterrupted on phones.
    if (prefersLightweightRendering()) return;
    const node = system.current!;
    const wheels = node.querySelectorAll<HTMLElement>(".wheel");
    const icons = node.querySelectorAll<HTMLElement>(".billboard");
    // All six transforms share one clock, independent of pointer and GPU events.
    const preference = window.matchMedia("(prefers-reduced-motion: reduce)");
    let angle = 0;
    const initial = wheels[0]
      .getAnimations?.()[0]
      ?.effect?.getComputedTiming().progress;
    if (initial != null) angle = initial * 360;
    let last = performance.now();
    let frame = 0;
    function tick(now: number) {
      const period = preference.matches ? 14000 : 9000;
      angle = (angle + (Math.max(0, now - last) * 360) / period) % 360;
      last = now;
      const spin = "rotateZ(" + angle + "deg)";
      const upright =
        "rotateZ(" +
        -angle +
        "deg) rotateX(calc(-1 * var(--pitch))) rotateZ(calc(-1 * var(--bank)))";
      wheels.forEach((el) => (el.style.transform = spin));
      icons.forEach((el) => (el.style.transform = upright));
      frame = requestAnimationFrame(tick);
    }
    node.dataset.clock = "frame";
    tick(last);
    return () => {
      cancelAnimationFrame(frame);
      delete node.dataset.clock;
      wheels.forEach((el) => el.style.removeProperty("transform"));
      icons.forEach((el) => el.style.removeProperty("transform"));
    };
  }, []);
  return (
    <div className="solar" aria-hidden="true" ref={system}>
      <div className="inclination">
        <div className="orbit-plane">
          <div className="rim bevel" />
          <div className="rim surface" />
          <div className="rim thread" />
          <div className="wheel">
            <div className="streaks" />
          </div>
          <div className="dust">
            {Array.from({ length: 40 }, (_, i) => (
              <span
                key={i}
                style={{
                  transform: "rotate(" + i * 9 + "deg) translateY(-50%)",
                }}
              />
            ))}
          </div>
        </div>
      </div>
      <div className="inclination">
        <div className="orbit-plane">
          <div className="wheel">
            {[CarFront, HeartPulse, Motorbike, House].map((Icon, i) => (
              <div className="billboard" key={i}>
                <div className="sat">
                  <Icon size="52%" />
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>
      <motion.div
        className="underlight"
        initial={false}
        animate={{ opacity: reduced ? 0.65 : [0.46, 0.88, 0.46] }}
        transition={
          reduced
            ? { duration: 0 }
            : { duration: 4, repeat: Infinity, ease: "easeInOut" }
        }
      />
    </div>
  );
}
