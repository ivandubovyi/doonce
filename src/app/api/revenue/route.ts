import { NextResponse } from "next/server";
import { REVENUE_GOAL_CENTS } from "@/lib/pricing";
import { getStripe } from "@/lib/stripe";

/**
 * Verified revenue only: sums Stripe charges with status=succeeded.
 * Never invents or forecasts dollars.
 */
export async function GET() {
  const stripe = getStripe();
  if (!stripe) {
    return NextResponse.json({
      verified_revenue_cents: 0,
      goal_cents: REVENUE_GOAL_CENTS,
      currency: "usd",
      configured: false,
      message: "STRIPE_SECRET_KEY not set — verified revenue is $0.",
    });
  }

  let verified = 0;
  let startingAfter: string | undefined;
  for (let page = 0; page < 40; page += 1) {
    const charges = await stripe.charges.list({
      limit: 100,
      starting_after: startingAfter,
    });
    for (const charge of charges.data) {
      if (charge.status === "succeeded" && !charge.refunded) {
        verified += charge.amount - (charge.amount_refunded || 0);
      }
    }
    if (!charges.has_more) break;
    startingAfter = charges.data[charges.data.length - 1]?.id;
  }

  return NextResponse.json({
    verified_revenue_cents: verified,
    goal_cents: REVENUE_GOAL_CENTS,
    currency: "usd",
    configured: true,
    remaining_cents: Math.max(0, REVENUE_GOAL_CENTS - verified),
    progress: Math.min(1, verified / REVENUE_GOAL_CENTS),
  });
}
