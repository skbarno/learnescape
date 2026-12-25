import type { Metadata } from "next";
import { ArchitectureView } from "@/components/congress/ArchitectureView";

export const metadata: Metadata = {
  title: "System & AI Architecture",
  description:
    "Technical breakdown of Learnescape's 9-agent pipeline, 4-quadrant Bloom + latency adaptation policy, RAG retrieval, MCP tool contracts, and server proxy.",
};

export default function ArchitecturePage() {
  return <ArchitectureView />;
}
