import { NextResponse } from "next/server";
import { PLANS } from "@/lib/pricing";

export async function GET() {
  const links = {
    pro: Boolean(
      process.env.STRIPE_PAYMENT_LINK_PRO ||
        process.env.NEXT_PUBLIC_STRIPE_PAYMENT_LINK_PRO
    ),
    founding: Boolean(
      process.env.STRIPE_PAYMENT_LINK_FOUNDING ||
        process.env.NEXT_PUBLIC_STRIPE_PAYMENT_LINK_FOUNDING
    ),
    studio: Boolean(
      process.env.STRIPE_PAYMENT_LINK_STUDIO ||
        process.env.NEXT_PUBLIC_STRIPE_PAYMENT_LINK_STUDIO
    ),
  };
  const stripeApi = Boolean(process.env.STRIPE_SECRET_KEY);
  const paymentsReady = stripeApi || Object.values(links).some(Boolean);
  const aiReady = Boolean(
    process.env.AI_GATEWAY_API_KEY || process.env.VERCEL_OIDC_TOKEN
  );

  return NextResponse.json({
    aiReady,
    paymentsReady,
    stripeApi,
    paymentLinks: links,
    plans: PLANS.map((p) => p.id),
    goLive: {
      ai: aiReady ? "ok" : "Set AI_GATEWAY_API_KEY",
      payments: paymentsReady
        ? "ok"
        : "Set STRIPE_SECRET_KEY or STRIPE_PAYMENT_LINK_FOUNDING",
    },
  });
}
