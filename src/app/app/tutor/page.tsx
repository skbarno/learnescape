import type { Metadata } from "next";
import { TutorView } from "@/components/student/TutorView";

export const metadata: Metadata = {
  title: "AI Tutor Studio",
  description: "Adaptive Bloom RAG tutoring, visual math analysis, voice explanations, and Socratic learning.",
};

export default function TutorPage() {
  return <TutorView />;
}
