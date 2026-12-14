"use client";

import React, { useState } from "react";
import Link from "next/link";
import { useLanguage } from "@/lib/language-context";
import { CongressHub } from "@/components/layout/CongressHub";
import { Navbar } from "@/components/layout/Navbar";
import { Footer } from "@/components/layout/Footer";
import {
  Tv,
  Compass,
  ArrowRight,
  TrendingUp,
  Target,
  Users,
  Award,
  Zap,
  CheckCircle2,
  AlertTriangle,
  Lightbulb,
  HeartHandshake,
} from "lucide-react";

export default function PresentationPage() {
  const { language } = useLanguage();

  return (
    <div className="min-h-screen flex flex-col bg-sage-mist/20 dark:bg-forest-obsidian text-forest-slate dark:text-sage-mist">
      <CongressHub />
      <Navbar />

      <main className="flex-1 max-w-7xl w-full mx-auto px-4 sm:px-6 lg:px-8 py-10 space-y-12">
        {/* Header */}
        <div className="text-center space-y-4 max-w-3xl mx-auto">
          <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-sage-primary/10 text-sage-primary text-xs font-semibold">
            <Tv className="w-3.5 h-3.5" />
            <span>Section 10.8 Evaluation: Route 8 of 10</span>
          </div>
          <h1 className="text-3xl sm:text-5xl font-extrabold text-forest-slate dark:text-sage-mist tracking-tight leading-tight">
            Learnescape: Executive Product Showcase
          </h1>
          <p className="text-sm sm:text-base text-forest-pine dark:text-sage-tint leading-relaxed">
            Presented by <strong className="text-forest-slate dark:text-sage-mist">Sandipta Karmakar Barno</strong> for the <span className="text-sage-primary font-semibold">LearnSphere AI (AI Teacher)</span> track, International AI Builders Congress 2026.
          </p>
        </div>

        {/* Section 1: The Core Problem */}
        <div className="bg-white dark:bg-forest-slate rounded-3xl border border-sage-tint dark:border-forest-pine p-6 sm:p-10 shadow-subtle space-y-6">
          <div className="flex items-center gap-2 text-xs font-bold uppercase tracking-wider text-red-500">
            <AlertTriangle className="w-4 h-4" />
            <span>The Crisis in Modern EdTech</span>
          </div>
          <h2 className="text-2xl font-bold text-forest-slate dark:text-sage-mist">
            The Digital Homework Crisis & Bangladesh's 37 Million Learners
          </h2>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-6 text-xs text-forest-pine dark:text-sage-tint leading-relaxed">
            <div className="p-5 rounded-2xl bg-red-500/10 border border-red-500/20 space-y-2">
              <h3 className="font-bold text-sm text-red-700 dark:text-red-400">1. Passive Memorization</h3>
              <p>
                Rote memorization for SSC and HSC exams rewards short-term cramming rather than genuine problem-solving intuition.
              </p>
            </div>
            <div className="p-5 rounded-2xl bg-red-500/10 border border-red-500/20 space-y-2">
              <h3 className="font-bold text-sm text-red-700 dark:text-red-400">2. The LLM Copying Crisis</h3>
              <p>
                Generative chatbots allow students to copy homework without engaging cognitive faculties. Teachers cannot detect authentic offline recall.
              </p>
            </div>
            <div className="p-5 rounded-2xl bg-red-500/10 border border-red-500/20 space-y-2">
              <h3 className="font-bold text-sm text-red-700 dark:text-red-400">3. Coaching Center Financial Burden</h3>
              <p>
                Middle-class families in Bangladesh spend up to 40% of disposable household income on private coaching centers for repetitive exam drilling.
              </p>
            </div>
          </div>
        </div>

        {/* Section 2: The Learnescape Solution */}
        <div className="bg-white dark:bg-forest-slate rounded-3xl border border-sage-primary shadow-elevated p-6 sm:p-10 space-y-6">
          <div className="flex items-center gap-2 text-xs font-bold uppercase tracking-wider text-sage-primary">
            <Lightbulb className="w-4 h-4" />
            <span>The Breakthrough Engine</span>
          </div>
          <h2 className="text-2xl font-bold text-forest-slate dark:text-sage-mist">
            The Escape Room Learning Paradigm: Active Recall Through Game Theory
          </h2>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-8 text-xs text-forest-pine dark:text-sage-tint leading-relaxed">
            <div className="space-y-3">
              <p>
                Learnescape flips educational mechanics on their head. Rather than watching a 45-minute video, learners are locked in an atmospheric, subject-specific chamber (Physics Sub-Atomic Station, Chemistry Catalyst Lab, Ancient Bengal Archive).
              </p>
              <p>
                Doors only unlock when the learner demonstrates genuine cognitive mastery through 4 sequential stages ending in a physical handwritten proof on their physical notebook (`khata`).
              </p>
            </div>
            <div className="p-5 rounded-2xl bg-sage-mist/50 dark:bg-forest-obsidian border border-sage-tint space-y-3">
              <div className="font-bold text-sm text-forest-slate dark:text-sage-mist">Signature Innovation: The Khata Proof Evaluator</div>
              <p>
                At least one critical vault lock requires the student to write their derivation on paper, photograph it, and let Gemini Multimodal Vision verify intermediate logic steps in real time. This closes the gap between digital games and physical academic rigor.
              </p>
            </div>
          </div>
        </div>

        {/* Section 3: Architecture Targets (Unmeasured Project Goals) */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          <div className="p-6 rounded-3xl bg-white dark:bg-forest-slate border border-sage-tint dark:border-forest-pine shadow-subtle text-center space-y-2">
            <TrendingUp className="w-8 h-8 text-emerald-600 mx-auto" />
            <div className="text-xl font-extrabold text-forest-slate dark:text-sage-mist">Active Recall</div>
            <div className="font-bold text-xs text-amber-400">Design Goal (Unmeasured)</div>
            <p className="text-[11px] text-forest-pine dark:text-sage-tint">
              Interactive 3D game checkpoints paired with handwritten proof verification.
            </p>
          </div>

          <div className="p-6 rounded-3xl bg-white dark:bg-forest-slate border border-sage-tint dark:border-forest-pine shadow-subtle text-center space-y-2">
            <HeartHandshake className="w-8 h-8 text-sage-primary mx-auto" />
            <div className="text-xl font-extrabold text-forest-slate dark:text-sage-mist">Semantic Caching</div>
            <div className="font-bold text-xs text-amber-400">Architecture Target (Unmeasured)</div>
            <p className="text-[11px] text-forest-pine dark:text-sage-tint">
              PGVector caching intended to reduce redundant LLM calls during repeat chapter practice.
            </p>
          </div>

          <div className="p-6 rounded-3xl bg-white dark:bg-forest-slate border border-sage-tint dark:border-forest-pine shadow-subtle text-center space-y-2">
            <Award className="w-8 h-8 text-amber-500 mx-auto" />
            <div className="text-xl font-extrabold text-forest-slate dark:text-sage-mist">Class 1 to 12</div>
            <div className="font-bold text-xs text-forest-slate dark:text-sage-mist">Curriculum Alignment Target</div>
            <p className="text-[11px] text-forest-pine dark:text-sage-tint">
              Structured around official NCTB Classes 1 to 12 textbook topics.
            </p>
          </div>
        </div>
      </main>

      <Footer />
    </div>
  );
}
