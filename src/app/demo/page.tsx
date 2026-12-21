import type { Metadata } from "next";
import { DemoView } from "@/components/auth/DemoView";

export const metadata: Metadata = {
  title: "Demo Workspaces",
  description: "Explore Learnescape with pre-populated demo accounts for Student, Teacher, and Admin roles.",
};

export default function DemoPage() {
  return <DemoView />;
}
