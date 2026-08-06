import type { Metadata } from "next";
import Link from "next/link";

export const metadata: Metadata = {
  title: "Privacy — DoOnce",
  description: "How DoOnce handles your data.",
};

export default function PrivacyPage() {
  return (
    <main className="legal-page">
      <Link className="logo" href="/">
        <span className="logo-mark" aria-hidden="true" />
        DoOnce
      </Link>
      <article>
        <span className="overline">PRIVACY POLICY · AUGUST 5, 2026</span>
        <h1>Chat stays on DoOnce.</h1>
        <p>
          DoOnce is a website for generating AI agents, bots, and model specs. Chat runs on our
          site through our server API. You are not asked to paste API keys, and DoOnce does not
          install a browser extension.
        </p>
        <h2>What is processed</h2>
        <p>
          Prompts and generated outputs are sent to model providers through DoOnce&apos;s server
          so the chatbot can respond. Providers process message content to generate replies.
        </p>
        <h2>What DoOnce stores</h2>
        <p>
          Conversation state in the launch version lives in your browser session. Downloaded
          artifacts are saved only when you choose to download them to your device.
        </p>
        <h2>What DoOnce does not do</h2>
        <p>
          DoOnce does not sell personal data, run advertising trackers in the launch version, or
          require you to paste developer API keys.
        </p>
      </article>
    </main>
  );
}
