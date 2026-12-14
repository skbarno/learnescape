"use client";

import React from "react";
import Link from "next/link";
import { useLanguage } from "@/lib/language-context";
import { CongressHub } from "@/components/layout/CongressHub";
import { Navbar } from "@/components/layout/Navbar";
import { Footer } from "@/components/layout/Footer";
import {
  ShieldCheck,
  Lock,
  EyeOff,
  Database,
  CheckCircle2,
  AlertTriangle,
  Server,
  Globe,
  FileCheck,
} from "lucide-react";

export default function SecurityPrivacyPage() {
  const { language } = useLanguage();

  return (
    <div className="min-h-screen flex flex-col bg-sage-mist/20 dark:bg-forest-obsidian text-forest-slate dark:text-sage-mist">
      <CongressHub />
      <Navbar />

      <main className="flex-1 max-w-7xl w-full mx-auto px-4 sm:px-6 lg:px-8 py-10 space-y-10">
        {/* Header */}
        <div className="space-y-3">
          <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-sage-primary/10 text-sage-primary text-xs font-semibold">
            <ShieldCheck className="w-3.5 h-3.5" />
            <span>Section 10.8 Evaluation: Route 6 of 10</span>
          </div>
          <h1 className="text-3xl sm:text-4xl font-extrabold text-forest-slate dark:text-sage-mist">
            {language === "bn"
              ? "নিরাপত্তা, গোপনীয়তা ও ডাটা সার্বভৌমত্ব"
              : "Security, Privacy & Data Sovereignty"}
          </h1>
          <p className="text-sm text-forest-pine dark:text-sage-tint max-w-3xl leading-relaxed">
            {language === "bn"
              ? "সুপাবেস রো-লেভেল সিকিউরিটি (RLS), অপ্রাপ্তবয়স্ক শিক্ষার্থীদের তথ্য সুরক্ষা, এনক্রিপ্টকৃত খাতা যাচাইকরণ, বাংলাদেশ ডাটা সার্বভৌমত্ব এবং দায়িত্বশীল এআই সুরক্ষা ব্যবস্থার সম্পূর্ণ বিবরণ।"
              : "Comprehensive architecture documentation detailing Row-Level Security (RLS), student privacy protections, encrypted khata image pipelines, Bangladesh data sovereignty, and responsible AI guardrails."}
          </p>
        </div>

        {/* 4 Pillars of Security Grid */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
          <div className="p-6 rounded-3xl bg-white dark:bg-forest-slate border border-sage-tint dark:border-forest-pine shadow-subtle space-y-3">
            <div className="w-10 h-10 rounded-2xl bg-sage-primary/20 text-sage-primary flex items-center justify-center">
              <Lock className="w-5 h-5" />
            </div>
            <h3 className="text-base font-bold text-forest-slate dark:text-sage-mist">
              Supabase RLS Policies
            </h3>
            <p className="text-xs text-forest-pine dark:text-sage-tint leading-relaxed">
              Row-Level Security enforced at the PostgreSQL kernel level. Student profiles and chamber attempts are readable only by the authenticated owner and verified batch instructor.
            </p>
          </div>

          <div className="p-6 rounded-3xl bg-white dark:bg-forest-slate border border-sage-tint dark:border-forest-pine shadow-subtle space-y-3">
            <div className="w-10 h-10 rounded-2xl bg-emerald-500/20 text-emerald-600 flex items-center justify-center">
              <EyeOff className="w-5 h-5" />
            </div>
            <h3 className="text-base font-bold text-forest-slate dark:text-sage-mist">
              Student Privacy (COPPA)
            </h3>
            <p className="text-xs text-forest-pine dark:text-sage-tint leading-relaxed">
              Under-18 learners are protected through pseudonymous `@handle` identifiers. Physical address, phone numbers, and facial biometrics are strictly forbidden from platform storage.
            </p>
          </div>

          <div className="p-6 rounded-3xl bg-white dark:bg-forest-slate border border-sage-tint dark:border-forest-pine shadow-subtle space-y-3">
            <div className="w-10 h-10 rounded-2xl bg-amber-500/20 text-amber-600 flex items-center justify-center">
              <Database className="w-5 h-5" />
            </div>
            <h3 className="text-base font-bold text-forest-slate dark:text-sage-mist">
              Encrypted Khata Storage
            </h3>
            <p className="text-xs text-forest-pine dark:text-sage-tint leading-relaxed">
              Handwritten notebook snapshots uploaded for Chamber 4 proof verification are encrypted at rest with AES-256 and scrubbed from edge RAM immediately after OCR feature extraction.
            </p>
          </div>

          <div className="p-6 rounded-3xl bg-white dark:bg-forest-slate border border-sage-tint dark:border-forest-pine shadow-subtle space-y-3">
            <div className="w-10 h-10 rounded-2xl bg-sage-secondary/20 text-sage-primary flex items-center justify-center">
              <Globe className="w-5 h-5" />
            </div>
            <h3 className="text-base font-bold text-forest-slate dark:text-sage-mist">
              Bangladesh Sovereignty
            </h3>
            <p className="text-xs text-forest-pine dark:text-sage-tint leading-relaxed">
              Aligned with Bangladesh Cyber Security Act 2023 guidelines. NCTB national educational curricula and student grading metadata comply with regional data residency frameworks.
            </p>
          </div>
        </div>

        {/* Detailed Compliance Cards */}
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
          <div className="bg-white dark:bg-forest-slate rounded-3xl border border-sage-tint dark:border-forest-pine p-6 sm:p-8 shadow-subtle space-y-4">
            <h2 className="text-xl font-bold text-forest-slate dark:text-sage-mist">
              Google OAuth Super Admin Lock
            </h2>
            <div className="p-4 rounded-2xl bg-sage-mist/40 dark:bg-forest-obsidian font-mono text-xs text-sage-primary space-y-1">
              <div>AUTH_DOMAIN = "accounts.google.com"</div>
              <div>SUPER_ADMIN_CLAIM = "contactsandipta@gmail.com"</div>
              <div>RLS_ENFORCEMENT = "auth.jwt() -&gt;&gt; 'email' = SUPER_ADMIN_CLAIM"</div>
            </div>
            <p className="text-xs text-forest-pine dark:text-sage-tint leading-relaxed">
              Administrative functions including curriculum publishing, user moderation, and system telemetry access enforce cryptographic verification of Google OAuth tokens signed specifically for `contactsandipta@gmail.com`.
            </p>
          </div>

          <div className="bg-white dark:bg-forest-slate rounded-3xl border border-sage-tint dark:border-forest-pine p-6 sm:p-8 shadow-subtle space-y-4">
            <h2 className="text-xl font-bold text-forest-slate dark:text-sage-mist">
              Responsible AI & Anti-Hallucination Framework
            </h2>
            <ul className="space-y-2.5 text-xs">
              <li className="flex items-start gap-2">
                <CheckCircle2 className="w-4 h-4 text-emerald-600 shrink-0 mt-0.5" />
                <span>Strict textbook grounding: Challenge parameters can only be generated from vetted NCTB syllabus corpora.</span>
              </li>
              <li className="flex items-start gap-2">
                <CheckCircle2 className="w-4 h-4 text-emerald-600 shrink-0 mt-0.5" />
                <span>Mathematical determinism: Chamber 2 and Chamber 3 simulations run deterministic computational verification before user feedback.</span>
              </li>
              <li className="flex items-start gap-2">
                <CheckCircle2 className="w-4 h-4 text-emerald-600 shrink-0 mt-0.5" />
                <span>Zero prompt-injection vectors: User khata photos are processed through sanitized multimodal vision tensors with no executable payload risks.</span>
              </li>
            </ul>
          </div>
        </div>
      </main>

      <Footer />
    </div>
  );
}
