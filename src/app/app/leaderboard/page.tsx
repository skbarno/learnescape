import type { Metadata } from "next";
import { LeaderboardView } from "@/components/student/LeaderboardView";

export const metadata: Metadata = {
  title: "Leaderboard",
  description: "View class rankings, syllabus mastery percentages, and scholar XP.",
};

export default function LeaderboardPage() {
  return <LeaderboardView />;
}
