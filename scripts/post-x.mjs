#!/usr/bin/env node
/**
 * Post DoOnce launch tweet via X API v2.
 * Requires: X_BEARER_TOKEN is NOT enough for posting — need OAuth 1.0a or OAuth2 user token.
 * Set: X_API_KEY, X_API_SECRET, X_ACCESS_TOKEN, X_ACCESS_SECRET
 *
 * Uses oauth-1.0a style via raw crypto if keys present.
 */
import crypto from "node:crypto";

const site = process.env.NEXT_PUBLIC_SITE_URL || "https://teachloop-iota.vercel.app";
const key = process.env.X_API_KEY;
const secret = process.env.X_API_SECRET;
const token = process.env.X_ACCESS_TOKEN;
const tokenSecret = process.env.X_ACCESS_SECRET;

if (!key || !secret || !token || !tokenSecret) {
  console.error(
    "Missing X API OAuth 1.0a keys: X_API_KEY, X_API_SECRET, X_ACCESS_TOKEN, X_ACCESS_SECRET"
  );
  process.exit(1);
}

const text = `Stop writing agent scaffolds by hand.

DoOnce chats out system prompts, tools, evals, and starter code.

3 free gens: ${site}/chat`;

function percentEncode(s) {
  return encodeURIComponent(s).replace(/[!'()*]/g, (c) => `%${c.charCodeAt(0).toString(16).toUpperCase()}`);
}

const url = "https://api.twitter.com/2/tweets";
const method = "POST";
const oauth = {
  oauth_consumer_key: key,
  oauth_nonce: crypto.randomBytes(16).toString("hex"),
  oauth_signature_method: "HMAC-SHA1",
  oauth_timestamp: Math.floor(Date.now() / 1000).toString(),
  oauth_token: token,
  oauth_version: "1.0",
};

const paramString = Object.keys(oauth)
  .sort()
  .map((k) => `${percentEncode(k)}=${percentEncode(oauth[k])}`)
  .join("&");

const base = [method, percentEncode(url), percentEncode(paramString)].join("&");
const signingKey = `${percentEncode(secret)}&${percentEncode(tokenSecret)}`;
oauth.oauth_signature = crypto.createHmac("sha1", signingKey).update(base).digest("base64");

const authHeader =
  "OAuth " +
  Object.keys(oauth)
    .sort()
    .map((k) => `${percentEncode(k)}="${percentEncode(oauth[k])}"`)
    .join(", ");

const res = await fetch(url, {
  method,
  headers: {
    authorization: authHeader,
    "content-type": "application/json",
  },
  body: JSON.stringify({ text }),
});

const body = await res.text();
if (!res.ok) {
  console.error("X post failed", res.status, body);
  process.exit(1);
}
console.log("Posted:", body);
