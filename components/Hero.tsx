"use client";
import { useEffect, useState } from "react";
import dynamic from "next/dynamic";
import { motion } from "framer-motion";
import { CarFront, HeartPulse, House, Motorbike } from "lucide-react";
const Scene = dynamic(() => import("./Scene"), { ssr: false });
export default function Hero() {
  const [active, set] = useState(false),
    [ready, show] = useState(false);
  useEffect(() => {
    const q = matchMedia("(prefers-reduced-motion: reduce)");
    const n = navigator as Navigator & {
      deviceMemory?: number;
      connection?: { saveData?: boolean };
    };
    const check = () => {
      set(
        !q.matches &&
          (n.deviceMemory ?? 8) >= 4 &&
          n.hardwareConcurrency >= 4 &&
          !n.connection?.saveData &&
          !!document
            .createElement("canvas")
            .getContext("webgl2", { failIfMajorPerformanceCaveat: true }),
      );
      show(false);
    };
    check();
    q.addEventListener("change", check);
    return () => q.removeEventListener("change", check);
  }, []);
  return (
    <div className={active ? "art moving" : "art"} aria-hidden>
      <div className="orbit" />
      <div className="orbit second" />
      <div className="shadowbase" />
      <div className="shield">
        {(!active || !ready) && <img src="/shield.webp" alt="" />}
        {active && <Scene done={show} />}
      </div>
      {[CarFront, HeartPulse, House, Motorbike].map((Icon, i) => (
        <motion.div
          key={i}
          className={"sat s" + i}
          animate={active ? { scale: [1, 1.045, 1] } : { x: 0, y: 0 }}
          transition={{
            duration: 11 + i,
            repeat: Infinity,
            ease: "easeInOut",
            delay: i * 0.55,
          }}
        >
          <Icon size="54%" strokeWidth={2.1} />
        </motion.div>
      ))}
      {["15%,48%", "60%,7%", "77%,85%", "37%,89%", "92%,42%"].map((s) => (
        <i key={s} style={{ left: s.split(",")[0], top: s.split(",")[1] }} />
      ))}
    </div>
  );
}
