"use client";
import { useEffect, useState } from "react";
import dynamic from "next/dynamic";
import OrbitSystem from "./OrbitSystem";
const Scene = dynamic(() => import("./Scene"), { ssr: false });
export default function Hero() {
  const [active, setActive] = useState(false);
  const [ready, show] = useState(false);
  const [reduced, setReduced] = useState(false);
  useEffect(() => {
    const q = matchMedia("(prefers-reduced-motion: reduce)");
    const n = navigator as Navigator & {
      deviceMemory?: number;
      connection?: { saveData?: boolean };
    };
    const check = () => {
      setReduced(q.matches);
      const capable =
        !q.matches &&
        (n.deviceMemory ?? 8) >= 4 &&
        n.hardwareConcurrency >= 4 &&
        !n.connection?.saveData;
      const ctx = capable
        ? document
            .createElement("canvas")
            .getContext("webgl2", { failIfMajorPerformanceCaveat: true })
        : null;
      setActive(Boolean(ctx));
      ctx?.getExtension("WEBGL_lose_context")?.loseContext();
      show(false);
    };
    check();
    q.addEventListener("change", check);
    return () => q.removeEventListener("change", check);
  }, []);
  return (
    <div className="art">
      <div className="corona" />
      <div className="shadowbase" />
      <div className="shield" aria-hidden="true">
        {(!active || !ready) && (
          <img draggable={false} src="/shield.webp" alt="" />
        )}
        {active && <Scene done={show} />}
      </div>
      <OrbitSystem key={String(reduced)} reduced={reduced} />
    </div>
  );
}
