import { PilotEvidenceView } from "@/components/pilot/PilotEvidenceView";

export const metadata = {
  title: "Pilot Evidence & Telemetry Analytics | Learnescape",
  description:
    "Transparent AIBC 2026 pilot validation dashboard separating 40-user owner-reported baseline metrics from live pseudonymous Firestore telemetry and matched assessment records.",
};

export default function PilotEvidencePage() {
  return <PilotEvidenceView />;
}
