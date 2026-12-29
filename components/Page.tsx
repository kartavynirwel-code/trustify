import Link from "next/link";
import { ChevronRight } from "lucide-react";
import type { ReactNode } from "react";

export function Highlight({ children }: { children: ReactNode }) {
  return (
    <span className="highlight">
      {children}
      <svg aria-hidden="true" viewBox="0 0 235 15" preserveAspectRatio="none">
        <path
          d="M3 13 Q95 -7 230 8 Q235 9 229 11 Q109 6 4 15Z"
          fill="currentColor"
        />
      </svg>
    </span>
  );
}

export default function Page({
  label,
  title,
  description,
  children,
  art,
  split = false,
  actions,
  visual,
  back,
}: {
  label: string;
  title: string;
  description?: string;
  children: ReactNode;
  art?: string;
  split?: boolean;
  actions?: ReactNode;
  visual?: ReactNode;
  back?: [string, string];
}) {
  const words = title.trim().split(" ");
  const end = words.pop();
  return (
    <section className={"story-page" + (split ? " split-page" : "")}>
      <div className="sunny">
        <div className="wrap page-banner">
          <div className="banner-copy">
            <div className="crumb">
              <Link href={back?.[0] ?? "/"}>{back?.[1] ?? "Home"}</Link>
              <ChevronRight size={15} />
              {label}
            </div>
            <h1>
              {words.join(" ")} <Highlight>{end}</Highlight>
            </h1>
            {description && <p>{description}</p>}
            {actions && <div className="actions">{actions}</div>}
          </div>
          {visual ??
            (art && (
              <div className="banner-visual" aria-hidden="true">
                <img
                  src={"/cover/" + art + ".webp"}
                  alt=""
                  fetchPriority="high"
                  draggable={false}
                />
              </div>
            ))}
        </div>
      </div>
      <div className="wrap page-content">
        {split ? <div className="chapter-form">{children}</div> : children}
      </div>
    </section>
  );
}
