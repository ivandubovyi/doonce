"use client";

import Link from "next/link";
import { useSearchParams } from "next/navigation";
import { Suspense, useEffect, useState } from "react";

function SuccessInner() {
  const params = useSearchParams();
  const sessionId = params.get("session_id");
  const [status, setStatus] = useState<"loading" | "ok" | "error">("loading");
  const [message, setMessage] = useState("Confirming payment…");

  useEffect(() => {
    if (!sessionId) {
      setStatus("error");
      setMessage("Missing checkout session.");
      return;
    }
    void (async () => {
      try {
        const res = await fetch("/api/access", {
          method: "POST",
          headers: { "content-type": "application/json" },
          body: JSON.stringify({ sessionId }),
        });
        const data = (await res.json()) as { error?: string; plan?: string };
        if (!res.ok) throw new Error(data.error || "Could not unlock access.");
        setStatus("ok");
        setMessage(`Payment confirmed. ${data.plan || "Pro"} access unlocked.`);
      } catch (err) {
        setStatus("error");
        setMessage(err instanceof Error ? err.message : "Unlock failed.");
      }
    })();
  }, [sessionId]);

  return (
    <main className="legal-page">
      <Link className="logo" href="/">
        <span className="logo-mark" aria-hidden="true" />
        DoOnce
      </Link>
      <article>
        <span className="overline">CHECKOUT</span>
        <h1>{status === "ok" ? "You're in." : status === "error" ? "Almost there." : "Confirming…"}</h1>
        <p>{message}</p>
        {status === "ok" ? (
          <p style={{ marginTop: 24 }}>
            <Link className="btn btn-primary" href="/chat">
              Open chat
            </Link>
          </p>
        ) : null}
      </article>
    </main>
  );
}

export default function SuccessPage() {
  return (
    <Suspense fallback={<main className="legal-page"><p>Loading…</p></main>}>
      <SuccessInner />
    </Suspense>
  );
}
