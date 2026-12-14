"use client";

import React from "react";
import {
  Layers,
  Database,
  ShieldCheck,
  Cpu,
  Tv,
  Presentation,
  CheckCircle,
  UserCheck,
  Lock,
} from "lucide-react";

export const CONGRESS_ROUTES = [
  { href: "/app", icon: Layers, labelEn: "Main App (/app)", labelBn: "মূল অ্যাপ (/app)" },
  { href: "/demo-user", icon: UserCheck, labelEn: "Demo Student (/demo-user)", labelBn: "ডেমো শিক্ষার্থী (/demo-user)" },
  { href: "/demo-admin", icon: Lock, labelEn: "Demo Admin (/demo-admin)", labelBn: "ডেমো অ্যাডমিন (/demo-admin)" },
  { href: "/admin", icon: Lock, labelEn: "Super Admin (/admin)", labelBn: "সুপার অ্যাডমিন (/admin)" },
  { href: "/data", icon: Database, labelEn: "Data Architecture (/data)", labelBn: "ডাটা পাইপলাইন (/data)" },
  { href: "/security", icon: ShieldCheck, labelEn: "Security & Privacy (/security)", labelBn: "নিরাপত্তা (/security)" },
  { href: "/architecture", icon: Cpu, labelEn: "System Architecture (/architecture)", labelBn: "সিস্টেম স্থাপত্য (/architecture)" },
  { href: "/presentation", icon: Tv, labelEn: "Presentation (/presentation)", labelBn: "প্রেজেন্টেশন (/presentation)" },
  { href: "/pitchdeck", icon: Presentation, labelEn: "Pitch Deck (/pitchdeck)", labelBn: "পিচ ডেক (/pitchdeck)" },
  { href: "/audit", icon: CheckCircle, labelEn: "Audit Report (/audit)", labelBn: "অডিট রিপোর্ট (/audit)" },
];

export const CongressHub: React.FC = () => {
  // Links are organized cleanly inside the Footer to keep the top navigation uncluttered.
  return null;
};
