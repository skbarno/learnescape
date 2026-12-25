"use client";

import React, { useState, useEffect, useCallback } from "react";
import Link from "next/link";
import { PublicLayout } from "@/components/layout/PublicLayout";
import { PageHeader } from "@/components/shared/PageHeader";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { ChevronLeft, ChevronRight, ArrowRight } from "lucide-react";

interface SlideItem {
  num: number;
  tag: string;
  title: string;
  summary: string;
  points: string[];
  note: string;
}

const SLIDES: SlideItem[] = [
  {
    num: 1,
    tag: "Title & Hook",
    title: "Learnescape: Grounded Bilingual AI Teacher for STEM",
    summary: "Built for LearnSphere AI (International AI Builders Congress 2026) by Team Nexment Global / Sandipta Karmakar Barno.",
    points: [
      "Adaptive tutor personalizing difficulty to both learner accuracy AND response latency.",
      "Curriculum RAG grounded in OpenStax CC BY 4.0 and NCTB Physics & Chemistry.",
      "Live interactive 90-second judge verification available at /demo.",
    ],
    note: "0:00 - 0:20",
  },
  {
    num: 2,
    tag: "Problem",
    title: "Classroom 50:1 Ratios & Blind AI Wrappers",
    summary: "Secondary STEM students cannot afford 1-on-1 tutors, while generic chatbots hallucinate and ignore response timing.",
    points: [
      "Generic LLMs treat a 2-second impulsive guess the same as a 25-second conceptual struggle.",
      "Ungrounded chatbots fabricate answers without citing curriculum textbooks.",
      "Schools and coaching centers lack objective Pre vs Post learning gain measurement.",
    ],
    note: "0:20 - 0:40",
  },
  {
    num: 3,
    tag: "Solution",
    title: "4-Quadrant Adaptive Policy + Grounded RAG",
    summary: "Every learner session runs across 9 single-responsibility agents with full explainability.",
    points: [
      "Short 4-probe diagnostic builds an inspectable learner profile (grade, language, mastery, Bloom, latency).",
      "4-quadrant controller: fast+correct steps up; slow+correct holds; fast+wrong slip holds + shows hint; slow+wrong steps down + re-teaches.",
      "'Why this question?' box explains each prompt alongside OpenStax/NCTB citations.",
    ],
    note: "0:40 - 1:05",
  },
  {
    num: 4,
    tag: "Live Product Magic",
    title: "Interactive Loop, Khata Math & Optional 3D Arena",
    summary: "Built to demonstrate complete mastery verification in under 90 seconds on any connection.",
    points: [
      "Grounded RAG retrieval abstains below similarity 0.14 on off-topic queries.",
      "Socratic 3-tier hint ladder, Bangla human-native Sathi TTS, Khata conceptual review, and PDF-to-3D generation.",
      "3 friendly rigged 3D heroes (Explorer Diya, Scientist Arin, Scholar Tasnim) inside playable escape rooms.",
    ],
    note: "1:05 - 1:45",
  },
  {
    num: 5,
    tag: "Market Context",
    title: "Target Addressable Need (Secondary & Coaching STEM)",
    summary: "Focusing initially on Bangladeshi urban secondary schools and SSC/HSC coaching institutions.",
    points: [
      "Primary focus: 37M+ Bangladeshi K-12 students needing Bangla + English science support.",
      "Initial beachhead: coaching centers seeking verifiable Pre/Post score improvement proof for parents.",
      "Expansion path: modular OpenStax curriculum ingestion across South Asian STEM learners.",
    ],
    note: "Market Reality (No Inflated Revenue Claims)",
  },
  {
    num: 6,
    tag: "Business Model & $100M Scale",
    title: "Freemium B2C + Institutional B2B + Publisher MCP SDK",
    summary: "Unit-economics & $100M ARR capacity scenario labeled strictly as pre-revenue architectural assumptions (FDE-G7).",
    points: [
      "Assumed B2C tier: Free daily mission; ~199 BDT/mo ($6.99/mo global) for unlimited custom PDF-to-3D & Khata vision.",
      "Assumed B2B seat: ~60 BDT/student/mo ($6.60/yr) for institutional Pre/Post cohorts, CSV exports & risk triage.",
      "Deterministic routing ($0 tokens) + 300s Cloudflare edge caching support >80% modeled gross margin at scale.",
    ],
    note: "MODELED ASSUMPTIONS - NOT MEASURED REVENUE",
  },
  {
    num: 7,
    tag: "Validation & Honesty",
    title: "Equivalent Pre/Post Testing vs Separated Simulation",
    summary: "Never mixes synthetic benchmarks with real student cohort telemetry.",
    points: [
      "Distinct Form A (Pre-Test) and Form B (Post-Test) compute normalized gain g = (post - pre)/(100 - pre).",
      "Real pilot cohort tracking includes sample size N, cohort join codes, CSV export, and empty-data states.",
      "Separate reproducible simulation harness (30 simulated learners): +0.639 normalized gain delta vs fixed Bloom 3.",
    ],
    note: "Simulation Explicitly Isolated from Pilot Data",
  },
  {
    num: 8,
    tag: "Competitive Advantage",
    title: "Built Around Latency, Bilingual Equity & Abstention",
    summary: "Outperforms generic Western AI tutors in Bangla-English STEM contexts.",
    points: [
      "Unlike Khanmigo or Coursera Coach: separates rapid guess slips (<= 3.5s) from conceptual gaps.",
      "100% EN/BN field parity verified across all 19 indexed diagnostic/adaptive/benchmark items.",
      "Teacher Intervention Insights combine UCI struggle cues with full human override.",
    ],
    note: "Rubric Differentiation",
  },
  {
    num: 9,
    tag: "Responsible AI & Tech",
    title: "Guardrails, Memory Portability & Honest Fallbacks",
    summary: "Production privacy and reliability architecture designed for schools.",
    points: [
      "GuardrailAgent redacts email/phone PII and blocks prompt injections in client and Cloudflare Worker.",
      "Learners can inspect, export JSON, or erase their semantic & episodic memory in two clicks.",
      "Explicitly displays local_grounded notice when offline while calling Cloudflare Edge Gemini Worker online.",
    ],
    note: "See /security & /architecture",
  },
  {
    num: 10,
    tag: "Scalability & Ask",
    title: "Ready for Real Classroom Pilots in Dhaka & Beyond",
    summary: "Next milestone after Congress 2026 Finals.",
    points: [
      "Scale active student pilot cohorts via Cloudflare Worker edge caching & Firebase Spark CDN.",
      "Run supervised cohort pilots with partner coaching batches using built-in join codes & CSV export.",
      "Expand grounded OpenStax/NCTB coverage from Physics & Chemistry into Biology & Higher Math.",
    ],
    note: "2:30 - 3:00 Close",
  },
];

