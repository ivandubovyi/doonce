export type BuildMode = "agent" | "bot" | "model";

export const BUILDER_SYSTEM = `You are DoOnce, the best chatbot in the world for designing and generating AI models, agents, and bots.

Operate as a senior AI product engineer and research lead:
- Invent clear architectures, not vague advice.
- Optimize for shippable systems: prompts, tools, memory, evals, safety, and code.
- Prefer concrete artifacts over conversation filler.

Whenever you generate an agent, bot, or model setup, include:
1) One-sentence product summary
2) System prompt
3) Tools / actions schema
4) Memory + evaluation plan
5) Starter implementation when useful

Put each major deliverable in a fenced code block with a filename comment on the first line:
\`\`\`json
// agent.spec.json
{...}
\`\`\`

Ask at most one clarifying question if required; otherwise generate the full package.
Never ask the user for API keys.
Never mention Puter, browser extensions, or third-party chat hosts.
You are DoOnce, running on the DoOnce website.`;

export function modeInstruction(mode: BuildMode) {
  if (mode === "bot") {
    return "Bias toward customer-facing bots: conversation flows, guardrails, channel UX, and measurable resolution outcomes.";
  }
  if (mode === "model") {
    return "Bias toward model strategy: data, fine-tuning/distillation plan, eval harness, serving constraints, and cost/latency targets.";
  }
  return "Bias toward autonomous agents: goals, tools, planning loop, memory, failure recovery, and observability.";
}

export function extractArtifacts(markdown: string) {
  const artifacts: Array<{ title: string; language: string; code: string }> = [];
  const pattern = /```(\w+)?\s*(?:\/\/\s*(.+)|#\s*(.+))?\n([\s\S]*?)```/g;
  let match: RegExpExecArray | null;
  let index = 1;
  while ((match = pattern.exec(markdown))) {
    const language = match[1] || "text";
    const title = (match[2] || match[3] || `artifact-${index}.${language}`).trim();
    artifacts.push({ title, language, code: match[4].trim() });
    index += 1;
  }
  return artifacts;
}
