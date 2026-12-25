"use client";

import React from "react";
import Link from "next/link";
import { PublicLayout } from "@/components/layout/PublicLayout";
import { PageHeader } from "@/components/shared/PageHeader";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import {
  Cpu,
  ArrowRight,
  GitBranch,
  Layers,
  Server,
  Shield,
  Database,
  CheckCircle2,
} from "lucide-react";

const NINE_AGENTS = [
  { name: "GuardrailAgent", role: "PII redaction (email/phone) + prompt-injection defense before retrieval/LLM." },
  { name: "ProfilerAgent", role: "Diagnostic probes -> grade, language, mastery, Bloom level, latency, misconceptions." },
  { name: "RetrieverAgent", role: "Chunk vector + overlap re-ranking over OpenStax/NCTB; enforces 0.14 abstention." },
  { name: "DifficultyControllerAgent", role: "Applies 4-quadrant Accuracy x Response-Latency policy per answer." },
  { name: "QuestionGeneratorAgent", role: "Selects target Bloom + topic item and emits 'Why this question?' explanation." },
  { name: "SocraticTutorAgent", role: "3-tier progressive hint ladder scoring conceptual mastery from dialogue." },
  { name: "HandwritingReviewerAgent", role: "Evaluates uploaded Khata math steps via server vision or grounded rubric." },
  { name: "LanguageCoachAgent", role: "Bangla/English code-switched explanations & Web Speech synthesis fallback." },
  { name: "ProgressAnalystAgent", role: "Computes Pre/Post normalized gain g, UCI struggle risk, and cohort CSV." },
];

const MCP_SERVERS = [
  {
    name: "vision-evaluator",
    path: "mcp/vision-evaluator/index.ts",
    tools: "grade_khata_proof, extract_bengali_handwriting, verify_derivation_sequence",
  },
  {
    name: "nctb-curriculum",
    path: "mcp/nctb-curriculum/index.ts",
    tools: "get_class_syllabus, query_chapter_standards, search_curriculum_vectors",
  },
  {
    name: "chamber-engine",
    path: "mcp/chamber-engine/index.ts",
    tools: "generate_escape_room, verify_chamber_lock, generate_pedagogical_hint",
  },
  {
    name: "scholar-telemetry",
    path: "mcp/scholar-telemetry/index.ts",
    tools: "get_scholar_profile, update_mastery_meter, award_escape_xp",
  },
  {
    name: "classroom-sync",
    path: "mcp/classroom-sync/index.ts",
    tools: "create_batch_session, assign_escape_homework, export_institutional_report",
    note: "Institutional MCP tool package (UI scopes cleanly to student & admin)",
  },
];

