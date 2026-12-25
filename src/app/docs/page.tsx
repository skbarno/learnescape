import type { Metadata } from "next";
import { DocsHubView } from "@/components/docs/DocsHubView";

export const metadata: Metadata = {
  title: "Documentation, YC Pitch Deck & Technical Whitepaper | Learnescape",
  description:
    "Official Learnescape technical whitepaper, YC-style pitch deck, $100M scale business model assumptions, 9-agent architecture, 5 MCP servers, and AIBC 2026 Challenge 3.1 (AI Teacher) evidence.",
};

export default function DocsPage() {
  return <DocsHubView />;
}
