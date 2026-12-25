import type { Metadata } from "next";
import { LegalView } from "@/components/marketing/LegalView";

export const metadata: Metadata = {
  title: "Privacy Policy",
  description: "Student privacy protections, pseudonymous handles, and upload handling on Learnescape.",
};

export default function PrivacyPage() {
  return <LegalView type="privacy" />;
}
