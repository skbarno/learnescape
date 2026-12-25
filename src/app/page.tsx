import type { Metadata } from "next";
import { HomeView } from "@/components/marketing/HomeView";

export const metadata: Metadata = {
  title: "Learnescape - Turn Textbook Chapters Into 3D Escape Missions",
  description:
    "Master school subjects (Class 1-12) or uploaded books through interactive 3D escape games, 4-quadrant adaptive AI tutoring, Bangla voice coaching, and handwritten khata verification.",
  openGraph: {
    title: "Learnescape - Interactive 3D Adaptive AI Learning Platform",
    description:
      "Convert any textbook chapter or uploaded PDF into a playable 3D escape mission powered by an adaptive bilingual AI teacher.",
  },
};

const SOFTWARE_JSON_LD = {
  "@context": "https://schema.org",
  "@type": "SoftwareApplication",
  name: "Learnescape",
  applicationCategory: "EducationalApplication",
  operatingSystem: "Web",
  url: "https://learnescape.web.app",
  author: {
    "@type": "Organization",
    name: "Nexment Global",
    email: "contactsandipta@gmail.com",
  },
  description:
    "Adaptive bilingual (Bangla & English) AI Teacher that turns Class 1-12 textbooks and uploaded PDFs into 3D multiplayer escape rooms with RAG-grounded citations, 4-quadrant Bloom + latency difficulty adaptation, and handwritten khata vision grading.",
  featureList: [
    "9 single-responsibility AI agents",
    "4-quadrant Bloom's Taxonomy + response latency adaptation",
    "Curriculum RAG with 0.14 similarity abstention threshold",
    "Custom PDF/Image/Prompt to 5-station 3D Escape Game generator",
    "Bangla human-native Sathi voice guide (Gemini TTS)",
    "Pre-Test vs Post-Test normalized gain tracking",
  ],
};

export default function HomePage() {
  return (
    <>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(SOFTWARE_JSON_LD) }}
      />
      <HomeView />
    </>
  );
}
