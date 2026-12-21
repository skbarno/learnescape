import type { Metadata } from "next";
import { HomeView } from "@/components/marketing/HomeView";

export const metadata: Metadata = {
  title: "Learnescape - Turn Textbook Chapters Into 3D Escape Missions",
  description:
    "Master school subjects through interactive 3D arenas, adaptive AI tutoring, and handwritten khata proof verification.",
  openGraph: {
    title: "Learnescape - Interactive 3D Learning Platform",
    description:
      "Master textbooks in playable 3D escape arenas with adaptive AI tutoring.",
  },
};

export default function HomePage() {
  return <HomeView />;
}
