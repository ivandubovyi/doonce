export type PricePlan = {
  id: "pro" | "founding" | "studio";
  name: string;
  priceLabel: string;
  amountCents: number;
  mode: "subscription" | "payment";
  interval?: "month";
  description: string;
  bullets: string[];
  highlight?: boolean;
};

export const PLANS: PricePlan[] = [
  {
    id: "pro",
    name: "Pro",
    priceLabel: "$49/mo",
    amountCents: 4900,
    mode: "subscription",
    interval: "month",
    description: "Unlimited DoOnce chat for builders shipping agents every week.",
    bullets: [
      "Unlimited agent / bot / model generations",
      "Artifact download + copy",
      "Priority model routing when available",
    ],
  },
  {
    id: "founding",
    name: "Founding",
    priceLabel: "$497",
    amountCents: 49700,
    mode: "payment",
    description: "Lifetime Pro for the first cohort. Cap: 2,010 seats → ~$1M.",
    bullets: [
      "Lifetime Pro access",
      "Founding badge in product",
      "Direct line for product requests",
    ],
    highlight: true,
  },
  {
    id: "studio",
    name: "Studio",
    priceLabel: "$2,500",
    amountCents: 250000,
    mode: "payment",
    description: "Done-with-you pack: custom agent system + eval harness blueprint.",
    bullets: [
      "One deep architecture package",
      "Eval + safety checklist",
      "30-day async review of your build",
    ],
  },
];

export const REVENUE_GOAL_CENTS = 100_000_000; // $1,000,000
export const FREE_MESSAGE_LIMIT = 3;

export function getPlan(id: string) {
  return PLANS.find((plan) => plan.id === id);
}
