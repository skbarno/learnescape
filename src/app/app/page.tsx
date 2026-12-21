import type { Metadata } from "next";
import { StudentDashboardView } from "@/components/student/StudentDashboardView";

export const metadata: Metadata = {
  title: "Student Dashboard",
  description: "Your daily tasks, coins, level progress, recommended topics, and 3D chapter missions.",
};

export default function StudentDashboardPage() {
  return <StudentDashboardView />;
}
