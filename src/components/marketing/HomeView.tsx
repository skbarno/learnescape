"use client";

import React, { useEffect, useState, useRef } from "react";
import Link from "next/link";
import dynamic from "next/dynamic";
import { motion, useInView, useReducedMotion } from "framer-motion";
import { useLanguage } from "@/lib/language-context";
import { useAuth } from "@/lib/auth-context";
import {
  CHARACTERS_3D,
  ARENA_3D_MODES,
  SharedAnimationKey,
} from "@/lib/characters";
import { PublicLayout } from "@/components/layout/PublicLayout";
import { FadeIn, StaggerItem } from "@/components/shared/MotionPrimitives";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Card, CardContent } from "@/components/ui/card";
import { Skeleton } from "@/components/ui/skeleton";
import { Accordion } from "@/components/ui/accordion";
import {
  ArrowRight,
  Gamepad2,
  BookOpen,
  Camera,
  Shield,
  Users,
  CheckCircle2,
  Coins,
  School,
  Sparkles,
  Play,
} from "lucide-react";

const LazyCharacterStage = dynamic(
  () =>
    import("@/components/game3d/CharacterLobbyViewer").then(
      (mod) => mod.CharacterLobbyViewer
    ),
  {
    ssr: false,
    loading: () => (
      <div className="h-[360px] sm:h-[430px] w-full flex flex-col items-center justify-center p-6 space-y-3 bg-muted/20">
        <Skeleton className="h-48 w-40 rounded-2xl" />
        <Skeleton className="h-4 w-32" />
      </div>
    ),
  }
);

function CountUpNumber({ target, suffix = "" }: { target: number; suffix?: string }) {
  const ref = useRef<HTMLSpanElement>(null);
  const inView = useInView(ref, { once: true, amount: 0.5 });
  const reduced = useReducedMotion();
  const [val, setVal] = useState(reduced ? target : 0);

  useEffect(() => {
    if (!inView || reduced) {
      setVal(target);
      return;
    }
    let start = 0;
    const duration = 700;
    const startTs = performance.now();
    let frame = 0;
    const step = (now: number) => {
      const progress = Math.min(1, (now - startTs) / duration);
      const eased = 1 - Math.pow(1 - progress, 3);
      const current = Math.round(eased * target);
      if (current !== start) {
        start = current;
        setVal(current);
      }
      if (progress < 1) frame = requestAnimationFrame(step);
    };
    frame = requestAnimationFrame(step);
    return () => cancelAnimationFrame(frame);
  }, [inView, target, reduced]);

  return (
    <span ref={ref}>
      {val}
      {suffix}
    </span>
  );
}

