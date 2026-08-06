import type { Metadata } from "next";
import { PricingPage } from "@/components/PricingPage";

export const metadata: Metadata = {
  title: "Pricing — DoOnce",
  description: "Pro, Founding, and Studio plans for DoOnce chat.",
};

export default function Page() {
  return <PricingPage />;
}
