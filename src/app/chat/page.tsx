import type { Metadata } from "next";
import { ChatApp } from "@/components/ChatApp";

export const metadata: Metadata = {
  title: "Chat — DoOnce",
  description: "Generate AI agents, bots, and model plans in DoOnce chat.",
};

export default function ChatPage() {
  return <ChatApp />;
}