export function ArchitectureView() {
  return (
    <PublicLayout>
      <div className="mx-auto max-w-7xl px-4 py-10 sm:px-6 lg:px-8 space-y-8">
        <PageHeader
          badge="Rubric 2: Technical Excellence"
          title="System & 9-Agent AI Architecture"
          description="Exact orchestration topology, 4-quadrant Bloom + response-latency decision rules, RAG pipeline, MCP tool contracts, and server proxy boundaries."
          actions={
            <div className="flex flex-wrap gap-2">
              <Button asChild size="sm">
                <Link href="/demo" className="gap-1.5">
                  <span>Inspect Live Agent Trace</span>
                  <ArrowRight className="h-3.5 w-3.5" />
                </Link>
              </Button>
              <Button asChild size="sm" variant="outline">
                <Link href="/data">Data &amp; RAG Lineage</Link>
              </Button>
            </div>
          }
        />

        {/* End-to-end Pipeline */}
        <Card>
          <CardHeader>
            <CardTitle className="text-base flex items-center gap-2">
              <Layers className="h-4 w-4 text-primary" />
              <span>End-to-End Request &amp; Adaptation Flow</span>
            </CardTitle>
            <CardDescription className="text-xs">
              Matches src/lib/ai-agents.ts, src/lib/rag-pipeline.ts, and src/lib/server-client.ts (Cloudflare Worker).
            </CardDescription>
          </CardHeader>
          <CardContent className="grid grid-cols-1 md:grid-cols-5 gap-3 text-xs">
            {[
              { step: "1. Client UI", detail: "Next.js 15 App Router static export; BN/EN toggle; 3D Escape Arena engagement layer." },
              { step: "2. Guardrail", detail: "Sanitizes emails/phones and blocks prompt injections before retrieval or network calls." },
              { step: "3. RAG Engine", detail: "Sparse TF-IDF embeddings + cosine + keyword overlap re-ranking; abstains below 0.14." },
              { step: "4. Difficulty Policy", detail: "Evaluates Accuracy x Latency across Bloom L1-L6 and records semantic/episodic memory." },
              { step: "5. Edge Proxy", detail: "Cloudflare Worker (learnescape-gemini-proxy.nexmentglobal.workers.dev) with 25/min rate limit, caching, & GEMINI_API_KEY secret." },
            ].map((b) => (
              <div key={b.step} className="rounded-xl border border-border bg-muted/25 p-4 space-y-1.5">
                <div className="font-semibold text-primary">{b.step}</div>
                <p className="text-muted-foreground leading-relaxed">{b.detail}</p>
              </div>
            ))}
          </CardContent>
        </Card>

        {/* Exact 4-Quadrant Policy */}
        <Card className="border-primary/30">
          <CardHeader>
            <CardTitle className="text-base flex items-center gap-2">
              <GitBranch className="h-4 w-4 text-primary" />
              <span>4-Quadrant Adaptive Difficulty Algorithm (src/lib/ai-agents.ts)</span>
            </CardTitle>
            <CardDescription className="text-xs">
              Thresholds implemented in code: slip cutoff = 3,500ms | fluency cutoff = 14,000ms | Bloom range = 1..6.
            </CardDescription>
          </CardHeader>
          <CardContent className="grid grid-cols-1 md:grid-cols-2 gap-4 text-xs">
            <div className="rounded-xl border border-primary/30 bg-primary/10 p-4 space-y-1">
              <div className="font-semibold text-foreground">1. Fast + Correct (latency &lt;= 14,000ms)</div>
              <div className="font-mono text-primary">fast_correct -&gt; Bloom = min(6, current + 1), Mastery +10%</div>
              <p className="text-muted-foreground">Concept mastered fluently; escalate cognitive demand upward.</p>
            </div>
            <div className="rounded-xl border border-border bg-muted/30 p-4 space-y-1">
              <div className="font-semibold text-foreground">2. Slow + Correct (latency &gt; 14,000ms)</div>
              <div className="font-mono text-foreground">slow_correct -&gt; Bloom = hold, Mastery +5%</div>
              <p className="text-muted-foreground">Correct reasoning with high cognitive load; stabilize fluency before advancing.</p>
            </div>
            <div className="rounded-xl border border-amber-500/30 bg-amber-500/10 p-4 space-y-1">
              <div className="font-semibold text-foreground">3. Fast + Wrong (latency &lt;= 3,500ms)</div>
              <div className="font-mono text-amber-500">fast_wrong_slip -&gt; Bloom = hold, Tag: rapid_guess_slip</div>
              <p className="text-muted-foreground">Probable slip or impulsive click. Holds Bloom level and reveals a targeted hint instead of punishing difficulty.</p>
            </div>
            <div className="rounded-xl border border-destructive/30 bg-destructive/10 p-4 space-y-1">
              <div className="font-semibold text-foreground">4. Slow + Wrong (latency &gt; 3,500ms)</div>
              <div className="font-mono text-destructive">slow_wrong_gap -&gt; Bloom = max(1, current - 1), Re-teach = true</div>
              <p className="text-muted-foreground">Genuine conceptual gap. Steps down Bloom and attaches grounded OpenStax/NCTB passage.</p>
            </div>
          </CardContent>
        </Card>

        {/* 9 Single-Responsibility Agents */}
        <Card>
          <CardHeader>
            <CardTitle className="text-base flex items-center gap-2">
              <Cpu className="h-4 w-4 text-primary" />
              <span>9 Single-Responsibility Agent Modules</span>
            </CardTitle>
          </CardHeader>
          <CardContent className="grid grid-cols-1 md:grid-cols-3 gap-3 text-xs">
            {NINE_AGENTS.map((a) => (
              <div key={a.name} className="rounded-xl border border-border bg-card p-3.5 space-y-1">
                <div className="flex items-center justify-between gap-2">
                  <span className="font-semibold font-mono text-foreground">{a.name}</span>
                  <CheckCircle2 className="h-3.5 w-3.5 text-primary shrink-0" />
                </div>
                <p className="text-muted-foreground leading-relaxed">{a.role}</p>
              </div>
            ))}
          </CardContent>
        </Card>

        {/* MCP Interfaces & Server Boundary */}
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          <Card>
            <CardHeader>
              <CardTitle className="text-base flex items-center gap-2">
                <Database className="h-4 w-4 text-primary" />
                <span>5 Model Context Protocol (MCP) Packages (mcp/)</span>
              </CardTitle>
            </CardHeader>
            <CardContent className="space-y-2.5 text-xs">
              {MCP_SERVERS.map((m) => (
                <div key={m.name} className="rounded-lg border border-border bg-muted/20 p-3 space-y-1">
                  <div className="flex items-center justify-between">
                    <span className="font-semibold font-mono text-foreground">{m.name}</span>
                    <Badge variant="outline" className="font-mono text-[10px]">
                      {m.path}
                    </Badge>
                  </div>
                  <div className="text-muted-foreground">Tools: {m.tools}</div>
                  {"note" in m && m.note && (
                    <div className="text-[10.5px] text-amber-400">{m.note}</div>
                  )}
                </div>
              ))}
            </CardContent>
          </Card>

          <Card>
            <CardHeader>
              <CardTitle className="text-base flex items-center gap-2">
                <Server className="h-4 w-4 text-primary" />
                <span>Server Function Proxy &amp; Honest Fallback</span>
              </CardTitle>
            </CardHeader>
            <CardContent className="space-y-3 text-xs text-muted-foreground leading-relaxed">
              <div className="rounded-lg border border-border bg-muted/20 p-3 space-y-1">
                <div className="font-semibold text-foreground flex items-center gap-1.5">
                  <Shield className="h-3.5 w-3.5 text-primary" />
                  <span>Zero Client API Keys</span>
                </div>
                <p>
                  All Gemini synthesis &amp; multimodal OCR/Vision calls reside exclusively inside the Cloudflare Edge Worker behind input bounds, per-IP rate limiting (25/min), and edge caching, with GEMINI_API_KEY stored as a Worker secret.
                </p>
              </div>
              <div className="rounded-lg border border-amber-500/30 bg-amber-500/10 p-3 space-y-1 text-foreground">
                <div className="font-semibold">Offline / Network Fallback Behavior (Honest Disclosure)</div>
                <p className="text-muted-foreground">
                  If the Cloudflare Worker is unreachable offline, src/lib/server-client.ts transparently marks execution mode as local_grounded and renders verified OpenStax/NCTB excerpts plus mathjs rubric checks cleanly without faking AI prose.
                </p>
              </div>
            </CardContent>
          </Card>
        </div>
      </div>
    </PublicLayout>
  );
}
