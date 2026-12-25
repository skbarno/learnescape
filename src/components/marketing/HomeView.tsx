"use client";

import React, { useEffect, useRef, useState } from "react";
import Link from "next/link";
import dynamic from "next/dynamic";
import { motion, useInView, useReducedMotion } from "framer-motion";
import { useLanguage } from "@/lib/language-context";
import { useAuth } from "@/lib/auth-context";
import { CHARACTERS_3D } from "@/lib/characters";
import { PublicLayout } from "@/components/layout/PublicLayout";
import { ScrollStorySection } from "@/components/marketing/ScrollStorySection";
import { TryItNowSection } from "@/components/marketing/TryItNowSection";
import { FadeIn, StaggerItem } from "@/components/shared/MotionPrimitives";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Card, CardContent } from "@/components/ui/card";
import { Accordion } from "@/components/ui/accordion";
import {
  ArrowRight,
  BookOpen,
  Gamepad2,
  Trophy,
  Users,
  Sparkles,
  Play,
  Coins,
  ShieldCheck,
  Layers,
  Upload,
} from "lucide-react";

const LazyHeroArena = dynamic(
  () =>
    import("@/components/marketing/HeroInteractiveArena3D").then(
      (mod) => mod.HeroInteractiveArena3D
    ),
  {
    ssr: false,
    loading: () => (
      <div className="rounded-2xl border border-primary/30 bg-[#091311] overflow-hidden">
        <div className="h-10 border-b border-white/10 bg-black/40" />
        <div className="relative h-[380px] sm:h-[430px] w-full">
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img
            src="/media/hero-poster.png"
            alt="Learnescape 3D Hero Preview"
            className="h-full w-full object-cover opacity-80"
          />
        </div>
        <div className="h-24 border-t border-white/10 bg-black/50" />
      </div>
    ),
  }
);

function CountUpMetric({ target, suffix = "" }: { target: number; suffix?: string }) {
  const ref = useRef<HTMLSpanElement | null>(null);
  const inView = useInView(ref, { once: true, amount: 0.4 });
  const reduced = useReducedMotion();
  const [val, setVal] = useState<number>(reduced ? target : 0);

  useEffect(() => {
    if (!inView || reduced) {
      setVal(target);
      return;
    }
    const start = performance.now();
    const duration = 900;
    let raf = 0;
    const step = (now: number) => {
      const progress = Math.min(1, (now - start) / duration);
      const eased = 1 - Math.pow(1 - progress, 3);
      setVal(Math.round(eased * target));
      if (progress < 1) raf = requestAnimationFrame(step);
    };
    raf = requestAnimationFrame(step);
    return () => cancelAnimationFrame(raf);
  }, [inView, target, reduced]);

  return (
    <span ref={ref}>
      {val.toLocaleString("en-US")}
      {suffix}
    </span>
  );
}

