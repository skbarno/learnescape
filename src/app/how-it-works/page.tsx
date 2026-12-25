import type { Metadata } from "next";
import { HowItWorksView } from "@/components/marketing/HowItWorksView";

export const metadata: Metadata = {
  title: "How It Works",
  description:
    "See how Learnescape transforms chapters into 4 learning chambers ending in handwritten proof verification.",
  openGraph: {
    title: "How It Works | Learnescape",
    description: "From chapter recall and formula puzzles to handwritten khata proof verification.",
  },
};

export default function HowItWorksPage() {
  return <HowItWorksView />;
}
