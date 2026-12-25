import type { Metadata } from "next";
import { AuditView } from "@/components/congress/AuditView";

export const metadata: Metadata = {
  title: "Live System Audit",
  description:
    "Execute real-time verification checks across Adaptive Policy, Curriculum RAG abstention, PII/injection guardrails, EN/BN parity, and backend proxy health.",
};

export default function AuditPage() {
  return <AuditView />;
}
