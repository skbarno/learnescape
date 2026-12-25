import type { Metadata } from "next";
import { DemoView } from "@/components/auth/DemoView";

export const metadata: Metadata = {
  title: "90-Second Guided Judge Demo",
  description:
    "Interactive 90-second AI Teacher judge walkthrough with synthetic demo profile, 4-quadrant Bloom adaptation, OpenStax RAG citations, and live normalized gain.",
};

export default function DemoPage() {
  return <DemoView />;
}