export function HomeView() {
  const { language } = useLanguage();
  const { user } = useAuth();
  const reduced = useReducedMotion();
  const [glowPos, setGlowPos] = useState<{ x: number; y: number }>({ x: 50, y: 20 });
  const [racePctA, setRacePctA] = useState(42);
  const [racePctB, setRacePctB] = useState(34);

  useEffect(() => {
    if (reduced) return;
    const id = setInterval(() => {
      setRacePctA((v) => (v >= 96 ? 25 : v + 8));
      setRacePctB((v) => (v >= 92 ? 18 : v + 7));
    }, 1800);
    return () => clearInterval(id);
  }, [reduced]);

  const dashboardHref = user?.role === "admin" ? "/admin" : "/app";

  const realStats = [
    {
      num: 4,
      suffix: "",
      titleBn: "টি ফ্ল্যাগশিপ ৩ডি অধ্যায় (৯ম-১০ম শ্রেণি)",
      titleEn: "Flagship 3D Chapters (Grades 9-10)",
    },
    {
      num: 1366,
      suffix: "+",
      titleBn: "পাঠ্যবইয়ের পৃষ্ঠা ও রেফারেন্স অংশ (RAG)",
      titleEn: "Indexed Physics Textbook Passages",
    },
    {
      num: 6,
      suffix: "",
      titleBn: "ধরনের প্রশ্ন, যন্ত্র ও খাতা মূল্যায়ন",
      titleEn: "Task & Handwriting Modes",
    },
    {
      num: 7,
      suffix: "",
      titleBn: "টি হাতে-কলমে স্টেশন প্রতি ল্যাবে",
      titleEn: "Hands-on Stations per Lab",
    },
  ];

  const classCards = [
    {
      titleBn: "১ম - ৫ম শ্রেণি (প্রাথমিক)",
      titleEn: "Class 1 - 5 (Primary)",
      statusBn: "নিজস্ব বই/নোট আপলোড · প্রি-লোড যুক্ত হচ্ছে",
      statusEn: "Custom Upload Ready · Built-in Index Pending",
      ready: false,
      href: "/signup",
    },
    {
      titleBn: "৬ষ্ঠ - ৮ম শ্রেণি (মাধ্যমিক)",
      titleEn: "Class 6 - 8 (Junior High)",
      statusBn: "নিজস্ব PDF আপলোড · প্রি-লোড যুক্ত হচ্ছে",
      statusEn: "Custom PDF Ready · Built-in Index Pending",
      ready: false,
      href: "/signup",
    },
    {
      titleBn: "৯ম - ১০ম শ্রেণি (এসএসসি ফ্ল্যাগশিপ)",
      titleEn: "Class 9 - 10 (SSC Flagship)",
      statusBn: "৪টি ৩ডি অধ্যায় + ১৩-অধ্যায় পদার্থবিজ্ঞান RAG লাইভ",
      statusEn: "4 Flagship 3D Ch. + 13-Ch Physics RAG Live",
      ready: true,
      href: "/app/escape/phy-c9-ch01",
    },
    {
      titleBn: "১১শ - ১২শ ও যেকোনো বিষয় (অন্যান্য)",
      titleEn: "Class 11-12 & Any Uploaded Book",
      statusBn: "নিজস্ব PDF বা নোট থেকে তাৎক্ষণিক ৩ডি গেম",
      statusEn: "Instant 3D Game From Uploaded PDFs & Notes",
      ready: true,
      href: "/signup",
    },
  ];

  const marqueeTopics = [
    { num: 1, titleBn: "বাংলা ও সাহিত্য", titleEn: "Bangla & Literature", tagBn: "১ম - ১২শ শ্রেণি", tagEn: "Class 1-12", href: "/signup" },
    { num: 2, titleBn: "গণিত ও জ্যামিতি", titleEn: "Mathematics & Geometry", tagBn: "সকল শ্রেণি", tagEn: "All Grades", href: "/signup" },
    { num: 3, titleBn: "ভৌত রাশি ও পরিমাপ (নমুনা)", titleEn: "Physical Quantities & Units (Sample)", tagBn: "৯ম-১০ম · লাইভ ৩ডি", tagEn: "Live 3D Sample", href: "/app/escape/phy-c9-ch01" },
    { num: 4, titleBn: "রসায়ন ও বিক্রিয়া", titleEn: "Chemistry & Reactions", tagBn: "মাধ্যমিক ও উচ্চমাধ্যমিক", tagEn: "SSC & HSC", href: "/signup" },
    { num: 5, titleBn: "জীববিজ্ঞান ও কোষতত্ত্ব", titleEn: "Biology & Cell Structure", tagBn: "বিজ্ঞান বিভাগ", tagEn: "Science Track", href: "/signup" },
    { num: 6, titleBn: "ইংরেজি গ্রামার ও রিডিং", titleEn: "English Grammar & Reading", tagBn: "সকল শ্রেণি", tagEn: "All Grades", href: "/signup" },
    { num: 7, titleBn: "তথ্য ও যোগাযোগ প্রযুক্তি", titleEn: "ICT & Computing", tagBn: "৬ষ্ঠ - ১২শ শ্রেণি", tagEn: "Class 6-12", href: "/signup" },
    { num: 8, titleBn: "বিশ্ববিদ্যালয় ভর্তি ও উচ্চশিক্ষা", titleEn: "University Admission & Higher Study", tagBn: "নিজস্ব বই আপলোড", tagEn: "Custom Upload", href: "/signup" },
    { num: 9, titleBn: "আন্তর্জাতিক পরীক্ষা (IELTS, SAT ও অন্যান্য)", titleEn: "Global Tests (IELTS, SAT & More)", tagBn: "কাস্টম PDF গেম", tagEn: "Custom PDF Game", href: "/signup" },
    { num: 10, titleBn: "যেকোনো নিজস্ব বই বা হ্যান্ডনোট", titleEn: "Any Personal Book or Study Notes", tagBn: "অন্যান্য ক্যাটাগরি", tagEn: "Others Category", href: "/app/tutor" },
  ];

  const faqItems =
    language === "bn"
      ? [
          {
            id: "faq-1",
            question: "Learnescape-এ পড়াশোনা কীভাবে গেমের মতো হয়?",
            answer:
              "৯ম-১০ম শ্রেণির ৪টি ফ্ল্যাগশিপ বিজ্ঞান অধ্যায় (পদার্থবিজ্ঞান অধ্যায় ১, ২, ৪ এবং রসায়ন অধ্যায় ৫) ও পুরো ১৩-অধ্যায় পদার্থবিজ্ঞান ইনডেক্স আগে থেকে যুক্ত আছে; আর ক্লাস ১-১২ বা যেকোনো নিজের বই/PDF আপলোড করলে তাও ৩ডি এস্কেপ লেভেলে রূপ নেয়।",
          },
          {
            id: "faq-2",
            question: "গণিতের সমীকরণ ও হাতে লেখা খাতা কি সত্যিই যাচাই হয়?",
            answer:
              "হ্যাঁ। সব ভগ্নাংশ, বর্গমূল, মাত্রা ও গতির সূত্র পরিষ্কারভাবে দেখায় এবং খাতায় লেখা অঙ্কের ছবি তুলে আপলোড করলে ধাপে ধাপে ভুল ধরিয়ে দিয়ে শুধরে দেয়।",
          },
          {
            id: "faq-3",
            question: "ক্লাস ১-১২ ছাড়াও কি অন্য যেকোনো বই, ভর্তি প্রস্তুতি বা আন্তর্জাতিক পরীক্ষার জন্য খেলা যাবে?",
            answer:
              "অবশ্যই। 'অন্যান্য' অপশনে গিয়ে বিশ্ববিদ্যালয় ভর্তি পরীক্ষা, চাকরি, উচ্চশিক্ষা, IELTS বা SAT-সহ দুনিয়ার যেকোনো বইয়ের পাতার ছবি বা PDF আপলোড করলেই তা থেকে নতুন ৩ডি এস্কেপ গেম তৈরি হয়ে যাবে।",
          },
          {
            id: "faq-4",
            question: "শিক্ষার্থীদের জন্য নিরাপত্তার ব্যবস্থা কী?",
            answer:
              "লিডারবোর্ডে কেবল ইউজারনেম দেখানো হয় (আসল নাম নয়), অপরিচিত কারো সাথে ফ্রি-টেক্সট চ্যাট নেই, এবং কোনো টাকা খরচ বা লুট-বক্স মেকানিক নেই।",
          },
        ]
      : [
          {
            id: "faq-1",
            question: "How does Learnescape turn any chapter into a game?",
            answer:
              "Four flagship Grade 9-10 STEM chapters (Physics Ch. 1, 2, 4 & Chemistry Ch. 5) plus a full 13-chapter Physics textbook RAG index are pre-loaded; students in Grades 1-12 or exam tracks can also upload any PDF or notes to auto-generate a playable 3D escape lab.",
          },
          {
            id: "faq-2",
            question: "Do equations and handwritten math solutions work reliably?",
            answer:
              "Yes. Fractions, roots, units, and formulas display cleanly, and uploaded photos of handwritten notebook solutions receive step-by-step corrections.",
          },
          {
            id: "faq-3",
            question: "Can I use Learnescape beyond Class 1-12 for university admission, IELTS, SAT, or any book?",
            answer:
              "Yes. Choose the Others category or upload any book pages, university guides, IELTS/SAT prep, or personal PDF inside the app to generate a playable 3D escape game.",
          },
          {
            id: "faq-4",
            question: "Is it safe for school students?",
            answer:
              "Yes. Only handles are shown publicly, stranger free-text chat is blocked in favor of preset quick messages, and there are zero pay-to-win items or loot boxes.",
          },
        ];

  return (
    <PublicLayout>
      {/* 1. HERO = THE REAL GAME */}
      <section
        onMouseMove={(e) => {
          if (reduced) return;
          const rect = e.currentTarget.getBoundingClientRect();
          setGlowPos({
            x: Math.round(((e.clientX - rect.left) / rect.width) * 100),
            y: Math.round(((e.clientY - rect.top) / rect.height) * 100),
          });
        }}
        className="relative overflow-hidden border-b border-border/60"
      >
        {/* Subtle Aurora + Grid Backdrop + Cursor Follow Glow */}
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 opacity-45"
          style={{
            backgroundImage:
              "linear-gradient(to right, rgba(101,146,135,0.08) 1px, transparent 1px), linear-gradient(to bottom, rgba(101,146,135,0.08) 1px, transparent 1px)",
            backgroundSize: "44px 44px",
          }}
        />
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 transition-opacity duration-500"
          style={{
            background: `radial-gradient(620px circle at ${glowPos.x}% ${glowPos.y}%, rgba(16,185,129,0.14), rgba(245,158,11,0.05) 45%, transparent 72%)`,
          }}
        />

        <div className="relative mx-auto max-w-7xl px-4 py-12 sm:px-6 lg:px-8 lg:py-16">
          <div className="grid grid-cols-1 items-center gap-10 lg:grid-cols-12">
            {/* Left Copy */}
            <motion.div
              initial={reduced ? false : { opacity: 0, y: 18 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.5, ease: [0.22, 1, 0.36, 1] }}
              className="lg:col-span-6 space-y-6"
            >
              <div className="flex flex-wrap items-center gap-2">
                <Badge variant="outline" className="border-primary/40 bg-primary/10 text-primary px-3 py-1">
                  {language === "bn" ? "১ম - ১২শ শ্রেণি · যেকোনো বই ও বিষয় · ৩ডি লার্নিং" : "Class 1-12 · Any Book or Exam · 3D Learning"}
                </Badge>
                <Badge className="border-amber-400/40 bg-amber-500/15 text-amber-400 gap-1">
                  <Coins className="h-3 w-3" />
                  <span>{language === "bn" ? "খেলে কয়েন জিতো" : "Earn Mastery Coins"}</span>
                </Badge>
              </div>

              <h1 className="type-display text-foreground tracking-tight">
                {language === "bn" ? (
                  <>
                    যেকোনো অধ্যায়কে পরিণত করো{" "}
                    <span className="bg-gradient-to-r from-emerald-400 via-teal-300 to-amber-400 bg-clip-text text-transparent">
                      ৩ডি মাল্টিপ্লেয়ার এস্কেপ গেমে।
                    </span>
                  </>
                ) : (
                  <>
                    Turn any textbook chapter into a{" "}
                    <span className="bg-gradient-to-r from-emerald-400 via-teal-300 to-amber-400 bg-clip-text text-transparent">
                      3D multiplayer escape game.
                    </span>
                  </>
                )}
              </h1>

              <p className="type-body text-muted-foreground max-w-xl">
                {language === "bn"
                  ? "ক্লাস ১ থেকে ১২ এর সব পাঠ্যবই তো আছেই, পাশাপাশি ভর্তি পরীক্ষা, চাকরি বা বিশ্বের যেকোনো বই ও নোট আপলোড করলেই তৈরি হয় খেলার উপযোগী ৩ডি এস্কেপ গেম। নিচের লাইভ নমুনা ল্যাবে স্টেশনে ক্লিক করে এখনই পরখ করো।"
                  : "Built for Class 1-12 school subjects plus any book, admission guide, or study notes you upload from anywhere - turning topics into interactive 3D escape games. Click any station in the live lab preview to test right here."}{" "}
              </p>

              <div className="flex flex-wrap items-center gap-3 pt-1">
                <Button
                  asChild
                  size="lg"
                  className="gap-2 bg-gradient-to-r from-emerald-600 to-teal-500 text-white hover:from-emerald-500 hover:to-teal-400 shadow-[0_10px_30px_-8px_rgba(16,185,129,0.75)] border-0 transition-transform hover:scale-[1.02]"
                >
                  <Link href={user ? dashboardHref : "/app/escape/phy-c9-ch01"}>
                    <Play className="h-4 w-4" />
                    <span>
                      {user
                        ? language === "bn"
                          ? "আমার ড্যাশবোর্ডে যাও"
                          : "Go to dashboard"
                        : language === "bn"
                        ? "ফ্রি খেলা শুরু করো"
                        : "Start playing free"}
                    </span>
                  </Link>
                </Button>

                <Button asChild size="lg" variant="outline" className="gap-2 hover:border-amber-400/50">
                  <Link href="/#try-it-now">
                    <span>{language === "bn" ? "কীভাবে কাজ করে দেখো" : "See how it works"}</span>
                    <ArrowRight className="h-4 w-4" />
                  </Link>
                </Button>
              </div>
            </motion.div>

            {/* Right Interactive Live 3D Arena */}
            <motion.div
              initial={reduced ? false : { opacity: 0, scale: 0.98 }}
              animate={{ opacity: 1, scale: 1 }}
              transition={{ duration: 0.55, delay: 0.08, ease: [0.22, 1, 0.36, 1] }}
              className="lg:col-span-6"
            >
              <LazyHeroArena language={language} />
            </motion.div>
          </div>
        </div>
      </section>

      {/* 2. REAL MEASURED NUMBERS ONLY */}
      <section className="border-b border-border/60 bg-card/40">
        <div className="mx-auto max-w-7xl px-4 py-10 sm:px-6 lg:px-8">
          <div className="grid grid-cols-2 gap-4 md:grid-cols-4">
            {realStats.map((m, idx) => (
              <StaggerItem key={m.titleEn} index={idx}>
                <div className="rounded-xl border border-border/70 bg-card/80 backdrop-blur-sm p-5 text-center space-y-1 hover:border-primary/40 transition-colors">
                  <div className="text-2xl sm:text-3xl font-bold font-mono tracking-tight bg-gradient-to-r from-emerald-400 to-amber-400 bg-clip-text text-transparent">
                    <CountUpMetric target={m.num} />
                  </div>
                  <div className="text-xs text-muted-foreground font-medium">
                    {language === "bn" ? m.titleBn : m.titleEn}
                  </div>
                </div>
              </StaggerItem>
            ))}
          </div>
        </div>
      </section>

      {/* 3. PINNED SCROLL STORYTELLING */}
      <ScrollStorySection language={language} />

      {/* 4. TRY IT NOW (3 REAL INTERACTIVE TABS + VOICE GUIDE) */}
      <TryItNowSection language={language} />

      {/* 5. MULTI-SUBJECT & CUSTOM UPLOAD MARQUEE */}
      <section id="chapters" className="border-y border-border/60 bg-muted/20 py-10 overflow-hidden">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 mb-5 flex flex-wrap items-center justify-between gap-2">
          <div>
            <div className="text-xs font-semibold uppercase tracking-wider text-primary">
              {language === "bn" ? "পাঠ্যক্রম ও নিজস্ব বই আপলোড" : "School Curriculum & Custom Uploads"}
            </div>
            <h2 className="type-h2 text-foreground">
              {language === "bn"
                ? "শ্রেণি ১-১২ থেকে বিশ্বের যেকোনো বিষয়: সবই এখন ৩ডি এস্কেপ গেম"
                : "Class 1-12 Subjects & Any Uploaded Topic in 3D"}
            </h2>
          </div>
          <Badge variant="outline" className="text-[11px]">
            {language === "bn" ? "১ম-১২শ শ্রেণি ও যেকোনো বই" : "All Subjects & Custom Books"}
          </Badge>
        </div>

        <div className="l2s-marquee-track gap-3 px-4">
          {[...marqueeTopics, ...marqueeTopics].map((item, i) => (
            <Link
              key={`${item.num}-${i}`}
              href={item.href}
              className="shrink-0 rounded-full border border-border/80 bg-card/80 px-4 py-2 text-xs font-medium text-foreground hover:border-primary/60 hover:bg-primary/10 transition-colors flex items-center gap-2"
            >
              <span className="font-mono text-amber-400">#{item.num}</span>
              <span>{language === "bn" ? item.titleBn : item.titleEn}</span>
              <span className="text-[10px] text-muted-foreground">
                {language === "bn" ? item.tagBn : item.tagEn}
              </span>
            </Link>
          ))}
        </div>
      </section>

      {/* 6. CHOOSE YOUR CLASS GRID (HONEST AVAILABILITY) */}
      <section className="mx-auto max-w-7xl px-4 py-14 sm:px-6 lg:px-8">
        <FadeIn className="max-w-2xl space-y-2 mb-8">
          <div className="text-xs font-semibold uppercase tracking-wider text-primary">
            {language === "bn" ? "শ্রেণি নির্বাচন" : "Choose Your Class"}
          </div>
          <h2 className="type-h1 text-foreground">
            {language === "bn" ? "তোমার শ্রেণি অনুযায়ী শুরু করো" : "Pick Your Level Honestly"}
          </h2>
        </FadeIn>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
          {classCards.map((c, idx) => (
            <StaggerItem key={c.titleEn} index={idx}>
              <Card className={`h-full border-border/80 ${c.ready ? "border-primary/40 bg-primary/5" : "bg-card/60"}`}>
                <CardContent className="p-5 flex flex-col justify-between h-full space-y-4">
                  <div className="space-y-2">
                    <Badge variant={c.ready ? "success" : "secondary"} className="text-[10px]">
                      {language === "bn" ? c.statusBn : c.statusEn}
                    </Badge>
                    <h3 className="text-base font-bold text-foreground">
                      {language === "bn" ? c.titleBn : c.titleEn}
                    </h3>
                  </div>
                  <Button asChild size="sm" variant={c.ready ? "default" : "outline"} className="w-full gap-1.5">
                    <Link href={c.href}>
                      {c.href.includes("phy") ? <Gamepad2 className="h-3.5 w-3.5" /> : <Upload className="h-3.5 w-3.5" />}
                      <span>
                        {c.href.includes("phy")
                          ? language === "bn"
                            ? "লাইভ ডেমো খেলো"
                            : "Play Live Demo"
                          : language === "bn"
                          ? "শ্রেণি ও টপিক বাছাই করো"
                          : "Start With Your Book"}
                      </span>
                    </Link>
                  </Button>
                </CardContent>
              </Card>
            </StaggerItem>
          ))}
        </div>
      </section>

      {/* 7. MULTIPLAYER RACE + CHARACTERS & WARDROBE */}
      <section className="border-y border-border/60 bg-card/30 py-14">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
          {/* Multiplayer Preview */}
          <div className="lg:col-span-5 space-y-4">
            <Badge variant="outline" className="border-primary/40 bg-primary/10 text-primary">
              {language === "bn" ? "মাল্টিপ্লেয়ার রেস ও কো-অপ" : "Multiplayer & AI Classmate"}
            </Badge>
            <h2 className="type-h2 text-foreground">
              {language === "bn"
                ? "বন্ধুর সাথে লাইভ রেস, নিরাপদ চ্যাটসহ"
                : "Live Friend Races with Child-Safe Controls"}
            </h2>
            <p className="text-xs text-muted-foreground leading-relaxed">
              {language === "bn"
                ? "রুম কোড শেয়ার করে বন্ধুদের আমন্ত্রণ জানাও। ২০ সেকেন্ডে সহপাঠী না এলে লেবেলযুক্ত এআই সহপাঠী যোগ দেবে।"
                : "Share a 6-digit room invite across browsers; AI classmates auto-fill after 20s if friends are offline."}
            </p>

            <Card className="border-primary/30 bg-[#0b1613] text-white">
              <CardContent className="p-4 space-y-3 text-xs">
                <div className="flex items-center justify-between text-[11px] text-slate-400">
                  <span className="flex items-center gap-1.5">
                    <Users className="h-3.5 w-3.5 text-emerald-400" />
                    <span>{language === "bn" ? "সহপাঠী লাইভ রেস (নমুনা)" : "Live Classmate Race (Sample)"}</span>
                  </span>
                  <ShieldCheck className="h-3.5 w-3.5 text-emerald-400" />
                </div>

                <div className="space-y-1">
                  <div className="flex justify-between font-mono text-[11px]">
                    <span className="text-emerald-300">@tanvir_09 ({language === "bn" ? "নমুনা" : "Sample"})</span>
                    <span>{racePctA}%</span>
                  </div>
                  <div className="h-2 rounded-full bg-white/10 overflow-hidden">
                    <div className="h-full bg-gradient-to-r from-emerald-400 to-cyan-400 transition-all duration-700" style={{ width: `${racePctA}%` }} />
                  </div>
                </div>

                <div className="space-y-1">
                  <div className="flex justify-between font-mono text-[11px]">
                    <span className="text-amber-300">@sathi_ai ({language === "bn" ? "এআই সহপাঠী · নমুনা" : "AI Classmate · Sample"})</span>
                    <span>{racePctB}%</span>
                  </div>
                  <div className="h-2 rounded-full bg-white/10 overflow-hidden">
                    <div className="h-full bg-gradient-to-r from-amber-400 to-rose-400 transition-all duration-700" style={{ width: `${racePctB}%` }} />
                  </div>
                </div>

                <div className="flex flex-wrap gap-1.5 pt-1 text-[10px]">
                  <span className="rounded-full border border-white/15 bg-white/5 px-2.5 py-0.5">দারুণ সমাধান!</span>
                  <span className="rounded-full border border-white/15 bg-white/5 px-2.5 py-0.5">মূল দরজায় চলো!</span>
                </div>
              </CardContent>
            </Card>
          </div>

          {/* Characters & Wardrobe Preview */}
          <div className="lg:col-span-7 space-y-4">
            <div className="flex items-center justify-between">
              <div>
                <div className="text-xs font-semibold uppercase tracking-wider text-amber-400">
                  {language === "bn" ? "ক্যারেক্টার ও ওয়ার্ডরোব" : "Friendly Heroes & Wardrobe"}
                </div>
                <h2 className="type-h2 text-foreground">
                  {language === "bn"
                    ? "পড়াশোনার কয়েন দিয়ে ক্যারেক্টার সাজাও"
                    : "Zero Pay-to-Win: Earn Cosmetics by Studying"}
                </h2>
              </div>
              <Button asChild size="sm" variant="outline">
                <Link href="/app/armory">
                  {language === "bn" ? "সব দেখো" : "Open Wardrobe"}
                </Link>
              </Button>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
              {CHARACTERS_3D.map((char) => (
                <Card key={char.id} className="border-border/80 hover:border-amber-400/50 transition-colors">
                  <CardContent className="p-4 space-y-3 text-xs">
                    <div className="flex items-center justify-between">
                      <span
                        className="h-3 w-3 rounded-full"
                        style={{ backgroundColor: char.accentHex }}
                      />
                      <Badge variant="outline" className="text-[10px] border-amber-500/40 text-amber-400">
                        {char.rarity}
                      </Badge>
                    </div>
                    <div>
                      <div className="text-sm font-bold text-foreground">
                        {language === "bn" ? char.nameBn : char.nameEn}
                      </div>
                      <div className="text-[11px] text-muted-foreground">
                        {language === "bn" ? char.titleBn : char.titleEn}
                      </div>
                    </div>
                    <p className="text-[11px] text-muted-foreground leading-relaxed">
                      {language === "bn" ? char.loreBn : char.loreEn}
                    </p>
                    <div className="pt-2 border-t border-border flex items-center justify-between font-mono text-[11px]">
                      <span className="text-amber-400 flex items-center gap-1">
                        <Coins className="h-3 w-3" />
                        {char.price === 0 ? (language === "bn" ? "ফ্রি" : "Free") : char.price}
                      </span>
                      <span className="text-emerald-400">+{char.bonusCoinPct}% XP</span>
                    </div>
                  </CardContent>
                </Card>
              ))}
            </div>
          </div>
        </div>
      </section>

      {/* 8. FAQ */}
      <section className="mx-auto max-w-4xl px-4 py-14 sm:px-6 lg:px-8">
        <FadeIn className="text-center space-y-2 mb-8">
          <div className="text-xs font-semibold uppercase tracking-wider text-primary">
            {language === "bn" ? "সাধারণ প্রশ্নোত্তর" : "FAQ"}
          </div>
          <h2 className="type-h1 text-foreground">
            {language === "bn" ? "প্রয়োজনীয় প্রশ্নের উত্তর" : "Frequently asked questions"}
          </h2>
        </FadeIn>
        <Accordion items={faqItems} />
      </section>

      {/* 9. FINAL CTA */}
      <section className="mx-auto max-w-6xl px-4 pb-16 sm:px-6 lg:px-8">
        <div className="relative overflow-hidden rounded-3xl border border-primary/40 bg-gradient-to-br from-emerald-950/70 via-card to-amber-950/30 p-8 sm:p-12 text-center space-y-5 shadow-elevated">
          <h2 className="type-h1 text-foreground max-w-2xl mx-auto">
            {language === "bn"
              ? "মুখস্থ নয়, আজ থেকেই ৩ডি এস্কেপ খেলে যেকোনো অধ্যায় শেখা শুরু করো"
              : "Stop cramming. Escape your first chapter in 3D today."}
          </h2>
          <p className="text-sm text-muted-foreground max-w-xl mx-auto">
            {language === "bn"
              ? "লগইন ছাড়াই লাইভ ৩ডি নমুনা ল্যাবটি খেলে দেখো, কিংবা ফ্রি অ্যাকাউন্ট খুলে ক্লাস ১-১২ সহ বিশ্বের যেকোনো বই বা PDF আপলোড করে খেলা শুরু করো।"
              : "Try the live 3D sample lab with zero signup, or create a free account to play Class 1-12 chapters and convert any book, PDF, or study notes into a game."}
          </p>
          <div className="flex flex-wrap justify-center gap-3 pt-2">
            <Button
              asChild
              size="lg"
              className="gap-2 bg-gradient-to-r from-emerald-600 to-teal-500 text-white hover:from-emerald-500 hover:to-teal-400 border-0 shadow-[0_10px_30px_-8px_rgba(16,185,129,0.75)]"
            >
              <Link href="/app/escape/phy-c9-ch01">
                <Gamepad2 className="h-4 w-4" />
                <span>{language === "bn" ? "লাইভ ডেমো গেম খেলো" : "Play Live Demo Free"}</span>
              </Link>
            </Button>
            <Button asChild size="lg" variant="outline">
              <Link href="/signup">
                <span>{language === "bn" ? "ফ্রি অ্যাকাউন্ট খুলুন" : "Create Free Account"}</span>
              </Link>
            </Button>
          </div>
        </div>
      </section>
    </PublicLayout>
  );
}
