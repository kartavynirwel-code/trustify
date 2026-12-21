"use client";
import { useRef, useEffect } from "react";
import { CarFront, HeartPulse, House, Motorbike } from "lucide-react";
import { motion } from "framer-motion";

// Both halves, the leading lights and the icons use one projected orbit.
// Depth changes sign at the ends of the long axis, outside the shield.
const lanes = [
  { tilt: 31, color: "#59daff", icons: [Motorbike, CarFront] },
  { tilt: -31, color: "#40ffca", icons: [HeartPulse, House] },
];
const radiusX = 492,
  radiusY = 278;
function position(a: number, tilt: number) {
  const x = radiusX * Math.cos(a),
    y = radiusY * Math.sin(a),
    t = (tilt * Math.PI) / 180;
  return {
    x: 500 + x * Math.cos(t) - y * Math.sin(t),
    y: 500 + x * Math.sin(t) + y * Math.cos(t),
    depth: Math.sin(a),
  };
}
export default function OrbitSystem({ reduced }: { reduced: boolean }) {
  const root = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const el = root.current!;
    const tracks = Array.from(el.querySelectorAll<SVGGElement>("[data-track]"));
    const planets = Array.from(el.querySelectorAll<HTMLDivElement>(".sat"));
    let frame = 0,
      elapsed = 0,
      previous = 0;
    function paint(time: number) {
      const phase = (time * 2 * Math.PI) / 23;
      for (let j = 0; j < 2; j++) {
        const tilt = lanes[j].tilt + 6 * Math.sin(time * 0.32);
        const a = phase + (j === 1 ? 0.095 : -0.095) * Math.sin(time * 0.51);
        for (const index of [j, j + 2]) {
          const track = tracks[index];
          track.setAttribute(
            "transform",
            "translate(500 500) rotate(" + tilt + ")",
          );
          track.style.strokeDashoffset = String(-time * 7);
        }
        for (let k = 0; k < 2; k++) {
          const planet = planets[2 * j + k];
          const p = position(a + k * Math.PI, tilt);
          planet.style.left = p.x / 10 + "%";
          planet.style.top = p.y / 10 + "%";
          planet.style.zIndex = p.depth >= 0 ? "5" : "1";
          planet.style.transform =
            "translate(-50%,-50%) scale(" + (1 + p.depth * 0.18) + ")";
          planet.style.opacity = String(0.9 + 0.1 * p.depth);
        }
      }
    }
    paint(0);
    if (reduced || matchMedia("(prefers-reduced-motion: reduce)").matches)
      return;
    function animate(now: number) {
      if (previous) elapsed += Math.min(80, now - previous) / 1000;
      previous = now;
      paint(elapsed);
      frame = requestAnimationFrame(animate);
    }
    const observer = new IntersectionObserver(([entry]) => {
      cancelAnimationFrame(frame);
      previous = 0;
      if (entry.isIntersecting) frame = requestAnimationFrame(animate);
    });
    observer.observe(el);
    return () => {
      observer.disconnect();
      cancelAnimationFrame(frame);
    };
  }, [reduced]);
  return (
    <div className="system" ref={root} aria-hidden="true">
      {[false, true].map((front) => (
        <motion.svg
          initial={false}
          animate={{ opacity: reduced ? 0.68 : [0.59, 0.92, 0.59] }}
          transition={
            reduced
              ? { duration: 0 }
              : { duration: 5, repeat: Infinity, ease: "easeInOut" }
          }
          key={String(front)}
          className={front ? "track near" : "track far"}
          viewBox="0 0 1000 1000"
          preserveAspectRatio="none"
        >
          {lanes.map((lane) => (
            <g
              key={lane.color}
              data-track=""
              transform={"translate(500 500) rotate(" + lane.tilt + ")"}
              fill="none"
              stroke={lane.color}
            >
              {[0, 1, 2].map((i) => (
                <path
                  key={i}
                  pathLength="100"
                  d={
                    "M " +
                    (front ? radiusX : -radiusX) +
                    " 0 A " +
                    radiusX +
                    " " +
                    radiusY +
                    " 0 0 1 " +
                    (front ? -radiusX : radiusX) +
                    " 0"
                  }
                  strokeWidth={[8, 1.65, 3][i]}
                  strokeOpacity={[0.055, 0.51, 0.98][i]}
                  strokeLinecap="round"
                  strokeDasharray={i === 2 ? "3 .7 .2 .7 .2 15.2" : "none"}
                />
              ))}
            </g>
          ))}
        </motion.svg>
      ))}
      {lanes.map((lane) =>
        lane.icons.map((Icon, i) => {
          const p = position(i * Math.PI, lane.tilt);
          return (
            <div
              key={lane.tilt + "-" + i}
              className="sat"
              style={{
                left: p.x / 10 + "%",
                top: p.y / 10 + "%",
                transform: "translate(-50%,-50%)",
              }}
            >
              <Icon size="54%" />
            </div>
          );
        }),
      )}
    </div>
  );
}
