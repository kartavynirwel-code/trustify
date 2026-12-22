"use client";
import { CarFront, HeartPulse, House, Motorbike } from "lucide-react";

// The CSS orbit and counter-rotation share a timeline from the first paint.
export default function OrbitSystem() {
  return (
    <div className="solar" aria-hidden="true">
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
      <div className="underlight" />
    </div>
  );
}
