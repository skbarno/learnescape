import type { Metadata } from "next";
import { SecurityView } from "@/components/congress/SecurityView";

export const metadata: Metadata = {
  title: "Security, Privacy & Responsible AI",
  description:
    "Truthful documentation of implemented guardrails, PII redaction, bilingual fairness checks, data portability, and backend provisioning status.",
};

export default function SecurityPage() {
  return <SecurityView />;
}
