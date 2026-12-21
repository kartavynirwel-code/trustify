import {
  CarFront,
  HeartPulse,
  House,
  Plane,
  BriefcaseBusiness,
  ArrowUpRight,
} from "lucide-react";
import { types } from "@/lib/catalog";
import Link from "next/link";
const icons = [CarFront, HeartPulse, House, Plane, BriefcaseBusiness];
const desc = [
  "Cars & two-wheelers",
  "Individuals & families",
  "Buildings & belongings",
  "Domestic & overseas",
  "Property & liability",
];
export default function Services() {
  return (
    <div className="cards">
      {types.map((s, i) => {
        const Icon = icons[i];
        return (
          <Link
            href={"/services/" + s.toLowerCase()}
            key={s}
            className="glass service"
          >
            <ArrowUpRight className="corner" size={20} />
            <span className="icon">
              <Icon size={32} />
            </span>
            <h3>{s} Insurance</h3>
            <p>{desc[i]}</p>
          </Link>
        );
      })}
    </div>
  );
}
