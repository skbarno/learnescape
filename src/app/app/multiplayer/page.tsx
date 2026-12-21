import type { Metadata } from "next";
import { MultiplayerView } from "@/components/student/MultiplayerView";

export const metadata: Metadata = {
  title: "Multiplayer Lobby",
  description: "Join or host a 6-digit Co-Op or 1v1 curriculum escape match.",
};

export default function MultiplayerPage() {
  return <MultiplayerView />;
}
