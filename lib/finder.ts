import { types } from "./catalog";

export type Cover = (typeof types)[number];
type Topic = {
  question: string;
  choices: Record<string, string>;
  compare: string[];
};

export const topics: Record<Cover, Topic> = {
  Motor: {
    question: "What do you drive?",
    choices: {
      Car: "Which nearby garages offer cashless car repairs?",
      "Two-wheeler":
        "Which authorised two-wheeler workshops are in the network?",
    },
    compare: [
      "What insured value and deductible are used?",
      "What changes if I add own-damage cover?",
    ],
  },
  Health: {
    question: "Who needs cover?",
    choices: {
      "Just me": "Which hospitals near me offer cashless treatment?",
      Family: "How would a shared family limit compare with individual limits?",
      Parents: "What age-related co-payments or limits should we check?",
    },
    compare: [
      "What waiting periods apply?",
      "Are there room rent limits or out-of-pocket costs?",
    ],
  },
  Home: {
    question: "What would you like covered?",
    choices: {
      Building: "How is the rebuilding cost estimated?",
      Belongings: "How are electronics and valuables assessed?",
      Both: "Are there separate limits for the building and contents?",
    },
    compare: [
      "Which events are excluded?",
      "How much would I pay towards a claim?",
    ],
  },
  Travel: {
    question: "Where are you travelling?",
    choices: {
      "Within India": "How are delays on domestic routes handled?",
      Overseas:
        "Does the policy apply in every destination and transit country?",
    },
    compare: [
      "What are the emergency medical limits?",
      "Which cancellations and baggage delays qualify?",
    ],
  },
  Business: {
    question: "What is your main concern?",
    choices: {
      Property: "How are equipment and stock valued?",
      Liability: "Which third-party claims would fall outside the policy?",
      "Business interruption": "Which disruptions qualify and for how long?",
    },
    compare: [
      "Which locations and business activities are included?",
      "What are the per-claim limits and deductibles?",
    ],
  },
};

export const goals = {
  "New policy": "Which details do I need for comparable quotes?",
  Renewal: "How do the new terms and premium compare with my current policy?",
  "Review existing cover":
    "Which gaps or overlaps should I check in my policy?",
};
export type Goal = keyof typeof goals;

export function brief(type: Cover, choice: string, goal: Goal) {
  const topic = topics[type];
  if (!Object.hasOwn(topic.choices, choice) || !Object.hasOwn(goals, goal))
    throw Error("Invalid selection");
  const questions = [topic.choices[choice], ...topic.compare, goals[goal]];
  const title = [type + " insurance", choice, goal].join(" · ");
  const text = [
    "Hi Rishab, could we discuss the following?",
    title,
    ...questions.map((q, i) => i + 1 + ". " + q),
  ].join("\n");
  return { questions, title, text };
}
