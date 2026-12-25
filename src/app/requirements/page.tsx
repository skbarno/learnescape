import type { Metadata } from "next";
import { RequirementsView } from "@/components/congress/RequirementsView";

export const metadata: Metadata = {
  title: "Requirements Traceability",
  description:
    "Interactive judge traceability matrix mapping every AI Teacher specification item to features, routes, status, and 30-second verification steps.",
};

export default function RequirementsPage() {
  return <RequirementsView />;
}
