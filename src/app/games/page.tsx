import type { Metadata } from "next";
import { GamesView } from "@/components/marketing/GamesView";

export const metadata: Metadata = {
  title: "3D Arenas & Games",
  description:
    "Explore Learnescape 3D escape arenas across Physics, Chemistry, Higher Math, and History.",
  openGraph: {
    title: "3D Arenas & Games | Learnescape",
    description: "Four playable 3D subject arenas with 4 sequential mastery chambers.",
  },
};

export default function GamesPage() {
  return <GamesView />;
}
