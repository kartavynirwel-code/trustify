"use client";
import { useEffect, useState, useRef } from "react";
import dynamic from "next/dynamic";
import { motion } from "framer-motion";
import {
  CarFront,
  HeartPulse,
  House,
  Motorbike,
  RotateCcw,
  ChevronLeft,
  ChevronRight,
  MoveHorizontal,
} from "lucide-react";
const Scene = dynamic(() => import("./Scene"), { ssr: false });
export default function Hero() {
  const [active, set] = useState(false),
    [ready, show] = useState(false);
  const turn = useRef({ yaw: 0, pitch: 0, drag: false });
  const start = useRef({ x: 0, y: 0, yaw: 0, pitch: 0 });
  const holder = useRef<HTMLDivElement>(null);
  function rotate(yaw: number, pitch = turn.current.pitch) {
    const current = turn.current;
    current.yaw = active ? yaw : Math.min(1.04, Math.max(-1.04, yaw));
    current.pitch = Math.max(-0.7, Math.min(0.7, pitch));
    const el = holder.current;
    if (el) {
      el.style.setProperty("--yaw", current.yaw + "rad");
      el.style.setProperty("--pitch", current.pitch + "rad");
      el.setAttribute(
        "aria-valuenow",
        String(Math.round((current.yaw * 180) / Math.PI) % 360),
      );
    }
  }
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
    <div className={active ? "art moving" : "art"}>
      <div className="orbit" />
      <div className="orbit second" />
      <div className="shadowbase" />
      <div
        className="shield"
        ref={holder}
        role="slider"
        tabIndex={0}
        aria-label="Rotate shield. Use arrow keys, or Home to reset."
        aria-valuemin={-360}
        aria-valuemax={360}
        aria-valuenow={0}
        onKeyDown={(e) => {
          if (
            ![
              "ArrowLeft",
              "ArrowRight",
              "ArrowUp",
              "ArrowDown",
              "Home",
              "End",
            ].includes(e.key)
          )
            return;
          e.preventDefault();
          const { yaw, pitch } = turn.current;
          if (e.key === "Home") rotate(0, 0);
          else if (e.key === "End") rotate(Math.PI * 2, 0);
          else if (e.key === "ArrowLeft" || e.key === "ArrowRight")
            rotate(yaw + (e.key === "ArrowRight" ? 0.45 : -0.45));
          else rotate(yaw, pitch + (e.key === "ArrowDown" ? 0.2 : -0.2));
        }}
        onPointerDown={(e) => {
          if (!e.isPrimary || e.button !== 0) return;
          e.currentTarget.setPointerCapture(e.pointerId);
          turn.current.drag = true;
          start.current = { x: e.clientX, y: e.clientY, ...turn.current };
        }}
        onPointerMove={(e) => {
          if (
            !e.currentTarget.hasPointerCapture(e.pointerId) ||
            !turn.current.drag
          )
            return;
          const s = start.current;
          const unit = (Math.PI * 1.6) / e.currentTarget.clientWidth;
          rotate(
            s.yaw + (e.clientX - s.x) * unit,
            s.pitch + (e.clientY - s.y) * unit * 0.48,
          );
        }}
        onLostPointerCapture={() => {
          turn.current.drag = false;
        }}
        onDoubleClick={() => rotate(0, 0)}
      >
        {(!active || !ready) && (
          <img draggable={false} src="/shield.webp" alt="" />
        )}
        {active && <Scene done={show} turn={turn} />}
      </div>
      <div className="turnbar">
        <button
          onClick={() => rotate(turn.current.yaw - 0.65)}
          aria-label="Rotate shield left"
        >
          <ChevronLeft size={18} />
        </button>
        <span>
          <MoveHorizontal size={16} />
          Drag to rotate
        </span>
        <button
          onClick={() => rotate(turn.current.yaw + 0.65)}
          aria-label="Rotate shield right"
        >
          <ChevronRight size={18} />
        </button>
        <button onClick={() => rotate(0, 0)} aria-label="Reset shield">
          <RotateCcw size={15} />
        </button>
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
