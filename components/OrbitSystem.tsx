"use client";
import {
  CarFront,
  HeartPulse,
  House,
  Motorbike,
  Play,
  Pause,
} from "lucide-react";
import { useState } from "react";
import { motion } from "framer-motion";

export default function OrbitSystem({ reduced }: { reduced: boolean }) {
  const [override, setOverride] = useState<boolean>();
  const running = override ?? !reduced;
  return (
    <>
      <div className="solar" aria-hidden="true" data-running={running}>
        <div className="wheel">
          {[CarFront, HeartPulse, Motorbike, House].map((Icon, i) => (
            <div key={i} className="sat">
              <Icon size="54%" />
            </div>
          ))}
        </div>
      </div>
      <motion.button
        type="button"
        whileTap={reduced ? undefined : { scale: 0.93 }}
        className="orbit-toggle"
        aria-label={running ? "Pause orbit" : "Play orbit"}
        title={running ? "Pause orbit" : "Play orbit"}
        onClick={() => setOverride(!running)}
      >
        {running ? <Pause size={16} /> : <Play size={16} />}
      </motion.button>
    </>
  );
}