export function PitchDeckView() {
  const [slideIdx, setSlideIdx] = useState(0);

  const prev = useCallback(() => setSlideIdx((i) => Math.max(0, i - 1)), []);
  const next = useCallback(() => setSlideIdx((i) => Math.min(SLIDES.length - 1, i + 1)), []);

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "ArrowRight") next();
      if (e.key === "ArrowLeft") prev();
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [next, prev]);

  const slide = SLIDES[slideIdx];

  return (
    <PublicLayout>
      <div className="mx-auto max-w-5xl px-4 py-10 sm:px-6 lg:px-8 space-y-6">
        <PageHeader
          badge="10-Slide Investor & Judge Deck"
          title="Learnescape Competition Slide Deck"
          description="Use Left/Right arrow keys or buttons to navigate slides. All metrics and assumptions reflect current repository evidence."
          actions={
            <Button asChild size="sm">
              <Link href="/demo" className="gap-1.5">
                <span>Try Live 90s Demo</span>
                <ArrowRight className="h-3.5 w-3.5" />
              </Link>
            </Button>
          }
        />

        {/* Slide Stage */}
        <Card className="border-primary/30 min-h-[380px] flex flex-col justify-between">
          <CardHeader className="border-b border-border pb-4 space-y-2">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <Badge variant="outline" className="font-mono">
                Slide {slide.num} / {SLIDES.length} &middot; {slide.tag}
              </Badge>
              <Badge variant={slide.note.includes("ASSUMPTION") ? "warning" : "secondary"}>
                {slide.note}
              </Badge>
            </div>
            <CardTitle className="text-xl sm:text-2xl">{slide.title}</CardTitle>
            <p className="text-sm text-muted-foreground">{slide.summary}</p>
          </CardHeader>

          <CardContent className="py-6 space-y-3 text-sm">
            {slide.points.map((pt, i) => (
              <div
                key={i}
                className="rounded-xl border border-border bg-muted/25 p-3.5 text-foreground flex items-start gap-3"
              >
                <span className="font-mono text-xs font-bold text-primary mt-0.5">0{i + 1}</span>
                <span className="leading-relaxed">{pt}</span>
              </div>
            ))}
          </CardContent>

          <div className="border-t border-border px-6 py-4 flex items-center justify-between gap-3">
            <Button size="sm" variant="outline" disabled={slideIdx === 0} onClick={prev} className="gap-1">
              <ChevronLeft className="h-4 w-4" />
              <span>Previous</span>
            </Button>
            <div className="flex flex-wrap justify-center gap-1.5">
              {SLIDES.map((s, idx) => (
                <button
                  key={s.num}
                  type="button"
                  aria-label={`Slide ${s.num}`}
                  onClick={() => setSlideIdx(idx)}
                  className={`h-2.5 w-2.5 rounded-full transition-colors ${
                    idx === slideIdx ? "bg-primary" : "bg-border hover:bg-muted-foreground"
                  }`}
                />
              ))}
            </div>
            <Button
              size="sm"
              variant="outline"
              disabled={slideIdx === SLIDES.length - 1}
              onClick={next}
              className="gap-1"
            >
              <span>Next</span>
              <ChevronRight className="h-4 w-4" />
            </Button>
          </div>
        </Card>
      </div>
    </PublicLayout>
  );
}
