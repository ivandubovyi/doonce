import { NextResponse } from "next/server";
import { accessCookieName, lifetimeAccessToken, verifyAccess } from "@/lib/entitlement";
import { getStripe } from "@/lib/stripe";

export async function GET(req: Request) {
  const cookie = req.headers.get("cookie") || "";
  const match = cookie.match(new RegExp(`${accessCookieName()}=([^;]+)`));
  const access = verifyAccess(match?.[1] ? decodeURIComponent(match[1]) : null);
  return NextResponse.json({
    entitled: Boolean(access),
    plan: access?.plan ?? null,
  });
}

export async function POST(req: Request) {
  const stripe = getStripe();
  if (!stripe) {
    return NextResponse.json({ error: "Stripe not configured." }, { status: 503 });
  }

  const { sessionId } = (await req.json()) as { sessionId?: string };
  if (!sessionId) {
    return NextResponse.json({ error: "Missing session." }, { status: 400 });
  }

  const session = await stripe.checkout.sessions.retrieve(sessionId);
  if (session.payment_status !== "paid" && session.status !== "complete") {
    return NextResponse.json({ error: "Payment not complete." }, { status: 402 });
  }

  const plan = session.metadata?.plan || "pro";
  const token = lifetimeAccessToken(plan);
  const response = NextResponse.json({ ok: true, plan });
  response.cookies.set(accessCookieName(), token, {
    httpOnly: true,
    sameSite: "lax",
    secure: process.env.NODE_ENV === "production",
    path: "/",
    maxAge: 60 * 60 * 24 * 365 * 10,
  });
  return response;
}
