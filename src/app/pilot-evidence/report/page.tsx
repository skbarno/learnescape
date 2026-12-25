import { PilotValidationReportView } from "@/components/pilot/PilotValidationReportView";

export const metadata = {
  title: "Pilot Validation Report | Learnescape",
  description:
    "Formal AIBC 2026 Pilot Validation Report with executive summary, engagement rates, adaptive telemetry, limitations, and PDF/CSV export.",
};

export default function PilotValidationReportPage() {
  return <PilotValidationReportView />;
}
