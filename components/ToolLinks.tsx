import Link from "next/link";
import { Columns2, Calculator, Users, ArrowUpRight } from "lucide-react";
export default function ToolLinks() {
  return (
    <section className="tool-links" aria-label="Health insurance tools">
      {(
        [
          [
            Columns2,
            "Compare policies",
            "Check health benefits side by side",
            "compare",
          ],
          [
            Calculator,
            "Estimate premium",
            "See an annual health premium",
            "premium",
          ],
          [
            Users,
            "Find family cover",
            "Explore options for your household",
            "family",
          ],
        ] as const
      ).map(([Icon, title, desc, tab]) => (
        <Link key={tab} href={"/tools?tab=" + tab}>
          <Icon />
          <span>
            <strong>{title}</strong>
            <small>{desc}</small>
          </span>
          <ArrowUpRight size={18} />
        </Link>
      ))}
    </section>
  );
}
