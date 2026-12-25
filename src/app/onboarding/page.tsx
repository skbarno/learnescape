import type { Metadata } from "next";
import { OnboardingView } from "@/components/auth/OnboardingView";

export const metadata: Metadata = {
  title: "Account Setup",
  description: "Choose your language, class level, and starter 3D character.",
};

export default function OnboardingPage() {
  return <OnboardingView />;
}
