import type { Metadata } from "next";
import { ArmoryView } from "@/components/student/ArmoryView";

export const metadata: Metadata = {
  title: "Character Vault",
  description: "Preview 3D characters, unlock heroes with coins, and equip them for matches.",
};

export default function ArmoryPage() {
  return <ArmoryView />;
}
