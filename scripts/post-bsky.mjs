#!/usr/bin/env node
/**
 * Post DoOnce launch to Bluesky.
 * Requires: BSKY_HANDLE + BSKY_APP_PASSWORD in env
 *   node scripts/post-bsky.mjs
 */
import { readFileSync } from "node:fs";
import { resolve } from "node:path";

const handle = process.env.BSKY_HANDLE;
const password = process.env.BSKY_APP_PASSWORD;
const site = process.env.NEXT_PUBLIC_SITE_URL || "https://teachloop-iota.vercel.app";

if (!handle || !password) {
  console.error("Set BSKY_HANDLE and BSKY_APP_PASSWORD (Bluesky app password).");
  process.exit(1);
}

const text = `Stop writing agent scaffolds by hand.

DoOnce is a chatbot that returns system prompts, tools, evals, and starter code in one chat.

3 free gens → ${site}/chat
Pricing → ${site}/pricing`;

const sessionRes = await fetch("https://bsky.social/xrpc/com.atproto.server.createSession", {
  method: "POST",
  headers: { "content-type": "application/json" },
  body: JSON.stringify({ identifier: handle, password }),
});
if (!sessionRes.ok) {
  console.error("Bluesky login failed", await sessionRes.text());
  process.exit(1);
}
const session = await sessionRes.json();

const postRes = await fetch("https://bsky.social/xrpc/com.atproto.repo.createRecord", {
  method: "POST",
  headers: {
    "content-type": "application/json",
    authorization: `Bearer ${session.accessJwt}`,
  },
  body: JSON.stringify({
    repo: session.did,
    collection: "app.bsky.feed.post",
    record: {
      $type: "app.bsky.feed.post",
      text,
      createdAt: new Date().toISOString(),
      facets: [
        {
          index: {
            byteStart: text.indexOf(`${site}/chat`),
            byteEnd: text.indexOf(`${site}/chat`) + `${site}/chat`.length,
          },
          features: [{ $type: "app.bsky.richtext.facet#link", uri: `${site}/chat` }],
        },
        {
          index: {
            byteStart: text.indexOf(`${site}/pricing`),
            byteEnd: text.indexOf(`${site}/pricing`) + `${site}/pricing`.length,
          },
          features: [{ $type: "app.bsky.richtext.facet#link", uri: `${site}/pricing` }],
        },
      ].filter((f) => f.index.byteStart >= 0),
    },
  }),
});

if (!postRes.ok) {
  console.error("Bluesky post failed", await postRes.text());
  process.exit(1);
}
const posted = await postRes.json();
console.log("Posted:", posted.uri);

const viewsPath = resolve(process.cwd(), ".doonce-views.json");
const views = JSON.parse(readFileSync(viewsPath, "utf8"));
views.posts = views.posts || [];
views.posts.push({
  platform: "bluesky",
  uri: posted.uri,
  at: new Date().toISOString(),
});
views.last_synced_at = new Date().toISOString();
await import("node:fs").then(({ writeFileSync }) =>
  writeFileSync(viewsPath, `${JSON.stringify(views, null, 2)}\n`)
);