export function HomeView() {
  const { language } = useLanguage();
  const { user } = useAuth();
  const reduced = useReducedMotion();
  const [selectedCharIdx, setSelectedCharIdx] = useState(0);
  const [animState, setAnimState] = useState<SharedAnimationKey>("idle");

  const activeChar = CHARACTERS_3D[selectedCharIdx] || CHARACTERS_3D[0];
  const dashboardHref =
    user?.role === "admin"
      ? "/admin"
      : user?.role === "teacher"
      ? "/teacher"
      : "/app";

  const metrics = [
    {
      value: 3,
      labelEn: "Rigged 3D Characters",
      labelBn: "রিগড ৩ডি ক্যারেক্টার",
    },
    {
      value: 4,
      labelEn: "Chambers Per Mission",
      labelBn: "মিশনপ্রতি চেম্বার ধাপ",
    },
    {
      value: 5,
      labelEn: "AI Tutor Modules",
      labelBn: "এআই টিউটর মডিউল",
    },
    {
      value: 12,
      labelEn: "NCTB Class Levels",
      labelBn: "এনসিটিবি শ্রেণি স্তর",
    },
  ];

  const steps = [
    {
      num: "01",
      icon: BookOpen,
      titleEn: "Pick a chapter or upload notes",
      titleBn: "অধ্যায় বাছাই বা নোট আপলোড",
      descEn: "Select an NCTB Class 1-12 topic or upload your own PDF or textbook page to build a mission.",
      descBn: "১ম-১২শ শ্রেণির এনসিটিবি অধ্যায় বেছে নিন অথবা নিজস্ব পিডিএফ বা বইয়ের পাতা আপলোড করুন।",
    },
    {
      num: "02",
      icon: Gamepad2,
      titleEn: "Clear challenges inside the 3D arena",
      titleBn: "৩ডি অ্যারেনায় চ্যালেঞ্জ সমাধান",
      descEn: "Move your character, collect energy orbs, solve formula puzzles, and race friends in real time.",
      descBn: "ক্যারেক্টার চালিয়ে এনার্জি সংগ্রহ করুন, সূত্রের ধাঁধা সমাধান করুন এবং বন্ধুদের সাথে খেলুন।",
    },
    {
      num: "03",
      icon: Camera,
      titleEn: "Verify with handwritten khata proof",
      titleBn: "হাতে লেখা খাতার প্রমাণ যাচাই",
      descEn: "Write the final derivation on physical paper and upload a clear photo so AI Vision verifies your steps.",
      descBn: "চূড়ান্ত প্রমাণটি খাতায় লিখে ছবি আপলোড করুন; এআই ভিশন ধাপে ধাপে সমাধান যাচাই করবে।",
    },
  ];

  const marqueeTags =
    language === "bn"
      ? [
          "পদার্থবিজ্ঞান: গতি ও বল",
          "রসায়ন: রাসায়নিক বন্ধন",
          "উচ্চতর গণিত: সূচক ও লগারিদম",
          "বাংলাদেশ ও বিশ্বপরিচয়",
          "বাংলা ও ইংরেজি মাধ্যম",
          "হাতে লেখা খাতা যাচাই",
          "১ বনাম ১ রেস ও কো-অপ",
        ]
      : [
          "Physics: Motion & Energy",
          "Chemistry: Chemical Bonds",
          "Higher Math: Exponentials",
          "Bangladesh Studies",
          "Bangla & English Bilingual",
          "Handwritten Khata Vision",
          "Co-Op & 1v1 Matches",
        ];

  const faqItems =
    language === "bn"
      ? [
          {
            id: "faq-1",
            question: "Learnescape কিভাবে শিক্ষার্থীদের পড়াশোনায় সাহায্য করে?",
            answer:
              "Learnescape পাঠ্যবইয়ের অধ্যায়গুলোকে ৪-ধাপের ৩ডি মিশনে পরিণত করে। কেবল এমসিকিউ মুখস্থ না করে শিক্ষার্থীকে সূত্র প্রয়োগ ও হাতে লেখা সমাধান দেখাতে হয়।",
          },
          {
            id: "faq-2",
            question: "শিক্ষার্থীরা কি বাংলা ও ইংরেজি দুই ভাষাতেই ব্যবহার করতে পারবে?",
            answer:
              "হ্যাঁ। উপরের নেভিগেশন বার থেকে যেকোনো সময় বাংলা ও ইংরেজি ভাষা পরিবর্তন করা যায় এবং অধ্যায়ের প্রশ্ন ও টিউটর ব্যাখ্যা দুই ভাষাতেই পাওয়া যায়।",
          },
          {
            id: "faq-3",
            question: "শিক্ষক বা কোচিং সেন্টারের জন্য কী সুবিধা রয়েছে?",
            answer:
              "শিক্ষকরা নিজস্ব ব্যাচ তৈরি করতে পারেন, অধ্যায়ভিত্তিক হোমওয়ার্ক অ্যাসাইন করতে পারেন, শিক্ষার্থীদের খাতার ছবি দেখতে পারেন এবং সিএসভি রিপোর্ট ডাউনলোড করতে পারেন।",
          },
          {
            id: "faq-4",
            question: "মোবাইল ডিভাইসে কি ৩ডি অ্যারেনা খেলা যাবে?",
            answer:
              "হ্যাঁ। ডেস্কটপের কী-বোর্ড কন্ট্রোলের পাশাপাশি মোবাইলের জন্য অন-স্ক্রিন টাচ বাটন ও জয়স্টিক সাপোর্ট রয়েছে।",
          },
        ]
      : [
          {
            id: "faq-1",
            question: "How does Learnescape differ from a standard quiz app?",
            answer:
              "Instead of passive multiple-choice drilling, every chapter mission combines a 3D movement arena, timed formula challenges, crisis problem-solving, and a handwritten notebook verification lock.",
          },
          {
            id: "faq-2",
            question: "Which classes and subjects are supported?",
            answer:
              "Learnescape supports NCTB Class 1 to 12 structures across Bangla and English versions, plus custom PDF or textbook photo uploads for self-learners.",
          },
          {
            id: "faq-3",
            question: "How can teachers use Learnescape with their classes?",
            answer:
              "Teachers receive a dedicated Teacher Workspace to organize batches with join codes, assign chapter escape missions, inspect submitted handwritten solutions, and export batch progress CSV files.",
          },
          {
            id: "faq-4",
            question: "Do students need a paid account to explore characters and arenas?",
            answer:
              "New student accounts start with Starter hero Vanguard Operative and 500 coins. Additional characters are unlocked directly through gold coins earned inside matches.",
          },
        ];

  const animOptions: { key: SharedAnimationKey; labelEn: string; labelBn: string }[] = [
    { key: "idle", labelEn: "Idle", labelBn: "স্ট্যান্ড" },
    { key: "walk", labelEn: "Walk", labelBn: "হাঁটা" },
    { key: "run", labelEn: "Run", labelBn: "দৌড়" },
    { key: "sneak", labelEn: "Stance", labelBn: "স্ট্যান্স" },
    { key: "victory", labelEn: "Victory", labelBn: "বিজয়" },
  ];

  return (
    <PublicLayout>
      {/* 1. HERO SECTION */}
      <section className="relative overflow-hidden border-b border-border/60">
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-x-0 -top-40 h-96 bg-[radial-gradient(ellipse_at_top,hsl(var(--primary)/0.18),transparent_65%)]"
        />
        <div className="mx-auto max-w-7xl px-4 py-14 sm:px-6 lg:px-8 lg:py-20">
          <div className="grid grid-cols-1 items-center gap-10 lg:grid-cols-12">
            {/* Hero Copy */}
            <motion.div
              initial={reduced ? false : { opacity: 0, y: 18 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.5, ease: [0.22, 1, 0.36, 1] }}
              className="lg:col-span-6 space-y-6"
            >
              <Badge variant="outline" className="border-primary/30 bg-primary/10 text-primary px-3 py-1">
                {language === "bn" ? "এআই-চালিত ৩ডি লার্নিং প্ল্যাটফর্ম" : "Interactive 3D Learning Platform"}
              </Badge>

              <h1 className="type-display text-foreground">
                {language === "bn"
                  ? "পাঠ্যবইয়ের অধ্যায় শিখুন ৩ডি অ্যারেনায় খেলে।"
                  : "Turn textbook chapters into playable 3D missions."}
              </h1>

              <p className="type-body text-muted-foreground max-w-xl">
                {language === "bn"
                  ? "বইয়ের পাতা বা এনসিটিবি অধ্যায় থেকে তৈরি ৪-ধাপের এস্কেপ মিশন খেলুন, এআই টিউটরের সাথে শিখুন এবং খাতার সমাধান যাচাই করে এগিয়ে যান।"
                  : "Solve chapter puzzles in third-person 3D arenas, learn with an adaptive AI Tutor, and unlock doors with handwritten notebook proof."}
              </p>

              <div className="flex flex-wrap items-center gap-3 pt-1">
                {user ? (
                  <Button asChild size="lg" className="gap-2">
                    <Link href={dashboardHref}>
                      <span>{language === "bn" ? "ড্যাশবোর্ডে যান" : "Go to dashboard"}</span>
                      <ArrowRight className="h-4 w-4" />
                    </Link>
                  </Button>
                ) : (
                  <Button asChild size="lg" className="gap-2">
                    <Link href="/signup">
                      <span>{language === "bn" ? "শুরু করুন" : "Get started free"}</span>
                      <ArrowRight className="h-4 w-4" />
                    </Link>
                  </Button>
                )}

                <Button asChild size="lg" variant="outline" className="gap-2">
                  <Link href="/games">
                    <Play className="h-4 w-4 text-primary" />
                    <span>{language === "bn" ? "৩ডি অ্যারেনা দেখুন" : "Explore 3D Arenas"}</span>
                  </Link>
                </Button>
              </div>
            </motion.div>

            {/* Live 3D Hero Stage */}
            <motion.div
              initial={reduced ? false : { opacity: 0, scale: 0.98 }}
              animate={{ opacity: 1, scale: 1 }}
              transition={{ duration: 0.55, delay: 0.1, ease: [0.22, 1, 0.36, 1] }}
              className="lg:col-span-6"
            >
              <Card className="overflow-hidden border-border/80 bg-card/90 shadow-elevated">
                <div className="flex items-center justify-between border-b border-border px-5 py-3.5">
                  <div>
                    <div className="text-sm font-semibold text-foreground">
                      {language === "bn" ? activeChar.nameBn : activeChar.nameEn}
                    </div>
                    <div className="text-xs text-muted-foreground">
                      {language === "bn" ? activeChar.titleBn : activeChar.titleEn}
                    </div>
                  </div>
                  <Badge variant="secondary" className="gap-1">
                    {activeChar.price === 0 ? (
                      <span>{language === "bn" ? "ফ্রি স্টার্টার" : "Starter"}</span>
                    ) : (
                      <>
                        <Coins className="h-3 w-3 text-amber-500" />
                        <span>{activeChar.price}</span>
                      </>
                    )}
                  </Badge>
                </div>

                <div className="relative h-[360px] sm:h-[420px] w-full bg-background/60">
                  <LazyCharacterStage
                    character={activeChar}
                    animationState={animState}
                    heightClass="h-full"
                    autoRotate
                  />
                </div>

                <div className="border-t border-border bg-muted/30 px-4 py-3 space-y-3">
                  <div className="flex flex-wrap items-center gap-1.5">
                    {animOptions.map((opt) => (
                      <Button
                        key={opt.key}
                        type="button"
                        size="sm"
                        variant={animState === opt.key ? "default" : "outline"}
                        onClick={() => setAnimState(opt.key)}
                        className="h-7 px-2.5 text-xs"
                      >
                        {language === "bn" ? opt.labelBn : opt.labelEn}
                      </Button>
                    ))}
                  </div>
                  <div className="grid grid-cols-3 gap-2">
                    {CHARACTERS_3D.map((char, idx) => (
                      <button
                        key={char.id}
                        type="button"
                        onClick={() => setSelectedCharIdx(idx)}
                        className={`rounded-lg border p-2 text-left transition-colors ${
                          selectedCharIdx === idx
                            ? "border-primary bg-primary/10"
                            : "border-border bg-card hover:bg-muted/60"
                        }`}
                      >
                        <div className="truncate text-xs font-semibold text-foreground">
                          {language === "bn" ? char.nameBn : char.nameEn}
                        </div>
                        <div className="text-[11px] text-muted-foreground">
                          {char.price === 0
                            ? language === "bn"
                              ? "স্টার্টার"
                              : "Starter"
                            : `${char.price} Coins`}
                        </div>
                      </button>
                    ))}
                  </div>
                </div>
              </Card>
            </motion.div>
          </div>
        </div>
      </section>

      {/* 2. VERIFIABLE NUMBERS + MARQUEE */}
      <section className="border-b border-border/60 bg-card/40">
        <div className="mx-auto max-w-7xl px-4 py-10 sm:px-6 lg:px-8">
          <div className="grid grid-cols-2 gap-6 md:grid-cols-4">
            {metrics.map((m, idx) => (
              <StaggerItem key={m.labelEn} index={idx}>
                <div className="rounded-xl border border-border/70 bg-card p-5 text-center">
                  <div className="text-3xl sm:text-4xl font-bold tracking-tight text-primary font-mono">
                    <CountUpNumber target={m.value} />
                  </div>
                  <div className="mt-1 text-xs sm:text-sm text-muted-foreground">
                    {language === "bn" ? m.labelBn : m.labelEn}
                  </div>
                </div>
              </StaggerItem>
            ))}
          </div>
        </div>

        {/* Continuous Marquee Strip */}
        <div className="overflow-hidden border-t border-border/60 bg-muted/25 py-3">
          <div className={reduced ? "flex flex-wrap justify-center gap-4 px-4" : "flex w-max gap-4"}>
            <motion.div
              className="flex shrink-0 items-center gap-3 pr-3"
              animate={reduced ? undefined : { x: ["0%", "-50%"] }}
              transition={
                reduced
                  ? undefined
                  : { duration: 28, repeat: Infinity, ease: "linear" }
              }
            >
              {[...marqueeTags, ...marqueeTags].map((tag, i) => (
                <span
                  key={`${tag}-${i}`}
                  className="inline-flex items-center gap-2 rounded-full border border-border bg-card px-4 py-1.5 text-xs font-medium text-muted-foreground whitespace-nowrap"
                >
                  <span className="h-1.5 w-1.5 rounded-full bg-primary" />
                  {tag}
                </span>
              ))}
            </motion.div>
          </div>
        </div>
      </section>

      {/* 3. HOW IT WORKS (3 STEPS) */}
      <section id="how-it-works" className="mx-auto max-w-7xl px-4 py-16 sm:px-6 lg:px-8 lg:py-24">
        <FadeIn className="max-w-2xl space-y-2 mb-12">
          <div className="text-xs font-semibold uppercase tracking-wider text-primary">
            {language === "bn" ? "কাজের পদ্ধতি" : "How it works"}
          </div>
          <h2 className="type-h1 text-foreground">
            {language === "bn"
              ? "তিনটি সহজ ধাপে অধ্যায় আয়ত্ত করুন"
              : "From textbook chapter to verified mastery in three steps"}
          </h2>
        </FadeIn>

        <div className="grid grid-cols-1 gap-6 md:grid-cols-3">
          {steps.map((step, idx) => {
            const Icon = step.icon;
            return (
              <StaggerItem key={step.num} index={idx}>
                <Card className="h-full border-border/80 hover:border-primary/40 transition-colors">
                  <CardContent className="p-6 space-y-4">
                    <div className="flex items-center justify-between">
                      <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-primary/15 text-primary">
                        <Icon className="h-5 w-5" />
                      </div>
                      <span className="text-xs font-mono font-semibold text-muted-foreground">
                        {step.num}
                      </span>
                    </div>
                    <h3 className="type-h3 text-foreground">
                      {language === "bn" ? step.titleBn : step.titleEn}
                    </h3>
                    <p className="text-sm text-muted-foreground leading-relaxed">
                      {language === "bn" ? step.descBn : step.descEn}
                    </p>
                  </CardContent>
                </Card>
              </StaggerItem>
            );
          })}
        </div>
      </section>

      {/* 4. GAMES PREVIEW */}
      <section id="games" className="border-y border-border/60 bg-card/30">
        <div className="mx-auto max-w-7xl px-4 py-16 sm:px-6 lg:px-8 lg:py-24">
          <div className="flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between mb-10">
            <div className="space-y-2 max-w-2xl">
              <div className="text-xs font-semibold uppercase tracking-wider text-primary">
                {language === "bn" ? "৩ডি অ্যারেনা মিশন" : "Playable Arenas"}
              </div>
              <h2 className="type-h1 text-foreground">
                {language === "bn"
                  ? "বিষয়ভিত্তিক ৩ডি পরিবেশে অনুশীলন"
                  : "Four themed arenas built for active problem-solving"}
              </h2>
            </div>
            <Button asChild variant="outline" className="w-fit gap-2">
              <Link href="/games">
                <span>{language === "bn" ? "সব অ্যারেনা দেখুন" : "View all arenas"}</span>
                <ArrowRight className="h-4 w-4" />
              </Link>
            </Button>
          </div>

          <div className="grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-4">
            {ARENA_3D_MODES.map((mode, idx) => (
              <StaggerItem key={mode.id} index={idx}>
                <Card className="h-full flex flex-col justify-between hover:border-primary/40 transition-colors">
                  <CardContent className="p-5 space-y-3">
                    <div className="flex items-center justify-between gap-2">
                      <Badge variant="outline" className="text-[11px]">
                        {mode.difficulty}
                      </Badge>
                      <span className="text-xs font-mono font-semibold text-amber-500">
                        +{mode.coinReward} Coins
                      </span>
                    </div>
                    <div>
                      <h3 className="text-base font-semibold text-foreground">
                        {language === "bn" ? mode.nameBn : mode.nameEn}
                      </h3>
                      <p className="text-xs font-medium text-primary mt-0.5">
                        {language === "bn" ? mode.subjectBn : mode.subjectEn}
                      </p>
                    </div>
                    <p className="text-xs text-muted-foreground leading-relaxed">
                      {language === "bn" ? mode.descBn : mode.descEn}
                    </p>
                  </CardContent>
                  <div className="px-5 pb-5">
                    <Button asChild size="sm" variant="secondary" className="w-full gap-1.5">
                      <Link href={user ? `/app/escape/${mode.roomId}?arena=${mode.arenaType}` : "/games"}>
                        <Play className="h-3.5 w-3.5" />
                        <span>{language === "bn" ? "প্রবেশ করুন" : "Preview mission"}</span>
                      </Link>
                    </Button>
                  </div>
                </Card>
              </StaggerItem>
            ))}
          </div>
        </div>
      </section>

      {/* 5. CHARACTERS & REWARDS */}
      <section className="mx-auto max-w-7xl px-4 py-16 sm:px-6 lg:px-8 lg:py-24">
        <FadeIn className="max-w-2xl space-y-2 mb-10">
          <div className="text-xs font-semibold uppercase tracking-wider text-primary">
            {language === "bn" ? "ক্যারেক্টার ও রিওয়ার্ড" : "Characters & Progression"}
          </div>
          <h2 className="type-h1 text-foreground">
            {language === "bn"
              ? "পড়াশোনার কয়েন দিয়ে নতুন হিরো আনলক করুন"
              : "Earn coins through mastery, unlock new 3D heroes"}
          </h2>
          <p className="text-sm text-muted-foreground">
            {language === "bn"
              ? "প্রতিটি মিশন ও খাতার প্রমাণ শেষে গোল্ড কয়েন ও এক্সপি জমা হয়।"
              : "Every completed chapter and verified proof awards XP and coins with real syllabus progression."}
          </p>
        </FadeIn>

        <div className="grid grid-cols-1 gap-5 md:grid-cols-3">
          {CHARACTERS_3D.map((char, idx) => (
            <StaggerItem key={char.id} index={idx}>
              <Card className="h-full border-border/80">
                <CardContent className="p-6 space-y-4">
                  <div className="flex items-center justify-between">
                    <Badge variant="outline">{char.rarity}</Badge>
                    <span className="text-xs font-mono font-semibold text-amber-500">
                      {char.price === 0 ? "Free Starter" : `${char.price} Coins`}
                    </span>
                  </div>
                  <div>
                    <h3 className="text-lg font-semibold text-foreground">
                      {language === "bn" ? char.nameBn : char.nameEn}
                    </h3>
                    <p className="text-xs text-muted-foreground mt-1">
                      {language === "bn" ? char.loreBn : char.loreEn}
                    </p>
                  </div>
                  <div className="grid grid-cols-2 gap-3 pt-2 border-t border-border/70 text-xs">
                    <div>
                      <div className="text-muted-foreground">
                        {language === "bn" ? "গতি" : "Speed"}
                      </div>
                      <div className="font-mono font-semibold text-foreground">
                        {char.speedStat}/100
                      </div>
                    </div>
                    <div>
                      <div className="text-muted-foreground">
                        {language === "bn" ? "বোনাস" : "Coin Bonus"}
                      </div>
                      <div className="font-mono font-semibold text-primary">
                        +{char.bonusCoinPct}%
                      </div>
                    </div>
                  </div>
                </CardContent>
              </Card>
            </StaggerItem>
          ))}
        </div>
      </section>

      {/* 6. FOR TEACHERS */}
      <section id="for-teachers" className="border-y border-border/60 bg-card/30">
        <div className="mx-auto max-w-7xl px-4 py-16 sm:px-6 lg:px-8 lg:py-24">
          <div className="grid grid-cols-1 items-center gap-10 lg:grid-cols-12">
            <FadeIn className="lg:col-span-6 space-y-5">
              <div className="inline-flex items-center gap-2 text-xs font-semibold uppercase tracking-wider text-primary">
                <School className="h-4 w-4" />
                <span>{language === "bn" ? "শিক্ষকদের জন্য" : "For Teachers & Institutions"}</span>
              </div>
              <h2 className="type-h1 text-foreground">
                {language === "bn"
                  ? "ব্যাচ পরিচালনা এবং হাতে লেখা খাতার সমাধান যাচাই এক জায়গায়"
                  : "Assign chapter missions and inspect student notebook proofs"}
              </h2>
              <p className="text-sm text-muted-foreground leading-relaxed">
                {language === "bn"
                  ? "জয়েন কোডের মাধ্যমে ক্লাস ব্যাচ খুলুন, শিক্ষার্থীদের দুর্বল অধ্যায় শনাক্ত করুন এবং এক ক্লিকে রিপোর্ট ডাউনলোড করুন।"
                  : "Create classroom batches with shareable join codes, monitor real-time completion, inspect handwritten proofs, and export progress CSV reports."}
              </p>
              <ul className="space-y-2.5 text-sm text-foreground">
                {[
                  language === "bn" ? "শ্রেণি ও ব্যাচভিত্তিক জয়েন কোড" : "Batch management with 6-character join codes",
                  language === "bn" ? "অধ্যায়ভিত্তিক এস্কেপ হোমওয়ার্ক অ্যাসাইন" : "Chapter mission assignments with due dates",
                  language === "bn" ? "হাতে লেখা খাতার স্কোর ও এআই মূল্যায়ন" : "Handwritten khata grading review & CSV export",
                ].map((bullet) => (
                  <li key={bullet} className="flex items-center gap-2.5">
                    <CheckCircle2 className="h-4 w-4 text-primary shrink-0" />
                    <span>{bullet}</span>
                  </li>
                ))}
              </ul>
              <div className="pt-2">
                <Button asChild variant="outline" className="gap-2">
                  <Link href="/for-teachers">
                    <span>{language === "bn" ? "শিক্ষক পোর্টাল সম্পর্কে জানুন" : "Explore Teacher Workspace"}</span>
                    <ArrowRight className="h-4 w-4" />
                  </Link>
                </Button>
              </div>
            </FadeIn>

            <FadeIn delay={0.1} className="lg:col-span-6">
              <Card className="border-border/80 bg-card p-6 space-y-4">
                <div className="flex items-center justify-between border-b border-border pb-3">
                  <div className="flex items-center gap-2">
                    <Users className="h-4 w-4 text-primary" />
                    <span className="text-sm font-semibold text-foreground">
                      {language === "bn" ? "এআই টিউটর ও ব্যাচ সিঙ্ক" : "Classroom & AI Tutor Highlights"}
                    </span>
                  </div>
                  <Badge variant="outline">Class 1-12</Badge>
                </div>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 text-xs">
                  {[
                    {
                      icon: Sparkles,
                      title: language === "bn" ? "ব্লুম অ্যাডাপ্টিভ টিউটর" : "Bloom Adaptive Tutor",
                      desc: language === "bn" ? "উত্তরের সময় ও নির্ভুলতা অনুযায়ী প্রশ্ন স্তর পরিবর্তন" : "Scales across Bloom levels 1-6 using response latency",
                    },
                    {
                      icon: Camera,
                      title: language === "bn" ? "ভিজ্যুয়াল খাতা বিশ্লেষক" : "Visual Khata Analyzer",
                      desc: language === "bn" ? "হাতে লেখা ধাপে ধাপে গাণিতিক সমাধান যাচাই" : "Reviews intermediate algebraic and derivation steps",
                    },
                    {
                      icon: Shield,
                      title: language === "bn" ? "রোল-ভিত্তিক নিরাপত্তা" : "Role-Isolated Access",
                      desc: language === "bn" ? "শিক্ষার্থী ও শিক্ষকের আলাদা ওয়ার্কস্পেস" : "Separate workspaces for students, teachers, and admins",
                    },
                    {
                      icon: Users,
                      title: language === "bn" ? "কো-অপ ও ১ বনাম ১" : "Squad & 1v1 Modes",
                      desc: language === "bn" ? "রুম কোডের মাধ্যমে একসাথে অনুশীলন" : "Room-code practice sessions with live squad progress",
                    },
                  ].map((item) => {
                    const ItemIcon = item.icon;
                    return (
                      <div key={item.title} className="rounded-lg border border-border bg-muted/30 p-3.5 space-y-1.5">
                        <div className="flex items-center gap-2 font-semibold text-foreground">
                          <ItemIcon className="h-3.5 w-3.5 text-primary" />
                          <span>{item.title}</span>
                        </div>
                        <p className="text-muted-foreground leading-snug">{item.desc}</p>
                      </div>
                    );
                  })}
                </div>
              </Card>
            </FadeIn>
          </div>
        </div>
      </section>

      {/* 7. FAQ */}
      <section className="mx-auto max-w-4xl px-4 py-16 sm:px-6 lg:px-8 lg:py-24">
        <FadeIn className="text-center space-y-2 mb-10">
          <div className="text-xs font-semibold uppercase tracking-wider text-primary">
            {language === "bn" ? "সাধারণ প্রশ্নোত্তর" : "FAQ"}
          </div>
          <h2 className="type-h1 text-foreground">
            {language === "bn" ? "প্রয়োজনীয় প্রশ্নের উত্তর" : "Frequently asked questions"}
          </h2>
        </FadeIn>

        <Accordion items={faqItems} />
      </section>

      {/* 8. FINAL CTA */}
      <section className="border-t border-border/60 bg-card/40">
        <div className="mx-auto max-w-4xl px-4 py-16 sm:px-6 lg:px-8 text-center space-y-5">
          <h2 className="type-h1 text-foreground">
            {language === "bn"
              ? "আপনার প্রথম ৩ডি মিশন শুরু করতে প্রস্তুত?"
              : "Ready to turn studying into an active 3D mission?"}
          </h2>
          <p className="text-sm text-muted-foreground max-w-xl mx-auto">
            {language === "bn"
              ? "বিনামূল্যে অ্যাকাউন্ট তৈরি করুন অথবা ডেমো অ্যাকাউন্ট দিয়ে প্ল্যাটফর্মটি ঘুরে দেখুন।"
              : "Create an account in seconds or explore directly using our demo workspaces."}
          </p>
          <div className="flex flex-wrap items-center justify-center gap-3 pt-2">
            <Button asChild size="lg" className="gap-2">
              <Link href={user ? dashboardHref : "/signup"}>
                <span>
                  {user
                    ? language === "bn"
                      ? "ড্যাশবোর্ডে যান"
                      : "Go to dashboard"
                    : language === "bn"
                    ? "ফ্রি অ্যাকাউন্ট খুলুন"
                    : "Get started free"}
                </span>
                <ArrowRight className="h-4 w-4" />
              </Link>
            </Button>
            {!user && (
              <Button asChild size="lg" variant="outline">
                <Link href="/demo">
                  {language === "bn" ? "ডেমো দেখুন" : "Try demo accounts"}
                </Link>
              </Button>
            )}
          </div>
        </div>
      </section>
    </PublicLayout>
  );
}
