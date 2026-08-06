import {
  convertToModelMessages,
  createUIMessageStreamResponse,
  createUIMessageStream,
  streamText,
  toUIMessageStream,
  type UIMessage,
} from "ai";
import { BUILDER_SYSTEM, modeInstruction, type BuildMode } from "@/lib/builder";
import { pickDemo } from "@/lib/demos";

export const maxDuration = 60;

function lastUserText(messages: UIMessage[]) {
  for (let i = messages.length - 1; i >= 0; i -= 1) {
    const message = messages[i];
    if (message.role !== "user") continue;
    return message.parts
      .filter((part): part is { type: "text"; text: string } => part.type === "text")
      .map((part) => part.text)
      .join("\n");
  }
  return "";
}

export async function POST(req: Request) {
  const {
    messages,
    mode = "agent",
  }: {
    messages: UIMessage[];
    mode?: BuildMode;
  } = await req.json();

  const aiReady = Boolean(
    process.env.AI_GATEWAY_API_KEY || process.env.VERCEL_OIDC_TOKEN
  );

  if (!aiReady) {
    const demo = pickDemo(lastUserText(messages));
    const text = `${demo.reply}

---
_Demo pack ("${demo.title}") — live model routing unlocks when AI_GATEWAY_API_KEY is set. Artifacts above are still downloadable._`;

    const stream = createUIMessageStream({
      execute: ({ writer }) => {
        const id = crypto.randomUUID();
        writer.write({ type: "text-start", id });
        writer.write({ type: "text-delta", id, delta: text });
        writer.write({ type: "text-end", id });
      },
    });

    return createUIMessageStreamResponse({ stream });
  }

  const model = process.env.DOONCE_MODEL || "anthropic/claude-sonnet-4.6";

  const result = streamText({
    model,
    system: `${BUILDER_SYSTEM}\n\n${modeInstruction(mode)}`,
    messages: await convertToModelMessages(messages),
    temperature: 0.4,
  });

  return createUIMessageStreamResponse({
    stream: toUIMessageStream({ stream: result.stream }),
  });
}
