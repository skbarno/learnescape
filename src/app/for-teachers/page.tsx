import type { Metadata } from "next";
import { ForTeachersView } from "@/components/marketing/ForTeachersView";

export const metadata: Metadata = {
  title: "For Teachers & Institutions",
  description:
    "Manage student batches, assign 3D chapter missions, inspect handwritten khata proofs, and export CSV reports.",
};

export default function ForTeachersPage() {
  return <ForTeachersView />;
}
