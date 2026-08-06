import { NextResponse } from "next/server";
import { getPlan } from "@/lib/pricing";
import { getStripe, siteUrl } from "@/lib/stripe";

function paymentLinkFor(planId: string) {
  if (planId === "pro") {
    return (
      process.env.STRIPE_PAYMENT_LINK_PRO ||
      process.env.NEXT_PUBLIC_STRIPE_PAYMENT_LINK_PRO
    );
  }
  if (planId === "founding") {
    return (
      process.env.STRIPE_PAYMENT_LINK_FOUNDING ||
      process.env.NEXT_PUBLIC_STRIPE_PAYMENT_LINK_FOUNDING
    );
  }
  if (planId === "studio") {
    return (
      process.env.STRIPE_PAYMENT_LINK_STUDIO ||
      process.env.NEXT_PUBLIC_STRIPE_PAYMENT_LINK_STUDIO
    );
  }
  return undefined;
}

export async function POST(req: Request) {
  const { planId } = (await req.json()) as { planId?: string };
  const plan = planId ? getPlan(planId) : null;
  if (!plan) {
    return NextResponse.json({ error: "Unknown plan." }, { status: 400 });
  }

  const link = paymentLinkFor(plan.id);
  if (link) {
    return NextResponse.json({ url: link, via: "payment_link" });
  }

  const stripe = getStripe();
  if (!stripe) {
    return NextResponse.json(
      {
        error:
          "Payments not live yet. Set STRIPE_SECRET_KEY or STRIPE_PAYMENT_LINK_FOUNDING (and Pro/Studio links) in env, then redeploy.",
      },
      { status: 503 }
    );
  }

  const origin = siteUrl();
  const session = await stripe.checkout.sessions.create({
    mode: plan.mode,
    success_url: `${origin}/success?session_id={CHECKOUT_SESSION_ID}`,
    cancel_url: `${origin}/pricing`,
    line_items: [
      {
        quantity: 1,
        price_data: {
          currency: "usd",
          unit_amount: plan.amountCents,
          product_data: {
            name: `DoOnce ${plan.name}`,
            description: plan.description,
          },
          ...(plan.mode === "subscription"
            ? { recurring: { interval: plan.interval || "month" } }
            : {}),
        },
      },
    ],
    metadata: {
      plan: plan.id,
      product: "doonce",
    },
    allow_promotion_codes: true,
  });

  return NextResponse.json({ url: session.url, via: "checkout_session" });
}
