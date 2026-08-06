#!/usr/bin/env node
/**
 * Usage:
 *   node scripts/log-views.mjs tiktok 12000
 *   node scripts/log-views.mjs linkedin 3400 --set
 * Default: add to platform total. --set replaces platform total.
 */
import { readFileSync, writeFileSync } from "node:fs";
import { resolve } from "node:path";

const [platform, raw, mode] = process.argv.slice(2);
const path = resolve(process.cwd(), ".doonce-views.json");
const data = JSON.parse(readFileSync(path, "utf8"));
const amount = Number(raw);

if (!platform || !Number.isFinite(amount) || amount < 0) {
  console.error("Usage: node scripts/log-views.mjs <platform> <views> [--set]");
  process.exit(1);
}
if (!(platform in data.platforms)) {
  console.error("Unknown platform. Use:", Object.keys(data.platforms).join(", "));
  process.exit(1);
}

if (mode === "--set") data.platforms[platform] = amount;
else data.platforms[platform] += amount;

data.combined_views = Object.values(data.platforms).reduce((a, b) => a + b, 0);
data.last_synced_at = new Date().toISOString();
data.last_tick = {
  ...(data.last_tick || {}),
  at: data.last_synced_at,
  logged: { platform, amount, mode: mode === "--set" ? "set" : "add" },
};

writeFileSync(path, `${JSON.stringify(data, null, 2)}\n`);
console.log(
  `${platform}=${data.platforms[platform]} | combined=${data.combined_views.toLocaleString()} / ${data.goal_views.toLocaleString()}`
);
if (data.combined_views >= data.goal_views) console.log("VIEWS_GOAL_MET");
