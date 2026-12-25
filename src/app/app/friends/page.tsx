import type { Metadata } from "next";
import { FriendsView } from "@/components/student/FriendsView";

export const metadata: Metadata = {
  title: "Friends & Multiplayer",
  description: "Add classmates by username, queue for Race or Co-Op escape matches.",
};

export default function FriendsPage() {
  return <FriendsView />;
}
