import type { Metadata } from "next";
import { LeaderboardView } from "@/components/student/LeaderboardView";

export const metadata: Metadata = {
  title: "Leaderboard",
  description: "Bangladesh class-wide leaderboard ranked by syllabus mastery and escape XP.",
};

export default function LeaderboardPage() {
  return <LeaderboardView />;
}
