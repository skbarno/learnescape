import type { Metadata } from "next";
import { ForgotPasswordView } from "@/components/auth/ForgotPasswordView";

export const metadata: Metadata = {
  title: "Reset Password",
  description: "Recover access to your Learnescape account.",
};

export default function ForgotPasswordPage() {
  return <ForgotPasswordView />;
}
