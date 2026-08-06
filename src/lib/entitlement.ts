import { createHmac, timingSafeEqual } from "crypto";
import { FREE_MESSAGE_LIMIT } from "@/lib/pricing";

const COOKIE = "doonce_access";

function secret() {
  return process.env.DOONCE_ACCESS_SECRET || process.env.STRIPE_SECRET_KEY || "dev-only-access";
}

export function accessCookieName() {
  return COOKIE;
}

export function freeMessageLimit() {
  return FREE_MESSAGE_LIMIT;
}

export function signAccess(payload: { plan: string; exp: number }) {
  const body = Buffer.from(JSON.stringify(payload)).toString("base64url");
  const sig = createHmac("sha256", secret()).update(body).digest("base64url");
  return `${body}.${sig}`;
}

export function verifyAccess(token: string | undefined | null) {
  if (!token) return null;
  const [body, sig] = token.split(".");
  if (!body || !sig) return null;
  const expected = createHmac("sha256", secret()).update(body).digest("base64url");
  const a = Buffer.from(sig);
  const b = Buffer.from(expected);
  if (a.length !== b.length || !timingSafeEqual(a, b)) return null;
  try {
    const payload = JSON.parse(Buffer.from(body, "base64url").toString("utf8")) as {
      plan: string;
      exp: number;
    };
    if (!payload.exp || Date.now() > payload.exp) return null;
    return payload;
  } catch {
    return null;
  }
}

export function lifetimeAccessToken(plan: string) {
  // 10 years for founding/studio; Pro renewals should re-issue via webhook later.
  const exp = Date.now() + 1000 * 60 * 60 * 24 * 365 * 10;
  return signAccess({ plan, exp });
}
