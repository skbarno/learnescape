import type { Metadata } from "next";
import { MyGamesView } from "@/components/student/MyGamesView";

export const metadata: Metadata = {
  title: "My Games & Uploads",
  description: "Build custom 3D escape games with AI or upload your own study notes.",
};

export default function MyGamesPage() {
  return <MyGamesView />;
}
