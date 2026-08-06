import Link from "next/link";
import { ArrowRight } from "lucide-react";

const pillars = [
  {
    title: "Agents",
    body: "Goals, tools, memory, recovery loops, and evals — generated as shippable specs.",
  },
  {
    title: "Bots",
    body: "Support, sales, and ops bots with prompts, flows, guardrails, and channel-ready copy.",
  },
  {
    title: "Models",
    body: "Fine-tuning plans, datasets, serving constraints, and measurement harnesses.",
  },
];

export function LandingPage() {
  return (
    <div className="landing">
      <div className="float-nav" role="navigation" aria-label="Primary">
        <a href="#product">Product</a>
        <Link href="/pricing">Pricing</Link>
        <Link href="/go-live">Go live</Link>
        <Link href="/chat" className="float-cta">
          Open chat
        </Link>
      </div>

      <main>
        <section className="landing-hero">
          <p className="hero-brand">DoOnce</p>
          <h1>The best chatbot for building AI models, agents, and bots.</h1>
          <p className="lede">
            Describe what you want to ship. DoOnce generates architectures, system prompts,
            tool schemas, eval plans, and starter code — on our site, in our chat.
          </p>
          <div className="hero-cta">
            <Link className="btn btn-primary" href="/chat">
              Try 3 free generations
              <ArrowRight size={16} />
            </Link>
            <Link className="btn btn-secondary" href="/examples">
              See example packs
            </Link>
          </div>
        </section>

        <section className="landing-pillars" id="product">
          {pillars.map((pillar) => (
            <article key={pillar.title}>
              <h2>{pillar.title}</h2>
              <p>{pillar.body}</p>
            </article>
          ))}
        </section>

        <section className="landing-how" id="how">
          <h2>Chat on DoOnce. Ship systems that sell.</h2>
          <ol>
            <li>
              <strong>Open chat</strong>
              <span>A dedicated workspace — not buried inside the marketing page.</span>
            </li>
            <li>
              <strong>Describe the system</strong>
              <span>Agent, bot, or model. DoOnce asks at most one clarifying question.</span>
            </li>
            <li>
              <strong>Upgrade when it clicks</strong>
              <span>Pro, Founding, or Studio — real Stripe checkout, real revenue.</span>
            </li>
          </ol>
          <div className="hero-cta" style={{ justifyContent: "center" }}>
            <Link className="btn btn-primary" href="/pricing">
              See pricing
              <ArrowRight size={16} />
            </Link>
            <Link className="btn btn-secondary" href="/chat">
              Start free
            </Link>
          </div>
        </section>
      </main>

      <footer className="footer">
        <p>DoOnce</p>
        <div>
          <a href="/privacy">Privacy</a>
          <a href="/terms">Terms</a>
          <a href="/pricing">Pricing</a>
        </div>
      </footer>
    </div>
  );
}
