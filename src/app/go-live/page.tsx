import type { Metadata } from "next";
import Link from "next/link";

export const metadata: Metadata = {
  title: "Go live — DoOnce",
  description: "Unblock real revenue for DoOnce in under 15 minutes.",
};

export default function GoLivePage() {
  return (
    <main className="legal-page">
      <Link className="logo" href="/">
        <span className="logo-mark" aria-hidden="true" />
        DoOnce
      </Link>
      <article>
        <span className="overline">OPERATOR CHECKLIST</span>
        <h1>Take the first real dollar.</h1>
        <p>
          Verified revenue stays $0 until Stripe accepts a payment. Do these in order — then send
          the Founding outreach in <code>gtm/cold-outreach.md</code>.
        </p>

        <h2>1. AI (chat value)</h2>
        <p>
          Set <code>AI_GATEWAY_API_KEY</code> in Vercel/project env. Until then, chat serves demo
          packs so buyers can still see artifacts.
        </p>

        <h2>2. Payments (fastest path)</h2>
        <p>In Stripe Dashboard → Payment Links, create three products:</p>
        <ul>
          <li>DoOnce Pro — $49/month</li>
          <li>DoOnce Founding — $497 one-time</li>
          <li>DoOnce Studio — $2,500 one-time</li>
        </ul>
        <p>Set success URL to <code>https://YOUR_DOMAIN/success?session_id=&#123;CHECKOUT_SESSION_ID&#125;</code></p>
        <p>Then env:</p>
        <pre>
          <code>{`# fastest — paste Payment Links (restart after)
NEXT_PUBLIC_STRIPE_PAYMENT_LINK_PRO=https://buy.stripe.com/...
NEXT_PUBLIC_STRIPE_PAYMENT_LINK_FOUNDING=https://buy.stripe.com/...
NEXT_PUBLIC_STRIPE_PAYMENT_LINK_STUDIO=https://buy.stripe.com/...
NEXT_PUBLIC_SITE_URL=https://YOUR_DOMAIN
DOONCE_ACCESS_SECRET=long-random-string
AI_GATEWAY_API_KEY=...
# optional full Stripe API for revenue sync:
STRIPE_SECRET_KEY=sk_live_...
STRIPE_WEBHOOK_SECRET=whsec_...`}</code>
        </pre>

        <h2>3. Deploy</h2>
        <p>Redeploy so env loads. Hit <code>/api/status</code> — both AI and payments should read ready.</p>

        <h2>4. Sell</h2>
        <p>
          Send 40 personalized Founding emails/day from <code>gtm/cold-outreach.md</code>. Post the
          LinkedIn draft in <code>gtm/linkedin.md</code>. Track only Stripe-confirmed dollars via{" "}
          <code>npm run sync-revenue</code>.
        </p>

        <p style={{ marginTop: 28 }}>
          <Link className="btn btn-primary" href="/pricing">
            Back to pricing
          </Link>
        </p>
      </article>
    </main>
  );
}
