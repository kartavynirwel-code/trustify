"use client";
import { useEffect, useState } from "react";
import { preload } from "react-dom";
import { prefersLightweightRendering } from "./heroDevice";
import dynamic from "next/dynamic";
import OrbitSystem from "./OrbitSystem";
const Scene = dynamic(() => import("./Scene"), { ssr: false });
export default function Hero() {
  preload("/shield.webp", { as: "image", fetchPriority: "high" });
  const [active, setActive] = useState(false);
  const [ready, show] = useState(false);
  const [reduced, setReduced] = useState(false);
  useEffect(() => {
    const lightweight = prefersLightweightRendering();
    const q = matchMedia("(prefers-reduced-motion: reduce)");
    const n = navigator as Navigator & {
      deviceMemory?: number;
      connection?: { saveData?: boolean };
    };
    const check = () => {
      setReduced(q.matches);
      const capable =
        !lightweight &&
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

      <div className="shield" aria-hidden="true">
        {(!active || !ready) && (
          <img draggable={false} src="/shield.webp" alt="" width={475} height={448} loading="eager" fetchPriority="high" />
        )}
        {active && <Scene done={show} />}
      </div>
      <OrbitSystem reduced={reduced} />
    </div>
  );
}
