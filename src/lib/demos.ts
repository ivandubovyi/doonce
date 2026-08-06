export const DEMO_PACKS: Record<
  string,
  { title: string; reply: string }
> = {
  research: {
    title: "URL research agent",
    reply: `One-sentence summary: A tool-using research agent that fetches a URL, extracts claims, and returns a cited brief.

\`\`\`markdown
// system-prompt.md
You are ResearchBrief, an agent that turns any URL into a decision-ready brief.
Rules:
- Prefer primary sources on the page.
- Separate facts, claims, and opinions.
- Flag uncertainty explicitly.
- Never invent citations.
Output sections: Snapshot, Key facts, Claims to verify, Risks, Recommended next actions.
\`\`\`

\`\`\`json
// tools.schema.json
{
  "tools": [
    {
      "name": "fetch_url",
      "description": "Fetch page text for a URL",
      "parameters": { "url": "string" }
    },
    {
      "name": "extract_claims",
      "description": "Extract factual claims with anchors",
      "parameters": { "text": "string", "max_claims": "number" }
    },
    {
      "name": "write_brief",
      "description": "Compose the final brief",
      "parameters": { "claims": "array", "audience": "string" }
    }
  ]
}
\`\`\`

\`\`\`typescript
// agent.loop.ts
type Step = { tool: string; input: unknown; output?: unknown };

export async function runResearchAgent(url: string, runTool: Function) {
  const page = await runTool("fetch_url", { url });
  const claims = await runTool("extract_claims", { text: page, max_claims: 12 });
  return runTool("write_brief", { claims, audience: "founder" });
}
\`\`\`

\`\`\`markdown
// evals.md
1) Citation fidelity: every fact maps to page text
2) Hallucination rate < 2% on 20 fixture URLs
3) Latency p95 < 25s
4) User rates "useful for a decision" >= 4/5
\`\`\`
`,
  },
  support: {
    title: "Shopify support bot",
    reply: `One-sentence summary: A guarded Shopify support bot that resolves order and shipping questions before escalating.

\`\`\`markdown
// system-prompt.md
You are ShopCare. Help customers with orders, shipping, returns, and product fit.
Never invent tracking numbers or policies.
If policy or order data is missing, ask one clarifying question or escalate.
Tone: calm, concise, human.
\`\`\`

\`\`\`json
// tools.schema.json
{
  "tools": [
    { "name": "lookup_order", "parameters": { "email": "string", "order_id": "string" } },
    { "name": "get_policy", "parameters": { "topic": "string" } },
    { "name": "create_ticket", "parameters": { "summary": "string", "priority": "string" } }
  ]
}
\`\`\`

\`\`\`yaml
# conversation.flows.yaml
intents:
  - track_order
  - start_return
  - product_question
escalation:
  when: [refund_over_policy, angry_customer, missing_order]
\`\`\`
`,
  },
  model: {
    title: "coding model fine-tune plan",
    reply: `One-sentence summary: A practical fine-tune plan for a coding assistant focused on your internal codebase style.

\`\`\`markdown
// model-plan.md
Objective: improve completion acceptance on internal repos without hurting general coding.
Base: strong open instruct model
Data: 8–20k high-quality (prompt, completion) pairs from reviewed PRs
Negatives: rejected suggestions + buggy diffs
Eval: HumanEval-style internal suite + style rubric + security lint
Serving: 1xA10 or equivalent, target p95 < 1.2s for 1k tokens
\`\`\`

\`\`\`json
// dataset.spec.json
{
  "format": "jsonl",
  "fields": ["instruction", "input", "output", "repo", "language"],
  "filters": ["no secrets", "tests pass", "reviewed by human"]
}
\`\`\`

\`\`\`python
# eval_harness.py
# Compare base vs candidate on: compile rate, test pass, style score, toxic/insecure diffs
\`\`\`
`,
  },
};

export function pickDemo(userText: string) {
  const t = userText.toLowerCase();
  if (t.includes("shop") || t.includes("support") || t.includes("bot")) {
    return DEMO_PACKS.support;
  }
  if (t.includes("fine") || t.includes("model") || t.includes("train")) {
    return DEMO_PACKS.model;
  }
  return DEMO_PACKS.research;
}
