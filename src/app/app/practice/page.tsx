import type { Metadata } from "next";
import { PracticeView } from "@/components/student/PracticeView";

export const metadata: Metadata = {
  title: "Practice",
  description: "Targeted curriculum drills and weak-spot revision missions.",
};

export default function PracticePage() {
  return <PracticeView />;
}
