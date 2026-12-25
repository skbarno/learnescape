"use client";

import React, { useRef, useState } from "react";
import { motion, useScroll, useTransform, useMotionValueEvent, useReducedMotion } from "framer-motion";
import { MathText } from "@/components/shared/MathText";
import { Badge } from "@/components/ui/badge";
import { BookOpen, Box, LockOpen, Coins, Trophy, CheckCircle2 } from "lucide-react";

interface ScrollStorySectionProps {
  language: "bn" | "en";
}

export const ScrollStorySection: React.FC<ScrollStorySectionProps> = ({ language }) => {
  const containerRef = useRef<HTMLDivElement | null>(null);
  const reduced = useReducedMotion();
  const [stageIdx, setStageIdx] = useState(0);

  const { scrollYProgress } = useScroll({
    target: containerRef,
    offset: ["start start", "end end"],
  });

  useMotionValueEvent(scrollYProgress, "change", (val) => {
    if (val < 0.25) setStageIdx(0);
    else if (val < 0.52) setStageIdx(1);
    else if (val < 0.78) setStageIdx(2);
    else setStageIdx(3);
  });

  const progressWidth = useTransform(scrollYProgress, [0, 1], ["15%", "100%"]);

  const steps = [
    {
      idx: 0,
      icon: BookOpen,
      labelBn: "১. পাঠ্যবইয়ের পাতা",
      labelEn: "1. Textbook Excerpt",
      titleBn: "উদাহরণ: পাঠ্যবইয়ের সূত্র (পৃ. ২১)",
      titleEn: "Example: Textbook Formula (p. 21)",
      bodyBn:
        "\"মূল স্কেলের ক্ষুদ্রতম ১ ভাগের ($s = 1\\text{ mm}$) দূরত্বকে ভার্নিয়ার স্কেলের ভাগ সংখ্যা ($n = 10$) দিয়ে ভাগ করলে ভার্নিয়ার ধ্রুবক $VC = \\frac{s}{n} = 0.1\\text{ mm}$ পাওয়া যায়।\"",
      bodyEn:
        "\"Vernier Constant $VC = \\frac{s}{n} = \\frac{1\\text{ mm}}{10} = 0.1\\text{ mm}$ measures the precision increment between scales.\"",
    },
    {
      idx: 1,
      icon: Box,
      labelBn: "২. ৩ডি লেভেলে রূপান্তর",
      labelEn: "2. Becomes a 3D Room",
      titleBn: "বিজ্ঞান গবেষণাগারের তালাবদ্ধ গেট",
      titleEn: "Locked Station Inside the Lab",
      bodyBn:
        "অধ্যায়ের এই সূত্রটি রূপান্তরিত হয় ৩ডি এস্কেপ স্টেশনে, যেখানে দরজা খুলতে হাতে-কলমে হিসাব কষতে হয়।",
      bodyEn:
        "The formula turns into a glowing 3D station locking the corridor gate until solved accurately.",
    },
    {
      idx: 2,
      icon: LockOpen,
      labelBn: "৩. প্রশ্নোত্তর ও দরজা খোলা",
      labelEn: "3. Solved & Door Unlocks",
      titleBn: "সঠিক উত্তর: $L = 4 + 7 \\times 0.01 = 4.07\\text{ cm}$",
      titleEn: "Unlocked: $L = 4 + 7 \\times 0.01 = 4.07\\text{ cm}$",
      bodyBn:
        "সঠিক উত্তর মিলতেই সাথী বাংলায় ব্যাখ্যা দেয় এবং মূল দরজার তালা খুলে যায়।",
      bodyEn:
        "Sathi explains why in Bangla and the corridor gate slides open with XP credit.",
    },
    {
      idx: 3,
      icon: Coins,
      labelBn: "৪. কয়েন ও লিডারবোর্ড",
      labelEn: "4. Coins & Class Rank",
      titleBn: "+২৫০ কয়েন · নমুনা র‍্যাংক উন্নতি",
      titleEn: "+250 Coins · Sample Rank Climb",
      bodyBn:
        "অর্জিত কয়েন দিয়ে পছন্দের ক্যারেক্টার সাজাও এবং তোমার শ্রেণির লিডারবোর্ডে এগিয়ে যাও (নমুনা তথ্য)।",
      bodyEn:
        "Earn coins purely through mastery to unlock outfits and climb the class leaderboard (sample data).",
    },
  ];

  return (
    <section
      ref={containerRef}
      className={reduced ? "py-14 border-b border-border/60" : "relative md:min-h-[195vh] border-b border-border/60"}
    >
      <div className={reduced ? "mx-auto max-w-7xl px-4 sm:px-6 lg:px-8" : "md:sticky md:top-20 py-14 mx-auto max-w-7xl px-4 sm:px-6 lg:px-8"}>
        <div className="max-w-2xl space-y-2 mb-8">
          <Badge variant="outline" className="border-amber-500/40 bg-amber-500/10 text-amber-400">
            {language === "bn" ? "স্ক্রল গল্প" : "Scroll Walkthrough"}
          </Badge>
          <h2 className="type-h1 text-foreground">
            {language === "bn" ? "একটি অধ্যায়, একটি গেম" : "One Chapter, One Game"}
          </h2>
          <p className="text-sm text-muted-foreground">
            {language === "bn"
              ? "স্ক্রল করলেই দেখবে কীভাবে যেকোনো পাঠ্যবই বা নোটের একটি অধ্যায় ৩ডি এস্কেপ গেমে বদলে যায়।"
              : "Scroll to follow how any textbook passage or uploaded note becomes an interactive 3D escape level."}
          </p>
        </div>

        {/* Scroll Progress Rail */}
        {!reduced && (
          <div className="hidden md:block mb-6 h-1.5 w-full rounded-full bg-muted overflow-hidden">
            <motion.div
              className="h-full bg-gradient-to-r from-emerald-500 via-teal-400 to-amber-400"
              style={{ width: progressWidth }}
            />
          </div>
        )}

        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
          {/* Step Selectors */}
          <div className="lg:col-span-5 space-y-2.5">
            {steps.map((s) => {
              const Icon = s.icon;
              const active = stageIdx === s.idx;
              return (
                <button
                  key={s.idx}
                  type="button"
                  onClick={() => setStageIdx(s.idx)}
                  className={`w-full text-left rounded-xl border p-4 transition-all ${
                    active
                      ? "border-primary/60 bg-primary/10 shadow-[0_0_24px_-8px_rgba(16,185,129,0.35)]"
                      : "border-border bg-card/60 hover:bg-muted/40"
                  }`}
                >
                  <div className="flex items-center gap-2.5">
                    <span
                      className={`flex h-8 w-8 items-center justify-center rounded-lg ${
                        active ? "bg-primary text-primary-foreground" : "bg-muted text-muted-foreground"
                      }`}
                    >
                      <Icon className="h-4 w-4" />
                    </span>
                    <span className="font-semibold text-sm text-foreground">
                      {language === "bn" ? s.labelBn : s.labelEn}
                    </span>
                  </div>
                </button>
              );
            })}
          </div>

          {/* Interactive Stage Preview Card */}
          <div className="lg:col-span-7">
            <div className="rounded-2xl border border-primary/30 bg-card/90 backdrop-blur-md p-6 sm:p-8 shadow-elevated space-y-5">
              <div className="flex items-center justify-between gap-2">
                <Badge variant="success">
                  {language === "bn" ? steps[stageIdx].labelBn : steps[stageIdx].labelEn}
                </Badge>
                {stageIdx === 3 && (
                  <Badge variant="warning">
                    {language === "bn" ? "নমুনা তথ্য · Sample Data" : "Sample Data"}
                  </Badge>
                )}
              </div>

              <h3 className="text-lg sm:text-xl font-bold text-foreground">
                <MathText text={language === "bn" ? steps[stageIdx].titleBn : steps[stageIdx].titleEn} />
              </h3>

              <div className="rounded-xl border border-border bg-muted/35 p-4 text-sm text-muted-foreground leading-relaxed">
                <MathText text={language === "bn" ? steps[stageIdx].bodyBn : steps[stageIdx].bodyEn} />
              </div>

              {/* Dynamic Visual Mockup for each Stage */}
              {stageIdx === 2 && (
                <div className="flex items-center justify-between rounded-xl border border-emerald-500/40 bg-emerald-500/10 px-4 py-3 text-xs text-emerald-400 font-semibold">
                  <span className="flex items-center gap-2">
                    <CheckCircle2 className="h-4 w-4" />
                    {language === "bn" ? "মূল দরজার তালা খুলে গেছে!" : "Security Gate Unlocked!"}
                  </span>
                  <span className="font-mono text-amber-400">+50 Coins</span>
                </div>
              )}

              {stageIdx === 3 && (
                <div className="space-y-2 rounded-xl border border-amber-500/30 bg-amber-500/5 p-4 text-xs">
                  <div className="flex items-center justify-between font-semibold text-foreground">
                    <span className="flex items-center gap-1.5">
                      <Trophy className="h-4 w-4 text-amber-400" />
                      {language === "bn" ? "নমুনা ক্লাস লিডারবোর্ড" : "Sample Class Leaderboard"}
                    </span>
                    <span className="text-amber-400 font-mono">+250 Gold</span>
                  </div>
                  <div className="flex justify-between rounded bg-primary/15 px-3 py-1.5 font-mono text-foreground">
                    <span>#3 @tanvir_09 -&gt; #2</span>
                    <span className="text-emerald-400">4,850 XP (+350)</span>
                  </div>
                </div>
              )}
            </div>
          </div>
        </div>
      </div>
    </section>
  );
};
