import type { Metadata } from "next";
import { Manrope } from "next/font/google";
import "./globals.css";

const body = Manrope({
  variable: "--font-body",
  subsets: ["latin"],
  weight: ["400", "500", "600", "700", "800"],
});

export const metadata: Metadata = {
  title: "DoOnce — The chatbot for AI models, agents, and bots",
  description:
    "Generate production-ready AI agents, bots, and model plans by chat. Runs on DoOnce — no keys for users to paste.",
  openGraph: {
    title: "DoOnce — The chatbot for AI models, agents, and bots",
    description:
      "Describe what to build. Get specs, prompts, tools, and starter code on doonce.",
    type: "website",
  },
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en" className={`${body.variable} h-full`}>
      <body className="min-h-full antialiased">{children}</body>
    </html>
  );
}
