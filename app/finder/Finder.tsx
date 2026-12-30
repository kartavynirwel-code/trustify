"use client";
import { useSearchParams } from "next/navigation";

import { useRef, useState } from "react";
import Link from "next/link";
import {
  ArrowLeft,
  ArrowRight,
  Check,
  Copy,
  MessageCircle,
  RotateCcw,
} from "lucide-react";
import { types } from "@/lib/catalog";
import { brief, topics, goals, type Cover, type Goal } from "@/lib/finder";

export default function Finder({
  initial,
  contact,
}: {
  initial?: Cover;
  contact: string;
}) {
  const [type, setType] = useState(initial);
  const [choice, setChoice] = useState("");
  const [goal, setGoal] = useState<Goal>();
  const [copied, copy] = useState("");
  const heading = useRef<HTMLHeadingElement>(null);
  const step = !type ? 0 : !choice ? 1 : !goal ? 2 : 3;
  const result = type && choice && goal ? brief(type, choice, goal) : null;
  const options = !type
    ? types
    : !choice
      ? Object.keys(topics[type].choices)
      : Object.keys(goals);
  function focus() {
    copy("");
    requestAnimationFrame(() => heading.current?.focus());
  }
  function back(reset = false) {
    setGoal(undefined);
    if (reset || !goal) setChoice("");
    if (reset || !choice) setType(undefined);
    focus();
  }
  return (
    <div className="planner">
      <div className="preview">
        <img
          key={type}
          src={"/cover/" + (type || "compass").toLowerCase() + ".webp"}
          alt=""
        />
        <span>
          {[type, choice, goal].filter(Boolean).join(" · ") || "Trustify"}
        </span>
      </div>
      <div className="steps">
        <small>
          Cover finder ·{" "}
          {result ? "Your checklist" : "Step " + (step + 1) + " of 3"}
        </small>
        <div className="meter">
          <span style={{ width: (step + 1) * 25 + "%" }} />
        </div>
        <h1 ref={heading} tabIndex={-1}>
          {!type
            ? "What would you like to protect?"
            : !choice
              ? topics[type].question
              : !goal
                ? "How can we help?"
                : "Questions to ask Rishab"}
        </h1>
        {result ? (
          <>
            <ol>
              {result.questions.map((q) => (
                <li key={q}>
                  <Check size={18} />
                  {q}
                </li>
              ))}
            </ol>
            <p>Check the insurer’s policy wording for the final terms.</p>
            <div className="actions">
              {contact && (
                <a
                  className="btn"
                  href={contact + "?text=" + encodeURIComponent(result.text)}
                >
                  <MessageCircle size={18} /> Review in WhatsApp
                </a>
              )}
              <button
                className="btn alt"
                onClick={async () => {
                  try {
                    await navigator.clipboard.writeText(result.text);
                    copy("Copied");
                  } catch {
                    copy("Select and copy the message below.");
                  }
                }}
              >
                <Copy size={17} /> Copy
              </button>
            </div>
            <div role="status">{copied}</div>
            {copied && copied !== "Copied" && (
              <textarea
                rows={6}
                readOnly
                aria-label="Checklist"
                value={result.text}
              />
            )}
          </>
        ) : (
          <div key={step} className="choices">
            {!type && (
              <p>
                Answer three questions to build your own comparison checklist.
              </p>
            )}
            {options.map((item) => (
              <button
                key={item}
                onClick={() => {
                  if (!type) setType(item as Cover);
                  else if (!choice) setChoice(item);
                  else setGoal(item as Goal);
                  focus();
                }}
              >
                {item}
                <ArrowRight size={18} />
              </button>
            ))}
          </div>
        )}
        <div className="step-tools">
          {step > 0 ? (
            <button onClick={() => back()}>
              <ArrowLeft size={16} /> Back
            </button>
          ) : (
            <Link href="/services">Browse all covers</Link>
          )}
          {step > 1 && (
            <button onClick={() => back(true)}>
              <RotateCcw size={16} /> Start over
            </button>
          )}
        </div>
      </div>
    </div>
  );
}

export function FinderFromUrl({ contact }: { contact: string }) {
  const value = useSearchParams().get("type");
  const initial = types.find((t) => t === value);
  return <Finder key={initial} initial={initial} contact={contact} />;
}
