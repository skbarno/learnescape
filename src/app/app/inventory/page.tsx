import type { Metadata } from "next";
import { InventoryView } from "@/components/student/InventoryView";

export const metadata: Metadata = {
  title: "Inventory",
  description: "View unlocked 3D characters, equipped traits, and rank badges.",
};

export default function InventoryPage() {
  return <InventoryView />;
}
