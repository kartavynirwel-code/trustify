import Link from "next/link";
import { ChevronRight } from "lucide-react";
export default function Page({
  label,
  title,
  description,
  children,
  art,
  split = false,
}: {
  label: string;
  title: string;
  description?: string;
  children: React.ReactNode;
  art?: string;
  split?: boolean;
}) {
  return (
    <section className="inner">
      <div className={"wrap chapter" + (split ? " consult" : "")}>
        <div className="chapter-intro">
          <div className="chapter-copy">
            <div className="crumb">
              <Link href="/">Home</Link>
              <ChevronRight size={15} />
              {label}
            </div>
            <h1>{title}</h1>
            {description && <p>{description}</p>}
          </div>
          {art && (
            <img
              className="chapter-art"
              src={"/cover/" + art + ".webp"}
              alt=""
              draggable={false}
            />
          )}
        </div>
        {split ? <div className="chapter-form">{children}</div> : children}
      </div>
    </section>
  );
}
