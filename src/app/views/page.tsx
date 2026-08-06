import { readFileSync } from "node:fs";
import { join } from "node:path";
import type { Metadata } from "next";
import Link from "next/link";

export const metadata: Metadata = {
  title: "Views — DoOnce",
  description: "Combined social views toward 1,000,000 for DoOnce.",
};

export const dynamic = "force-dynamic";

type ViewsFile = {
  goal_views: number;
  combined_views: number;
  platforms: Record<string, number>;
};

function loadViews(): ViewsFile {
  try {
    const raw = readFileSync(join(process.cwd(), ".doonce-views.json"), "utf8");
    return JSON.parse(raw) as ViewsFile;
  } catch {
    return {
      goal_views: 1_000_000,
      combined_views: 0,
      platforms: {},
    };
  }
}

export default function ViewsPage() {
  const views = loadViews();
  const goal = views.goal_views || 1_000_000;
  const combined = views.combined_views || 0;
  const pct = Math.min(100, Math.round((combined / goal) * 1000) / 10);
  const platforms = views.platforms || {};

  return (
    <main className="legal-page">
      <Link className="logo" href="/">
        <span className="logo-mark" aria-hidden="true" />
        DoOnce
      </Link>
      <article>
        <span className="overline">SOCIAL VIEWS</span>
        <h1>
          {combined.toLocaleString()} / {goal.toLocaleString()}
        </h1>
        <p>
          Combined views across TikTok, Reels, Shorts, LinkedIn, X, and YouTube. Only real
          analytics — never invented. Progress: {pct}%.
        </p>
        <div className="views-bar" aria-hidden="true">
          <span style={{ width: `${pct}%` }} />
        </div>
        <ul>
          {Object.entries(platforms).map(([name, count]) => (
            <li key={name}>
              <strong>{name}</strong>: {Number(count).toLocaleString()}
            </li>
          ))}
        </ul>
        <p style={{ marginTop: 24 }}>
          Ready to post: <code>linkedin/doonce-launch</code>, <code>tweets/doonce-launch</code>,{" "}
          <code>gtm/shorts</code>. Sprint plan: <code>gtm/views-sprint.md</code>.
        </p>
        <p style={{ marginTop: 20, display: "flex", gap: 10, flexWrap: "wrap" }}>
          <Link className="btn btn-primary" href="/chat">
            Try chat
          </Link>
          <Link className="btn btn-secondary" href="/pricing">
            Pricing
          </Link>
        </p>
      </article>
    </main>
  );
}
