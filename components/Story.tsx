import Link from "next/link";
import { ArrowUpRight, MapPin } from "lucide-react";

function Skyline() {
  return (
    <svg
      className="skyline"
      viewBox="0 0 480 165"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.4"
      aria-hidden="true"
    >
      <circle
        cx="240"
        cy="110"
        r="98"
        fill="#31f9c1"
        fillOpacity=".05"
        strokeOpacity=".3"
      />
      <circle cx="240" cy="110" r="82" strokeOpacity=".34" />
      <path
        d="M0 158H480M0 137h25v-11h18v-12h18v-10h14v19h14v-6h24v21h18M349 138h20v-24h16v8h24V98h20v26h23v12h28"
        strokeOpacity=".6"
      />
      <g fill="#0b3048">
        <path d="M122 158V80h236v78M162 80V57h156v23M183 57V36h114v21M210 36V19h60v17" />
        <path d="M114 80h252l-10 7H124zM153 57h174l-10 6H163zM175 36h130l-9 5H184zM203 19h74l-10-5h-54z" />
        {[121, 339].map((x) => (
          <g key={x} transform={"translate(" + x + " 0)"}>
            <path d="M0 158V68h20v90M-4 68h28l-5-5c0-8-6-9-9-14-3 5-9 6-9 14zM10 49V42M-2 101h24M-2 128h24" />
            {[75, 109, 136].map((y) => (
              <path key={y} d={"M6 " + (y + 11) + "v-10q4-7 8 0v10z"} />
            ))}
          </g>
        ))}
      </g>
      <path d="M141 112h198M141 135h70M269 135h70M210 158v-55h60v55M218 158v-28q0-10 22-19 22 9 22 19v28M240 14V4l15 3-15 4" />
      {[145, 167, 189, 279, 301, 323].map((x) => (
        <g key={x}>
          {[92, 119, 141].map((y) => (
            <path key={y} d={"M" + x + " " + (y + 11) + "v-9q6-9 12 0v9z"} />
          ))}
        </g>
      ))}
      {[
        [6, 191, 46],
        [8, 172, 68],
        [3, 217, 24],
      ].map(([count, x, y]) => (
        <g key={y}>
          {Array.from({ length: count }, (_, i) => (
            <rect key={i} x={x + 17 * i} y={y} width="8" height="7" rx="1" />
          ))}
        </g>
      ))}
    </svg>
  );
}

export default function Story() {
  return (
    <article className="wrap founder" aria-labelledby="story-heading">
      <div className="origin">
        <small>Our story</small>
        <h2 id="story-heading">It started in Indore.</h2>
        <Skyline />
      </div>
      <div className="story-copy">
        <h3>Rohit Sareen</h3>
        <span className="location">
          <MapPin size={16} />
          Indore, Madhya Pradesh
        </span>
        <p>
          Rohit was just 19 when he started working in insurance in his hometown
          of Indore. Today, he brings nearly 15 years of experience to Trustify,
          the business he now owns.
        </p>
        <p>
          For Rohit, a conversation about insurance starts with everyday
          questions. Will my family’s hospital be covered? What will I have to
          pay myself? Who can I call if I need to make a claim?
        </p>
        <p>
          At Trustify, you can ask Rohit those questions before you choose a
          policy and come back to him when you need it.
        </p>
        <Link prefetch={false} href="/contact">
          Talk to Rohit <ArrowUpRight size={18} />
        </Link>
      </div>
    </article>
  );
}
