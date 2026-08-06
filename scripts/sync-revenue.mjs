#!/usr/bin/env node
import { writeFileSync } from "node:fs";
import { resolve } from "node:path";

const base = process.env.NEXT_PUBLIC_SITE_URL || "http://localhost:3000";
const out = resolve(process.cwd(), ".doonce-revenue.json");

const res = await fetch(`${base.replace(/\/$/, "")}/api/revenue`);
if (!res.ok) {
  console.error("sync-revenue failed", res.status);
  process.exit(1);
}
const data = await res.json();
const payload = {
  goal_cents: data.goal_cents,
  verified_revenue_cents: data.verified_revenue_cents,
  currency: data.currency || "usd",
  source: "stripe_charges_succeeded",
  last_synced_at: new Date().toISOString(),
  stop_when_cents: data.goal_cents,
  configured: Boolean(data.configured),
  remaining_cents: data.remaining_cents ?? data.goal_cents,
  progress: data.progress ?? 0,
  notes:
    "Only Stripe-confirmed succeeded charges count. Never invent ARR or projected revenue.",
};

writeFileSync(out, `${JSON.stringify(payload, null, 2)}\n`);
console.log(
  `verified=$${(payload.verified_revenue_cents / 100).toFixed(2)} / $1,000,000`
);
if (payload.verified_revenue_cents >= payload.goal_cents) {
  console.log("REVENUE_GOAL_MET");
}
