import type { Metadata } from "next";
import Link from "next/link";

export const metadata: Metadata = {
  title: "Terms — DoOnce",
  description: "Terms for using DoOnce.",
};

export default function TermsPage() {
  return (
    <main className="legal-page">
      <Link className="logo" href="/">
        <span className="logo-mark" aria-hidden="true" />
        DoOnce
      </Link>
      <article>
        <span className="overline">TERMS OF USE · AUGUST 5, 2026</span>
        <h1>You own what you generate.</h1>
        <p>
          DoOnce helps you design AI models, agents, and bots through chat on our website.
          Generated specs and code are starting points. Review them before production use.
        </p>
        <h2>Acceptable use</h2>
        <p>
          Do not use DoOnce to build systems that cause harm, violate law, or abuse third-party
          services. You are responsible for how you deploy any agent or bot you generate.
        </p>
        <h2>Model responses</h2>
        <p>
          Model responses are generated via DoOnce&apos;s server and upstream model providers.
          Availability and quality can vary by provider capacity and configuration.
        </p>
        <h2>No warranty</h2>
        <p>
          The software is provided as-is, without warranties, to the extent permitted by applicable
          law.
        </p>
      </article>
    </main>
  );
}
