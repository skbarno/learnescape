import type { Metadata } from "next";
import { SignupView } from "@/components/auth/SignupView";

export const metadata: Metadata = {
  title: "Get Started",
  description: "Create a free Learnescape student or teacher account.",
};

export default function SignupPage() {
  return <SignupView />;
}
