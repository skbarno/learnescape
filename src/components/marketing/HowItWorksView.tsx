"use client";

import React from "react";
import Link from "next/link";
import { useLanguage } from "@/lib/language-context";
import { PublicLayout } from "@/components/layout/PublicLayout";
import { Card, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { UserCheck, BookOpen, GitBranch, TrendingUp, Sparkles, ArrowRight } from "lucide-react";

export function HowItWorksView() {
  const { language } = useLanguage();

  const stages = [
    {
      icon: UserCheck,
      titleEn: "1. Adaptive Diagnostic Profiling",
      titleBn: "১. অ্যাডাপ্টিভ ডায়াগনস্টিক প্রোফাইলিং",
      descEn:
        "Four targeted Physics and Chemistry probes calibrate your baseline Bloom tier (L1-L6), per-topic mastery, average response latency, and initial misconceptions.",
      descBn:
        "৪টি নির্দিষ্ট প্রশ্নের মাধ্যমে আপনার প্রাথমিক ব্লুম স্তর, বিষয়ভিত্তিক দক্ষতা, প্রতিক্রিয়া সময় এবং ভুল ধারণা শনাক্ত হয়।",
    },
    {
      icon: GitBranch,
      titleEn: "2. Four-Quadrant Bloom + Latency Adaptation",
      titleBn: "২. ৪-স্তরের ব্লুম ও রেসপন্স-সময় নীতি",
      descEn:
        "Fast+correct advances Bloom level. Fast+wrong (<=3.5s) flags a rapid slip, holds difficulty, and offers a hint. Slow+wrong (>3.5s) steps down and re-teaches with a textbook passage.",
      descBn:
        "দ্রুত সঠিক উত্তরে স্তর বাড়ে, দ্রুত ভুল উত্তরে (<=৩.৫ সে.) স্তর ঠিক রেখে ক্লু দেওয়া হয় এবং ধীর ভুল উত্তরে পাঠ্যবইয়ের ব্যাখ্যা দেখানো হয়।",
    },
    {
      icon: BookOpen,
      titleEn: "3. Grounded OpenStax & NCTB Curriculum RAG",
      titleBn: "৩. OpenStax ও NCTB কারিকুলাম র‍্যাগ",
      descEn:
        "Hybrid sparse-embedding and keyword re-ranking retrieves passages with explicit CC BY 4.0 and NCTB citations, abstaining honestly when similarity falls below 0.14.",
      descBn:
        "প্রতিটি প্রশ্ন ও উত্তরের পেছনে নির্দিষ্ট পাঠ্যবইয়ের রেফারেন্স যুক্ত থাকে এবং অপ্রাসঙ্গিক প্রশ্নে অনুমান করা হয় না।",
    },
    {
      icon: TrendingUp,
      titleEn: "4. Equivalent Pre/Post Normalized Gain g",
      titleBn: "৪. প্রি ও পোস্ট নর্মালাইজড গেইন g",
      descEn:
        "Distinct baseline Form A and post-practice Form B assessments measure genuine score gain g = (post - pre)/(100 - pre) alongside an optional 3D single-player arena.",
      descBn:
        "ভিন্ন প্রশ্নের প্রি ও পোস্ট পরীক্ষার মাধ্যমে প্রকৃত শেখার উন্নতি g পরিমাপ করা হয় এবং ৩ডি অ্যারেনায় অনুশীলন করা যায়।",
    },
  ];

  return (
    <PublicLayout>
      <section className="mx-auto max-w-5xl px-4 py-14 sm:px-6 lg:px-8 space-y-12">
        <div className="space-y-3">
          <Badge variant="outline" className="text-primary border-primary/30 bg-primary/10">
            {language === "bn" ? "এআই শিক্ষক পদ্ধতি" : "Adaptive AI Pedagogy"}
          </Badge>
          <h1 className="type-display text-foreground">
            {language === "bn"
              ? "প্রতিটি শিক্ষার্থীর গতি ও ভুলের ধরন অনুযায়ী শেখার পথ"
              : "How Learnescape adapts to pace, slips, and conceptual gaps"}
          </h1>
          <p className="type-body text-muted-foreground max-w-2xl">
            {language === "bn"
              ? "ডায়াগনস্টিক প্রোফাইলিং, ৪-স্তরের ব্লুম নীতি, পাঠ্যবই-ভিত্তিক সাইটেশন এবং পরিমাপযোগ্য স্কোর উন্নতি।"
              : "Four transparent stages built around cognitive demand, response latency, curriculum grounding, and measured learning gain."}
          </p>
        </div>

        <div className="grid grid-cols-1 gap-5 sm:grid-cols-2">
          {stages.map((c, idx) => {
            const Icon = c.icon;
            return (
              <Card key={c.titleEn}>
                <CardContent className="p-6 space-y-3">
                  <div className="flex items-center justify-between">
                    <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-primary/15 text-primary">
                      <Icon className="h-5 w-5" />
                    </div>
                    <span className="text-xs font-mono text-muted-foreground">0{idx + 1}</span>
                  </div>
                  <h2 className="type-h3 text-foreground">
                    {language === "bn" ? c.titleBn : c.titleEn}
                  </h2>
                  <p className="text-sm text-muted-foreground leading-relaxed">
                    {language === "bn" ? c.descBn : c.descEn}
                  </p>
                </CardContent>
              </Card>
            );
          })}
        </div>

        <Card>
          <CardContent className="p-6 sm:p-8 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-6">
            <div className="space-y-2 max-w-xl">
              <div className="inline-flex items-center gap-2 text-xs font-semibold uppercase tracking-wider text-primary">
                <Sparkles className="h-4 w-4" />
                <span>{language === "bn" ? "স্বচ্ছ এআই ট্রেস" : "Inspectable 9-Agent Execution"}</span>
              </div>
              <h2 className="type-h2 text-foreground">
                {language === "bn"
                  ? "প্রতিটি প্রশ্নের কারণ ও পাঠ্যবইয়ের প্রমাণ দেখুন"
                  : "See why every question is selected in real time"}
              </h2>
              <p className="text-sm text-muted-foreground">
                {language === "bn"
                  ? "ডেমো পেজে যেকোনো লগইন ছাড়াই ৯০ সেকেন্ডে পুরো অ্যাডাপ্টিভ লুপ পরীক্ষা করুন।"
                  : "Step through profiling, RAG retrieval, prompt guardrails, and normalized gain live without creating an account."}
              </p>
            </div>
            <Button asChild size="lg" className="shrink-0 gap-2">
              <Link href="/demo">
                <span>{language === "bn" ? "৯০-সেকেন্ড ডেমো" : "Launch 90s Demo"}</span>
                <ArrowRight className="h-4 w-4" />
              </Link>
            </Button>
          </CardContent>
        </Card>
      </section>
    </PublicLayout>
  );
}
