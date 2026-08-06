"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import { PLANS } from "@/lib/pricing";

type Status = {
  aiReady: boolean;
  paymentsReady: boolean;
  goLive: { ai: string; payments: string };
};

const FOUNDING_CAP = 2010;

const PUBLIC_LINKS: Record<string, string | undefined> = {
  pro: process.env.NEXT_PUBLIC_STRIPE_PAYMENT_LINK_PRO,
  founding: process.env.NEXT_PUBLIC_STRIPE_PAYMENT_LINK_FOUNDING,
  studio: process.env.NEXT_PUBLIC_STRIPE_PAYMENT_LINK_STUDIO,
};

export function PricingPage() {
  const [busy, setBusy] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [status, setStatus] = useState<Status | null>(null);
  const [claimed, setClaimed] = useState(0);

  useEffect(() => {
    void fetch("/api/status")
      .then((res) => res.json())
      .then((data: Status) => setStatus(data))
      .catch(() => setStatus(null));
    const stored = Number(localStorage.getItem("doonce_founding_claimed_local") || "0");
    setClaimed(Number.isFinite(stored) ? stored : 0);
  }, []);

  async function checkout(planId: string) {
    setBusy(planId);
    setError(null);
    try {
      const publicUrl = PUBLIC_LINKS[planId];
      if (publicUrl) {
        if (planId === "founding") {
          localStorage.setItem("doonce_founding_claimed_local", String(claimed + 1));
        }
        window.location.href = publicUrl;
        return;
      }

      const res = await fetch("/api/checkout", {
        method: "POST",
        headers: { "content-type": "application/json" },
        body: JSON.stringify({ planId }),
      });
      const data = (await res.json()) as { url?: string; error?: string };
      if (!res.ok || !data.url) {
        throw new Error(data.error || "Checkout failed.");
      }
      if (planId === "founding") {
        localStorage.setItem("doonce_founding_claimed_local", String(claimed + 1));
      }
      window.location.href = data.url;
    } catch (err) {
      setError(err instanceof Error ? err.message : "Checkout failed.");
      setBusy(null);
    }
  }

  const remaining = Math.max(0, FOUNDING_CAP - claimed);

  return (
    <div className="pricing-page">
      <div className="float-nav" role="navigation" aria-label="Primary">
        <Link href="/">Home</Link>
        <Link href="/chat">Chat</Link>
        <Link href="/pricing" className="float-cta">
          Pricing
        </Link>
      </div>

      <main>
        <header className="pricing-hero">
          <p className="hero-brand">DoOnce</p>
          <h1>Pay once the chat earns its keep.</h1>
          <p className="lede">
            Free tier: 3 generations. Unlock unlimited chat with Pro, Founding, or Studio.
            Founding seats remaining (local tracker): {remaining.toLocaleString()} /{" "}
            {FOUNDING_CAP.toLocaleString()}.
          </p>
          <p className="guarantee">
            7-day Founding guarantee: if DoOnce doesn&apos;t produce a usable agent/bot/model pack
            for your use case, email refund@ — we reverse the Stripe charge.
          </p>
          {status && (!status.paymentsReady || !status.aiReady) ? (
            <p className="setup-banner">
              Go-live: AI {status.goLive.ai} · Payments {status.goLive.payments}. See{" "}
              <Link href="/go-live">/go-live</Link>.
            </p>
          ) : null}
        </header>

        <section className="pricing-grid">
          {PLANS.map((plan) => (
            <article key={plan.id} className={plan.highlight ? "highlight" : undefined}>
              <p className="panel-label">{plan.name}</p>
              <h2>{plan.priceLabel}</h2>
              <p>{plan.description}</p>
              <ul>
                {plan.bullets.map((bullet) => (
                  <li key={bullet}>{bullet}</li>
                ))}
              </ul>
              <button
                type="button"
                className="btn btn-primary"
                disabled={busy === plan.id}
                onClick={() => checkout(plan.id)}
              >
                {busy === plan.id ? "Redirecting…" : `Get ${plan.name}`}
              </button>
            </article>
          ))}
        </section>

        {error ? <p className="pricing-error">{error}</p> : null}

        <section className="pricing-faq">
          <h2>FAQ</h2>
          <div>
            <h3>Do I paste an API key?</h3>
            <p>No. Keys stay on the server. You just chat.</p>
          </div>
          <div>
            <h3>What do I get from Founding?</h3>
            <p>Lifetime Pro access for $497 — the seat that funds the $1M path (2,010 × $497).</p>
          </div>
          <div>
            <h3>Studio vs Founding?</h3>
            <p>
              Studio ($2,500) is a done-with-you architecture pack for a client or internal agent.
              Founding is product access forever.
            </p>
          </div>
        </section>
      </main>
    </div>
  );
}
