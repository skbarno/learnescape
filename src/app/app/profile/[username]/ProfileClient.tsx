"use client";

import React from "react";
import Link from "next/link";
import { useLanguage } from "@/lib/language-context";
import { DEMO_STUDENT } from "@/lib/auth-context";
import { ScholarCard } from "@/components/profile/ScholarCard";
import { CongressHub } from "@/components/layout/CongressHub";
import { Navbar } from "@/components/layout/Navbar";
import { Footer } from "@/components/layout/Footer";
import { ArrowLeft, Shield, Trophy, CheckCircle2 } from "lucide-react";

export function ProfileClient({ username }: { username: string }) {
  const { language } = useLanguage();

  const profile = {
    ...DEMO_STUDENT,
    username: username,
  };

  return (
    <div className="min-h-screen flex flex-col bg-sage-mist/20 dark:bg-forest-obsidian text-forest-slate dark:text-sage-mist">
      <CongressHub />
      <Navbar />

      <main className="flex-1 max-w-4xl w-full mx-auto px-4 sm:px-6 lg:px-8 py-10 space-y-6">
        <div className="flex items-center justify-between">
          <Link
            href="/app"
            className="inline-flex items-center gap-1.5 text-xs font-semibold text-sage-primary hover:underline"
          >
            <ArrowLeft className="w-4 h-4" />
            <span>{language === "bn" ? "ড্যাশবোর্ডে ফিরুন" : "Back to Dashboard"}</span>
          </Link>
          <div className="flex items-center gap-2">
            <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-xs font-medium bg-emerald-100 text-emerald-800 dark:bg-emerald-950/60 dark:text-emerald-300">
              <CheckCircle2 className="w-3.5 h-3.5" />
              <span>{language === "bn" ? "এনসিটিবি যাচাইকৃত শিক্ষার্থী" : "NCTB Verified Scholar"}</span>
            </span>
          </div>
        </div>

        <ScholarCard user={profile} />

        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <div className="bg-white dark:bg-forest-surface p-5 rounded-2xl border border-sage-soft/30 dark:border-forest-slate/40 shadow-sm space-y-3">
            <div className="flex items-center gap-2 text-sage-primary font-bold text-sm">
              <Trophy className="w-4 h-4" />
              <span>{language === "bn" ? "অ্যাকাডেমিক অর্জনসমূহ" : "Academic Milestones"}</span>
            </div>
            <p className="text-xs text-forest-muted dark:text-sage-soft">
              {language === "bn"
                ? "১০ম শ্রেণির এনসিটিবি পাঠ্যক্রমের পদার্থবিজ্ঞান ও রসায়নের ৫টি অধ্যায় ১০০% নিখুঁতভাবে শেষ হয়েছে।"
                : "Completed 5 chapters of Class 10 NCTB Physics and Chemistry syllabus with 100% accuracy."}
            </p>
          </div>

          <div className="bg-white dark:bg-forest-surface p-5 rounded-2xl border border-sage-soft/30 dark:border-forest-slate/40 shadow-sm space-y-3">
            <div className="flex items-center gap-2 text-sage-primary font-bold text-sm">
              <Shield className="w-4 h-4" />
              <span>{language === "bn" ? "অফলাইন খাতা প্রমাণ" : "Physical Khata Proofs"}</span>
            </div>
            <p className="text-xs text-forest-muted dark:text-sage-soft">
              {language === "bn"
                ? "স্মার্টফোন ক্যামেরা দ্বারা ভেরিফাইড লিখিত সমীকরণ ও জ্যামিতিক চিত্র স্কোর: ৯৬.৪%।"
                : "Verified handwritten equation derivations and geometric constructions score: 96.4%."}
            </p>
          </div>
        </div>
      </main>

      <Footer />
    </div>
  );
}
