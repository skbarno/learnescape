import type { Metadata } from "next";
import { LoginView } from "@/components/auth/LoginView";

export const metadata: Metadata = {
  title: "Log In",
  description: "Sign in to your Learnescape student, teacher, or administrator workspace.",
};

export default function LoginPage() {
  return <LoginView />;
}
