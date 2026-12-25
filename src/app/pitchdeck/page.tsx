import type { Metadata } from "next";
import { PitchDeckView } from "@/components/congress/PitchDeckView";

export const metadata: Metadata = {
  title: "Pitch Deck",
  description:
    "Keyboard-navigable 10-slide Congress presentation covering problem, adaptive AI engine, competition matrix, unit assumptions, and scalability.",
};

export default function PitchdeckPage() {
  return <PitchDeckView />;
}
