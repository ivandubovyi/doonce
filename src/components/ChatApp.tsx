"use client";

import { useChat } from "@ai-sdk/react";
import { DefaultChatTransport, type UIMessage } from "ai";
import { ArrowUp, Copy, Download, LoaderCircle, Sparkles } from "lucide-react";
import Link from "next/link";
import { FormEvent, useEffect, useMemo, useRef, useState } from "react";
import { extractArtifacts, type BuildMode } from "@/lib/builder";
import { FREE_MESSAGE_LIMIT } from "@/lib/pricing";

const FREE_KEY = "doonce_free_used";

const starters = [
  "Build a research agent that summarizes any URL",
  "Design a support bot for a Shopify store",
  "Propose a fine-tuning plan for a coding model",
  "Create a multi-agent sales outreach crew",
];

function messageText(message: UIMessage) {
  return message.parts
    .filter((part): part is { type: "text"; text: string } => part.type === "text")
    .map((part) => part.text)
    .join("");
}

export function ChatApp() {
  const [input, setInput] = useState("");
  const [mode, setMode] = useState<BuildMode>("agent");
  const [activeArtifact, setActiveArtifact] = useState(0);
  const [entitled, setEntitled] = useState(false);
  const [freeUsed, setFreeUsed] = useState(0);
  const endRef = useRef<HTMLDivElement>(null);
  const modeRef = useRef(mode);
  modeRef.current = mode;
  const freeLeft = Math.max(0, FREE_MESSAGE_LIMIT - freeUsed);
  const blocked = !entitled && freeLeft <= 0;

  const { messages, sendMessage, status, error } = useChat({
    messages: [
      {
        id: "welcome",
        role: "assistant",
        parts: [
          {
            type: "text",
            text: "I'm DoOnce — the chatbot for generating AI models, agents, and bots.\n\nDescribe what you want to build. I'll return specs, system prompts, tool schemas, and starter code you can download.",
          },
        ],
      },
    ],
    transport: new DefaultChatTransport({
      api: "/api/chat",
    }),
  });

  const busy = status === "submitted" || status === "streaming";

  const latestAssistant = [...messages]
    .reverse()
    .find((message) => message.role === "assistant");
  const artifacts = useMemo(
    () => (latestAssistant ? extractArtifacts(messageText(latestAssistant)) : []),
    [latestAssistant]
  );

  useEffect(() => {
    endRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [messages, busy]);

  useEffect(() => {
    setActiveArtifact(0);
  }, [latestAssistant?.id]);

  useEffect(() => {
    const used = Number(localStorage.getItem(FREE_KEY) || "0");
    setFreeUsed(Number.isFinite(used) ? used : 0);
    void fetch("/api/access")
      .then((res) => res.json())
      .then((data: { entitled?: boolean }) => setEntitled(Boolean(data.entitled)))
      .catch(() => setEntitled(false));
  }, []);

  function send(text: string) {
    const trimmed = text.trim();
    if (!trimmed || busy || blocked) return;
    if (!entitled) {
      const next = freeUsed + 1;
      localStorage.setItem(FREE_KEY, String(next));
      setFreeUsed(next);
    }
    setInput("");
    void sendMessage({ text: trimmed }, { body: { mode: modeRef.current } });
  }

  function onSubmit(event: FormEvent) {
    event.preventDefault();
    send(input);
  }

  const current = artifacts[activeArtifact];

  return (
    <div className="chat-app">
      <header className="chat-top">
        <Link className="logo" href="/">
          <span className="logo-mark" aria-hidden="true" />
          DoOnce
        </Link>
        <div className="chat-top-right">
          <div className="mode-row chat-modes">
            {(["agent", "bot", "model"] as const).map((value) => (
              <button
                key={value}
                type="button"
                className={mode === value ? "active" : undefined}
                onClick={() => setMode(value)}
              >
                {value}
              </button>
            ))}
          </div>
          {!entitled ? (
            <Link className="btn btn-primary chat-upgrade" href="/pricing">
              {blocked ? "Unlock unlimited" : `${freeLeft} free left`}
            </Link>
          ) : (
            <span className="pro-badge">Pro</span>
          )}
        </div>
      </header>

      <main className="chat-shell">
        <section className="builder-grid">
          <div className="chat-panel">
            <div className="chat-log" aria-live="polite">
              {messages.map((message) => (
                <div key={message.id} className={`bubble ${message.role}`}>
                  <p>{messageText(message)}</p>
                </div>
              ))}
              {busy ? (
                <div className="bubble assistant pending">
                  <LoaderCircle className="spin" size={16} />
                  Generating…
                </div>
              ) : null}
              {error ? (
                <div className="bubble assistant error">
                  <p>{error.message || "Something went wrong. Try again."}</p>
                </div>
              ) : null}
              {blocked ? (
                <div className="bubble assistant">
                  <p>
                    Free generations used. Unlock Pro, Founding, or Studio to keep building — that
                    is how DoOnce makes real revenue.
                  </p>
                  <p style={{ marginTop: 12 }}>
                    <Link className="btn btn-primary" href="/pricing">
                      View pricing
                    </Link>
                  </p>
                </div>
              ) : null}
              <div ref={endRef} />
            </div>

            <div className="starter-row">
              {starters.map((starter) => (
                <button
                  key={starter}
                  type="button"
                  onClick={() => send(starter)}
                  disabled={busy || blocked}
                >
                  {starter}
                </button>
              ))}
            </div>

            <form className="composer" onSubmit={onSubmit}>
              <input
                value={input}
                onChange={(event) => setInput(event.target.value)}
                placeholder="Describe the agent, bot, or model to build…"
                disabled={busy || blocked}
                aria-label="Message"
              />
              <button type="submit" disabled={busy || blocked || !input.trim()} aria-label="Send">
                <ArrowUp size={18} />
              </button>
            </form>
            <p className="powered">
              <Sparkles size={12} />
              Runs on DoOnce — no API keys for you to paste
            </p>
          </div>

          <aside className="artifact-panel">
            <div className="artifact-head">
              <div>
                <p className="panel-label">Artifacts</p>
                <h2>{current?.title || "Waiting for output"}</h2>
              </div>
              {current ? (
                <div className="artifact-actions">
                  <button
                    type="button"
                    aria-label="Copy"
                    onClick={() => navigator.clipboard.writeText(current.code)}
                  >
                    <Copy size={14} />
                  </button>
                  <button
                    type="button"
                    aria-label="Download"
                    onClick={() => {
                      const blob = new Blob([current.code], { type: "text/plain" });
                      const url = URL.createObjectURL(blob);
                      const a = document.createElement("a");
                      a.href = url;
                      a.download = current.title;
                      a.click();
                      URL.revokeObjectURL(url);
                    }}
                  >
                    <Download size={14} />
                  </button>
                </div>
              ) : null}
            </div>

            {artifacts.length > 1 ? (
              <div className="artifact-tabs">
                {artifacts.map((artifact, index) => (
                  <button
                    key={`${artifact.title}-${index}`}
                    type="button"
                    className={index === activeArtifact ? "active" : undefined}
                    onClick={() => setActiveArtifact(index)}
                  >
                    {artifact.title}
                  </button>
                ))}
              </div>
            ) : null}

            {current ? (
              <pre>
                <code>{current.code}</code>
              </pre>
            ) : (
              <div className="artifact-empty">
                Specs, prompts, schemas, and code appear here as soon as DoOnce generates them.
              </div>
            )}
          </aside>
        </section>
      </main>
    </div>
  );
}
