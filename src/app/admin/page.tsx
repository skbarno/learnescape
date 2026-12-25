import type { Metadata } from "next";
import { AdminWorkspaceView } from "@/components/admin/AdminWorkspaceView";

export const metadata: Metadata = {
  title: "System Administration",
  description: "Curriculum CMS for Class 1-12, role governance, and system controls.",
};

export default function AdminPage() {
  return <AdminWorkspaceView />;
}
