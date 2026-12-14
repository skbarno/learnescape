"use client";

import React, { useState, useEffect } from "react";
import Link from "next/link";
import { useLanguage } from "@/lib/language-context";
import { CongressHub } from "@/components/layout/CongressHub";
import { Navbar } from "@/components/layout/Navbar";
import { Footer } from "@/components/layout/Footer";
import {
  Presentation,
  ChevronLeft,
  ChevronRight,
  TrendingUp,
  Target,
  DollarSign,
  Shield,
  Zap,
  CheckCircle2,
  Users,
  Compass,
} from "lucide-react";

export default function PitchDeckPage() {
  const { language } = useLanguage();
  const [currentSlide, setCurrentSlide] = useState<number>(1);

  const slides = [
    {
      number: 1,
      title: "Learnescape",
      subtitle: "Stop Memorizing. Escape the Textbook.",
      category: "Title & Hook",
      content: (
        <div className="space-y-6 text-center py-6">
          <div className="w-20 h-20 rounded-3xl bg-sage-primary text-forest-offwhite mx-auto flex items-center justify-center shadow-lg">
            <Compass className="w-10 h-10 animate-pulse-slow" />
          </div>
          <div className="space-y-2">
            <div className="text-3xl sm:text-5xl font-extrabold text-forest-slate dark:text-sage-mist">
              Learnescape
            </div>
            <div className="text-lg sm:text-xl font-medium text-sage-primary font-mono">
              learnescape.com
            </div>
          </div>
          <p className="text-base text-forest-pine dark:text-sage-tint max-w-xl mx-auto leading-relaxed">
            The world's first AI-native gamified EdTech platform that converts national school textbooks into high-stakes, collaborative Escape Rooms.
          </p>
          <div className="text-xs text-forest-pine dark:text-sage-tint font-mono">
            Founder: Sandipta Karmakar Barno | International AI Builders Congress 2026
          </div>
        </div>
      ),
    },
    {
      number: 2,
      title: "The Silent Crisis: Modern EdTech is Broken",
      subtitle: "37 Million Students in Bangladesh are Trapped in Monotonous Rote Memorization",
      category: "Problem",
      content: (
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6 py-4">
          <div className="p-6 rounded-2xl bg-sage-mist/40 dark:bg-forest-obsidian border border-sage-tint space-y-3">
            <div className="text-red-500 font-bold text-xs uppercase">Crisis 01</div>
            <h4 className="font-bold text-base text-forest-slate dark:text-sage-mist">Passive Video Fatigue</h4>
            <p className="text-xs text-forest-pine dark:text-sage-tint leading-relaxed">
              Watching 45-minute online video lectures yields under 12% long-term recall. Students zone out and switch to gaming.
            </p>
          </div>
          <div className="p-6 rounded-2xl bg-sage-mist/40 dark:bg-forest-obsidian border border-sage-tint space-y-3">
            <div className="text-red-500 font-bold text-xs uppercase">Crisis 02</div>
            <h4 className="font-bold text-base text-forest-slate dark:text-sage-mist">The LLM Cheating Epidemic</h4>
            <p className="text-xs text-forest-pine dark:text-sage-tint leading-relaxed">
              Chatbots allow instant copy-pasting of online homework. Teachers have zero ability to verify if a student can solve problems offline.
            </p>
          </div>
          <div className="p-6 rounded-2xl bg-sage-mist/40 dark:bg-forest-obsidian border border-sage-tint space-y-3">
            <div className="text-red-500 font-bold text-xs uppercase">Crisis 03</div>
            <h4 className="font-bold text-base text-forest-slate dark:text-sage-mist">Crushing Coaching Fees</h4>
            <p className="text-xs text-forest-pine dark:text-sage-tint leading-relaxed">
              Families spend $50 to $200 per month per child on coaching centers just to practice repetitive mock exams.
            </p>
          </div>
        </div>
      ),
    },
    {
      number: 3,
      title: "The Solution: Tactical Escape Rooms",
      subtitle: "Turning Textbook Chapters into 4-Chamber Cognitive Challenges",
      category: "Solution",
      content: (
        <div className="space-y-4 py-2">
          <p className="text-sm text-forest-pine dark:text-sage-tint max-w-2xl">
            Learnescape converts any NCTB Class 1-12 syllabus chapter or user-uploaded PDF into an immersive virtual escape room where the learner cannot leave until they genuinely master the science or math.
          </p>
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 pt-2">
            <div className="p-4 rounded-xl bg-sage-mist/50 dark:bg-forest-obsidian border border-sage-tint text-center">
              <div className="text-xs font-mono font-bold text-sage-primary">Chamber 1</div>
              <div className="text-xs font-bold text-forest-slate dark:text-sage-mist mt-1">Concept Recall</div>
            </div>
            <div className="p-4 rounded-xl bg-sage-mist/50 dark:bg-forest-obsidian border border-sage-tint text-center">
              <div className="text-xs font-mono font-bold text-sage-primary">Chamber 2</div>
              <div className="text-xs font-bold text-forest-slate dark:text-sage-mist mt-1">Formula Puzzle</div>
            </div>
            <div className="p-4 rounded-xl bg-sage-mist/50 dark:bg-forest-obsidian border border-sage-tint text-center">
              <div className="text-xs font-mono font-bold text-amber-600">Chamber 3</div>
              <div className="text-xs font-bold text-forest-slate dark:text-sage-mist mt-1">Crisis Simulation</div>
            </div>
            <div className="p-4 rounded-xl bg-white dark:bg-forest-slate border-2 border-sage-primary text-center">
              <div className="text-xs font-mono font-bold text-emerald-600">Chamber 4</div>
              <div className="text-xs font-bold text-forest-slate dark:text-sage-mist mt-1">Khata Proof Lock</div>
            </div>
          </div>
        </div>
      ),
    },
    {
      number: 4,
      title: "The Secret Weapon: AI Khata Proof Evaluator",
      subtitle: "Bridging the Digital and Physical Worlds Through Multimodal Vision",
      category: "Product Magic",
      content: (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6 items-center py-4">
          <div className="space-y-3 text-xs text-forest-pine dark:text-sage-tint leading-relaxed">
            <h4 className="font-bold text-base text-forest-slate dark:text-sage-mist">
              Active Offline Recall is the Only True Test of Mastery
            </h4>
            <p>
              To crack the final vault door, the student must solve an equation, derive a physical formula, or draw a labeled diagram on their physical paper notebook (`khata`).
            </p>
            <p>
              They snap a smartphone photo, and the Learnescape Gemini Vision Grader scans intermediate mathematical steps, verifies handwritten logic in real time, and unseals the chamber.
            </p>
          </div>
          <div className="p-5 rounded-2xl bg-forest-slate dark:bg-forest-obsidian text-forest-offwhite space-y-2 border border-sage-primary/40 font-mono text-xs">
            <div className="text-emerald-400 font-bold">// AI Vision Grader Telemetry</div>
            <div>&gt; Input: Handwritten Bangla/English Khata</div>
            <div>&gt; Equation: s = ut + 0.5at^2 [Derived]</div>
            <div>&gt; OCR Confidence: 96.4%</div>
            <div>&gt; Intermediate Steps: 4 of 4 Verified</div>
            <div className="text-emerald-400 font-bold">&gt; Chamber Status: UNLOCKED</div>
          </div>
        </div>
      ),
    },
    {
      number: 5,
      title: "Market Opportunity: TAM / SAM / SOM",
      subtitle: "Capturing Bangladesh's Education Market and Expanding Globally",
      category: "Market Size",
      content: (
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6 py-6 text-center">
          <div className="p-6 rounded-2xl bg-white dark:bg-forest-slate border border-sage-tint shadow-subtle space-y-2">
            <div className="text-xs font-mono text-forest-pine dark:text-sage-tint uppercase">Global TAM</div>
            <div className="text-3xl font-extrabold text-forest-slate dark:text-sage-mist">$404B</div>
            <p className="text-xs text-forest-pine dark:text-sage-tint">
              Global Gamified EdTech & Digital Learning Market by 2030.
            </p>
          </div>
          <div className="p-6 rounded-2xl bg-white dark:bg-forest-slate border border-sage-tint shadow-subtle space-y-2">
            <div className="text-xs font-mono text-sage-primary uppercase font-bold">Bangladesh SAM</div>
            <div className="text-3xl font-extrabold text-sage-primary">$3.2B</div>
            <p className="text-xs text-forest-pine dark:text-sage-tint">
              Annual shadow education and coaching spend across 37M+ students.
            </p>
          </div>
          <div className="p-6 rounded-2xl bg-white dark:bg-forest-slate border-2 border-sage-primary shadow-elevated space-y-2">
            <div className="text-xs font-mono text-emerald-600 uppercase font-bold">Our 3-Year SOM</div>
            <div className="text-3xl font-extrabold text-emerald-600 dark:text-emerald-400">$24M</div>
            <p className="text-xs text-forest-pine dark:text-sage-tint">
              Capturing 1.2M paying subscribers across B2C student tiers and B2B school batches.
            </p>
          </div>
        </div>
      ),
    },
    {
      number: 6,
      title: "Business Model: Dual B2C & B2B Flywheel",
      subtitle: "High-Margin SaaS Monetization with Built-in Social Virality",
      category: "Business Model",
      content: (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6 py-4">
          <div className="p-6 rounded-2xl bg-white dark:bg-forest-slate border border-sage-tint space-y-3">
            <div className="flex items-center gap-2 font-bold text-sm text-sage-primary">
              <Users className="w-4 h-4" />
              <span>B2C: Student Scholar Pass</span>
            </div>
            <div className="text-2xl font-extrabold text-forest-slate dark:text-sage-mist font-mono">
              399 BDT / mo ($3.50)
            </div>
            <ul className="text-xs text-forest-pine dark:text-sage-tint space-y-2">
              <li>• Unlimited Class 1-12 syllabus escape rooms</li>
              <li>• Unlimited custom PDF / photo textbook uploads</li>
              <li>• Free Fire-style profile avatar frames & rank badges</li>
              <li>• Multiplayer 1v1 speed races & co-op squad lobbies</li>
            </ul>
          </div>
          <div className="p-6 rounded-2xl bg-white dark:bg-forest-slate border border-sage-tint space-y-3">
            <div className="flex items-center gap-2 font-bold text-sm text-sage-primary">
              <DollarSign className="w-4 h-4" />
              <span>B2B: Institution & Coaching Command</span>
            </div>
            <div className="text-2xl font-extrabold text-forest-slate dark:text-sage-mist font-mono">
              4,999 BDT / mo / batch
            </div>
            <ul className="text-xs text-forest-pine dark:text-sage-tint space-y-2">
              <li>• Automated escape homework assignment engine</li>
              <li>• Live student performance matrix & khata inspector</li>
              <li>• Anti-cheating offline verification telemetry</li>
              <li>• Institutional CSV / PDF grade exports</li>
            </ul>
          </div>
        </div>
      ),
    },
    {
      number: 7,
      title: "Architecture Targets & Scope",
      subtitle: "Design Goals (Metrics Pending Live Production Measurement)",
      category: "Traction",
      content: (
        <div className="grid grid-cols-2 md:grid-cols-4 gap-4 py-6 text-center">
          <div className="p-4 rounded-xl bg-sage-mist/40 dark:bg-forest-obsidian border border-sage-tint">
            <div className="text-xl font-extrabold text-forest-slate dark:text-sage-mist">3 GLBs</div>
            <div className="text-xs text-forest-pine dark:text-sage-tint mt-1">Measured: Mixamo Heroes Loaded</div>
          </div>
          <div className="p-4 rounded-xl bg-sage-mist/40 dark:bg-forest-obsidian border border-sage-tint">
            <div className="text-xl font-extrabold text-emerald-400">PGVector</div>
            <div className="text-xs text-forest-pine dark:text-sage-tint mt-1">Design Target: Semantic Caching</div>
          </div>
          <div className="p-4 rounded-xl bg-sage-mist/40 dark:bg-forest-obsidian border border-sage-tint">
            <div className="text-xl font-extrabold text-sage-primary">Vision OCR</div>
            <div className="text-xs text-forest-pine dark:text-sage-tint mt-1">Design Target: Khata Grading</div>
          </div>
          <div className="p-4 rounded-xl bg-sage-mist/40 dark:bg-forest-obsidian border border-sage-tint">
            <div className="text-xl font-extrabold text-amber-400">2 - 8 Players</div>
            <div className="text-xs text-forest-pine dark:text-sage-tint mt-1">Target: 3-5 Min Match</div>
          </div>
        </div>
      ),
    },
    {
      number: 8,
      title: "Competitive Moat: Why Learnescape Wins",
      subtitle: "Unmatched Defense Against Generic AI & Traditional Coaching",
      category: "Competitive Advantage",
      content: (
        <div className="overflow-x-auto text-xs py-4">
          <table className="w-full text-left">
            <thead>
              <tr className="border-b border-sage-tint/40 text-forest-pine dark:text-sage-tint font-bold">
                <th className="py-2 px-3">Feature</th>
                <th className="py-2 px-3">Generic LLMs</th>
                <th className="py-2 px-3">Traditional Video EdTech</th>
                <th className="py-2 px-3 text-sage-primary font-bold">Learnescape</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-sage-tint/20">
              <tr>
                <td className="py-2 px-3 font-semibold">Active Offline Recall</td>
                <td className="py-2 px-3 text-red-500">None (Passive Chat)</td>
                <td className="py-2 px-3 text-red-500">None (Passive Video)</td>
                <td className="py-2 px-3 text-emerald-600 font-bold">Handwritten Khata Vision</td>
              </tr>
              <tr>
                <td className="py-2 px-3 font-semibold">NCTB Alignment</td>
                <td className="py-2 px-3 text-amber-500">Prone to Hallucination</td>
                <td className="py-2 px-3 text-emerald-600">Static Videos</td>
                <td className="py-2 px-3 text-emerald-600 font-bold">Class 1-12 Vector Grounded</td>
              </tr>
              <tr>
                <td className="py-2 px-3 font-semibold">Social Retention</td>
                <td className="py-2 px-3 text-red-500">Zero</td>
                <td className="py-2 px-3 text-red-500">Low (Comments only)</td>
                <td className="py-2 px-3 text-emerald-600 font-bold">Multiplayer 1v1 & Co-op</td>
              </tr>
              <tr>
                <td className="py-2 px-3 font-semibold">Cost Structure</td>
                <td className="py-2 px-3 text-red-500">High API Costs</td>
                <td className="py-2 px-3 text-amber-500">High Production Studio</td>
                <td className="py-2 px-3 text-emerald-600 font-bold">Vector Cache Architecture (Unmeasured)</td>
              </tr>
            </tbody>
          </table>
        </div>
      ),
    },
    {
      number: 9,
      title: "Go-to-Market Strategy",
      subtitle: "Hyper-Viral Student Distribution Paired with Direct School Partnerships",
      category: "Go-To-Market",
      content: (
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6 py-4 text-xs text-forest-pine dark:text-sage-tint leading-relaxed">
          <div className="p-5 rounded-2xl bg-sage-mist/40 dark:bg-forest-obsidian border border-sage-tint space-y-2">
            <h4 className="font-bold text-sm text-forest-slate dark:text-sage-mist">Phase 1: Free Fire-Style Virality</h4>
            <p>
              Students share their public Scholar Cards on Facebook groups and Discord to flex their Class Rank Tiers and Syllabus Completion percentages.
            </p>
          </div>
          <div className="p-5 rounded-2xl bg-sage-mist/40 dark:bg-forest-obsidian border border-sage-tint space-y-2">
            <h4 className="font-bold text-sm text-forest-slate dark:text-sage-mist">Phase 2: Coaching Pilot Partnerships</h4>
            <p>
              Deploying Learnescape Teacher Command in top Dhaka and regional coaching networks to automate escape homework and khata grading.
            </p>
          </div>
          <div className="p-5 rounded-2xl bg-sage-mist/40 dark:bg-forest-obsidian border border-sage-tint space-y-2">
            <h4 className="font-bold text-sm text-forest-slate dark:text-sage-mist">Phase 3: Global Curriculum Expansion</h4>
            <p>
              Expanding from NCTB Bangladesh to Cambridge O/A Levels, CBSE India, and Edexcel worldwide via the universal PDF/Image Ingestion Engine.
            </p>
          </div>
        </div>
      ),
    },
    {
      number: 10,
      title: "The Vision & The Ask",
      subtitle: "Empowering 37 Million Learners to Truly Master Their Destiny",
      category: "Vision & Ask",
      content: (
        <div className="space-y-6 text-center py-6">
          <div className="max-w-2xl mx-auto space-y-3">
            <div className="text-2xl sm:text-3xl font-extrabold text-forest-slate dark:text-sage-mist">
              We are raising $500K Pre-Seed
            </div>
            <p className="text-xs sm:text-sm text-forest-pine dark:text-sage-tint leading-relaxed">
              To scale the Learnescape multi-agent infrastructure, expand our verified Class 1 to 12 challenge banks across all 64 districts in Bangladesh, and launch our enterprise school licensing portal.
            </p>
          </div>
          <div className="pt-2 flex flex-wrap justify-center gap-3">
            <Link
              href="/app"
              className="px-6 py-3 rounded-xl bg-sage-primary text-forest-offwhite font-bold text-xs hover:bg-sage-primary/90 transition-all shadow"
            >
              Experience Live Product
            </Link>
            <Link
              href="/audit"
              className="px-6 py-3 rounded-xl bg-white dark:bg-forest-slate border border-sage-primary text-forest-slate dark:text-sage-mist font-bold text-xs hover:bg-sage-mist transition-all"
            >
              Inspect Live System Audit
            </Link>
          </div>
          <div className="text-xs font-mono text-sage-primary">
            Sandipta Karmakar Barno | contactsandipta@gmail.com | learnescape.com
          </div>
        </div>
      ),
    },
  ];

  // Keyboard navigation
  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === "ArrowRight" || e.key === " ") {
        setCurrentSlide((curr) => Math.min(slides.length, curr + 1));
      } else if (e.key === "ArrowLeft") {
        setCurrentSlide((curr) => Math.max(1, curr - 1));
      }
    };
    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, [slides.length]);

  const activeSlideData = slides[currentSlide - 1];

  return (
    <div className="min-h-screen flex flex-col bg-sage-mist/20 dark:bg-forest-obsidian text-forest-slate dark:text-sage-mist">
      <CongressHub />
      <Navbar />

      <main className="flex-1 max-w-6xl w-full mx-auto px-4 sm:px-6 lg:px-8 py-8 space-y-6">
        {/* Pitch Deck Top Controls */}
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-2">
            <Presentation className="w-5 h-5 text-sage-primary" />
            <span className="text-xs font-bold uppercase tracking-wider text-forest-slate dark:text-sage-mist">
              YC-Style Investor Deck (10 Slides)
            </span>
            <span className="text-xs text-forest-pine dark:text-sage-tint font-mono">
              [Slide {currentSlide} of {slides.length}]
            </span>
          </div>

          <div className="text-xs text-forest-pine dark:text-sage-tint hidden sm:inline font-mono">
            Use Left / Right Arrow keys to navigate
          </div>
        </div>

        {/* The Slide Canvas */}
        <div className="p-8 sm:p-12 rounded-3xl bg-white dark:bg-forest-slate border border-sage-tint dark:border-forest-pine shadow-elevated min-h-[480px] flex flex-col justify-between space-y-6">
          <div>
            <div className="flex items-center justify-between border-b border-sage-tint/40 dark:border-forest-pine/30 pb-4">
              <div>
                <span className="text-[11px] font-mono font-bold text-sage-primary uppercase tracking-wider">
                  {activeSlideData.category}
                </span>
                <h2 className="text-xl sm:text-2xl font-extrabold text-forest-slate dark:text-sage-mist mt-0.5">
                  {activeSlideData.title}
                </h2>
              </div>
              <span className="text-2xl font-extrabold font-mono text-sage-tint dark:text-forest-pine">
                0{activeSlideData.number}
              </span>
            </div>

            <div className="text-xs text-forest-pine dark:text-sage-tint mt-2 font-medium">
              {activeSlideData.subtitle}
            </div>

            <div className="mt-4">{activeSlideData.content}</div>
          </div>

          {/* Slide Navigation Buttons */}
          <div className="flex items-center justify-between pt-4 border-t border-sage-tint/40 dark:border-forest-pine/30">
            <button
              onClick={() => setCurrentSlide((curr) => Math.max(1, curr - 1))}
              disabled={currentSlide === 1}
              className="px-4 py-2 rounded-xl border border-sage-tint dark:border-forest-pine text-xs font-semibold hover:border-sage-primary disabled:opacity-40 flex items-center gap-1.5 transition-colors"
            >
              <ChevronLeft className="w-4 h-4" />
              <span>Previous Slide</span>
            </button>

            {/* Slide Indicator Dots */}
            <div className="flex items-center gap-1.5">
              {slides.map((s) => (
                <button
                  key={s.number}
                  onClick={() => setCurrentSlide(s.number)}
                  className={`w-2.5 h-2.5 rounded-full transition-all ${
                    currentSlide === s.number
                      ? "w-6 bg-sage-primary"
                      : "bg-sage-tint/60 dark:bg-forest-pine"
                  }`}
                  title={`Jump to slide ${s.number}`}
                />
              ))}
            </div>

            <button
              onClick={() => setCurrentSlide((curr) => Math.min(slides.length, curr + 1))}
              disabled={currentSlide === slides.length}
              className="px-4 py-2 rounded-xl bg-sage-primary text-forest-offwhite text-xs font-semibold hover:bg-sage-primary/90 disabled:opacity-40 flex items-center gap-1.5 transition-colors"
            >
              <span>Next Slide</span>
              <ChevronRight className="w-4 h-4" />
            </button>
          </div>
        </div>
      </main>

      <Footer />
    </div>
  );
}
