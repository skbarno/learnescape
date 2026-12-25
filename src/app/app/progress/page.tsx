import type { Metadata } from "next";
import { ProgressView } from "@/components/student/ProgressView";

export const metadata: Metadata = {
  title: "Progress",
  description: "Track your syllabus mastery, XP progression, and completed missions.",
};

export default function ProgressPage() {
  return <ProgressView />;
}
