import type { Metadata } from "next";
import { ArenaHubView } from "@/components/student/ArenaHubView";

export const metadata: Metadata = {
  title: "3D Arena Hub",
  description: "Select a curriculum chapter and launch any 3D learning arena.",
};

export default function ArenaHubPage() {
  return <ArenaHubView />;
}
