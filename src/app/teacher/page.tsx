import type { Metadata } from "next";
import { TeacherWorkspaceView } from "@/components/teacher/TeacherWorkspaceView";

export const metadata: Metadata = {
  title: "Teacher Workspace",
  description: "Manage batches, assign 3D chapter missions, inspect handwritten khata proofs, and export reports.",
};

export default function TeacherPage() {
  return <TeacherWorkspaceView />;
}
