import type { Metadata } from "next";
import { PresentationView } from "@/components/congress/PresentationView";

export const metadata: Metadata = {
  title: "Executive Presentation",
  description:
    "Business viability, competitor differentiation matrix, unit-economics assumptions, and scalability roadmap for International AI Builders Congress 2026.",
};

export default function PresentationPage() {
  return <PresentationView />;
}
