"use client";

import React, { useState } from "react";
import Link from "next/link";
import { PublicLayout } from "@/components/layout/PublicLayout";
import { PageHeader } from "@/components/shared/PageHeader";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { CheckCircle2, ArrowRight, FileCheck } from "lucide-react";

interface RequirementTraceRow {
  category: string;
  requirement: string;
  feature: string;
  route: string;
  status: "Implemented" | "Client Fallback + Server Template";
  verify30s: string;
}

const TRACEABILITY_MATRIX: RequirementTraceRow[] = [
  {
    category: "P0.1 Profiling",
    requirement: "Adaptive diagnostic -> learner profile (grade, language, mastery, Bloom, latency, misconceptions)",
    feature: "4-Probe Adaptive Diagnostic & Plain-Language Learner Profile",
    route: "/app/tutor",
    status: "Implemented",
    verify30s: "Open /app/tutor -> Diagnostic tab -> run 4 probes -> inspect updated per-topic Bloom & latency.",
  },
  {
    category: "P0.2 Adaptive Policy",
    requirement: "Bloom + latency 4-quadrant controller with 'Why this question?' explanation",
    feature: "DifficultyControllerAgent (fast+correct, slow+correct, fast+wrong slip hold+hint, slow+wrong step-down)",
    route: "/demo",
    status: "Implemented",
    verify30s: "Open /demo -> Start 90s Demo -> toggle 'Simulate 2.1s' wrong vs right -> inspect policy reason & trace.",
  },
  {
    category: "P0.3 Curriculum RAG",
    requirement: "Chunk/embed/vector index, re-ranking, citations, abstention on off-topic queries (2 flagship subjects)",
    feature: "Physics & Chemistry RAG (OpenStax CC BY 4.0 + NCTB) + Custom Ingestion + 0.14 Abstention Gate",
    route: "/app/tutor",
    status: "Implemented",
    verify30s: "Query 'kinetic energy doubled' for citations, then query 'how to bake a cake' to see honest abstention.",
  },
  {
    category: "P0.4 Score Gain",
    requirement: "Equivalent Pre/Post tests, normalized gain g, Impact dashboard, cohort join + CSV, separated simulation",
    feature: "Pre Form A / Post Form B + g = (post-pre)/(100-pre) + Simulation Baseline Card",
    route: "/app/tutor",
    status: "Implemented",
    verify30s: "Complete Pre-Test Form A and Post-Test Form B on Adaptive & RAG tab -> view Impact & Eval tab.",
  },
  {
    category: "P1 Socratic & Khata",
    requirement: "Socratic hint ladder + handwritten math/Khata step-by-step review",
    feature: "3-Tier Socratic Hint Ladder & Khata Conceptual Rubric Grader",
    route: "/app/tutor",
    status: "Client Fallback + Server Template",
    verify30s: "Open Socratic tab (increment hints 0/3) or Khata Math tab (check honest fallback banner when API 404).",
  },
  {
    category: "P1 Bilingual & Voice",
    requirement: "Bangla/English code-switching & voice input/output with text fallback",
    feature: "Web Speech API (bn-BD / en-US) SpeechRecognition + SpeechSynthesis Coach",
    route: "/app/tutor",
    status: "Implemented",
    verify30s: "Switch navbar BN/EN toggle and open Voice tab on /app/tutor to play code-switched guidance.",
  },
  {
    category: "P2 Career & UCI Risk",
    requirement: "Career-integrated learning path + UCI Student Performance struggle heuristic",
    feature: "Career Path Presets + Admin Impact & Evaluation Console",
    route: "/admin",
    status: "Implemented",
    verify30s: "Open /app/tutor -> Career tab, or sign in via /demo-admin to view Admin Monitoring & Impact exports.",
  },
  {
    category: "3D Engagement Layer",
    requirement: "3D modular worlds, rigged Mixamo characters, Wardrobe, Plaza, Race & Co-Op vs AI classmates",
    feature: "3 Worlds (Science Complex, Ancient Library, Eco City), 6 Upright Mixamo Outfits, Friends & Co-Op",
    route: "/app/escape/phy-c9-ch01?mode=race",
    status: "Implemented",
    verify30s: "Open /app/escape/phy-c9-ch01 (no login needed in Guest mode) or /app/friends -> Instant AI Classmate Match.",
  },
  {
    category: "Bangladesh Exam Engine",
    requirement: "KaTeX/mhchem math, বহুপদী MCQ, ৪-অংশ সৃজনশীল (CQ), Khata Photo + mathjs, Bijoy OCR detector",
    feature: "MathText + MathKeyboardInput + CreativeQuestionPanel (a-d) + Vernier Sim + Bijoy Detector",
    route: "/app/escape/phy-c9-ch01",
    status: "Implemented",
    verify30s: "Open Station 1 (Multi-statement MCQ), Station 3 (Vernier Lab + 4-part CQ), & Admin -> Bijoy Check.",
  },
  {
    category: "Builder & Safety",
    requirement: "Game Builder Chatbot, 'Others' private uploads, Bangla Voice Tour, Season 1 & 60m break guardrails",
    feature: "MyGamesView + BanglaVoiceTour ('সাথী') + Season 1 Free Cosmetics + 60m Break Banner",
    route: "/app/my-games",
    status: "Implemented",
    verify30s: "Open /app/my-games -> build a custom escape game -> Play Now, or /app/progress -> Preview 60m Break.",
  },
  {
    category: "Rubric 1 & 2 Architecture",
    requirement: "9 single-responsibility agents, MCP tool contracts, serverless edge LLM proxy, eval script",
    feature: "AgentTracePanel, Cloudflare Worker Gemini Proxy, mcp/ servers, npm run eval (100% EN/BN parity)",
    route: "/architecture",
    status: "Implemented",
    verify30s: "Inspect /architecture for live agent trace diagrams, exact Bloom policy thresholds, and Cloudflare Worker edge boundary.",
  },
  {
    category: "Rubric 3 & 4 Business",
    requirement: "Target segments, pricing, labeled unit-economics assumptions, GTM, competitor matrix, scalability",
    feature: "Structured Congress Presentation & Interactive 10-Slide Deck",
    route: "/presentation",
    status: "Implemented",
    verify30s: "Open /presentation or /pitchdeck for Bangladesh SSC/coaching pricing & unit-economics assumptions.",
  },
  {
    category: "Rubric 5 Responsible AI",
    requirement: "PII/injection defense, export/delete memory, minor consent, EN/BN bias check, honest status",
    feature: "GuardrailAgent, Learner Memory Export/Delete, Parity Audit, Live Security Tester",
    route: "/security",
    status: "Client Fallback + Server Template",
    verify30s: "Open /security -> run the live Prompt-Injection & PII tester -> verify implemented vs backend-pending list.",
  },
];

