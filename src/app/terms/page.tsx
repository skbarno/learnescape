import type { Metadata } from "next";
import { LegalView } from "@/components/marketing/LegalView";

export const metadata: Metadata = {
  title: "Terms of Service",
  description: "Terms of educational use and acceptable conduct on Learnescape.",
};

export default function TermsPage() {
  return <LegalView type="terms" />;
}
