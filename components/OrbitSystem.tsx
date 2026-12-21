"use client";
import { CarFront, HeartPulse, House, Motorbike } from "lucide-react";
import { motion } from "framer-motion";

// One 3D plane carries the moving rail, its light streaks and four billboards.
// The billboards undo the spin and both camera angles, retaining their depth.
export default function OrbitSystem({ reduced }: { reduced: boolean }) {
  return (
    <div className="solar" aria-hidden="true" data-static={reduced}>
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