export function RequirementsView() {
  const [filterCat, setFilterCat] = useState<string>("All");
  const categories = ["All", ...Array.from(new Set(TRACEABILITY_MATRIX.map((r) => r.category.split(" ")[0])))];

  const rows =
    filterCat === "All"
      ? TRACEABILITY_MATRIX
      : TRACEABILITY_MATRIX.filter((r) => r.category.startsWith(filterCat));

  return (
    <PublicLayout>
      <div className="mx-auto max-w-7xl px-4 py-10 sm:px-6 lg:px-8 space-y-8">
        <PageHeader
          badge="Judge Evaluation Map"
          title="AI Teacher Spec & Rubric Traceability"
          description="Every LearnSphere AI Teacher challenge line and 5x20 rubric requirement mapped to its exact feature, clickable route, live status, and 30-second verification step."
          actions={
            <div className="flex flex-wrap gap-2">
              <Button asChild size="sm">
                <Link href="/demo" className="gap-1.5">
                  <span>Open 90s Guided Demo</span>
                  <ArrowRight className="h-3.5 w-3.5" />
                </Link>
              </Button>
              <Button asChild variant="outline" size="sm">
                <Link href="/audit">Run System Audit</Link>
              </Button>
            </div>
          }
        />

        <div className="flex flex-wrap items-center gap-2">
          {categories.map((cat) => (
            <Button
              key={cat}
              size="sm"
              variant={filterCat === cat ? "default" : "outline"}
              onClick={() => setFilterCat(cat)}
            >
              {cat}
            </Button>
          ))}
        </div>

        <div className="grid grid-cols-1 gap-4">
          {rows.map((row) => (
            <Card key={row.category}>
              <CardHeader className="pb-2 flex flex-col sm:flex-row sm:items-center justify-between gap-2">
                <div className="flex flex-wrap items-center gap-2">
                  <Badge variant="outline" className="font-mono text-xs">
                    {row.category}
                  </Badge>
                  <CardTitle className="text-base">{row.feature}</CardTitle>
                </div>
                <div className="flex items-center gap-2">
                  <Badge variant={row.status === "Implemented" ? "success" : "warning"}>
                    <CheckCircle2 className="h-3 w-3 mr-1" />
                    {row.status}
                  </Badge>
                  <Button asChild size="sm" variant="outline">
                    <Link href={row.route}>{row.route}</Link>
                  </Button>
                </div>
              </CardHeader>
              <CardContent className="text-xs space-y-1.5">
                <p className="text-foreground">
                  <span className="font-semibold">Spec / Rubric Ask:</span> {row.requirement}
                </p>
                <p className="text-muted-foreground flex items-start gap-1.5">
                  <FileCheck className="h-3.5 w-3.5 text-primary shrink-0 mt-0.5" />
                  <span>
                    <strong className="text-foreground">30s Verification:</strong> {row.verify30s}
                  </span>
                </p>
              </CardContent>
            </Card>
          ))}
        </div>
      </div>
    </PublicLayout>
  );
}
