import type { Metadata } from "next";
import { DocsHubView } from "@/components/docs/DocsHubView";

export const metadata: Metadata = {
  title: "Documentation",
  description: "Technical architecture, data grounding pipeline, security controls, and platform specifications.",
};

export default function DocsPage() {
  return <DocsHubView />;
}
