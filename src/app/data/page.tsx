"use client";

import React, { useState } from "react";
import Link from "next/link";
import { useLanguage } from "@/lib/language-context";
import { DATA_SOURCE_REGISTRY } from "@/lib/rag-knowledge-base";
import { fetchLiveArxivPapers, ArxivPaper } from "@/lib/ai-teacher-engine";
import { CongressHub } from "@/components/layout/CongressHub";
import { Navbar } from "@/components/layout/Navbar";
import { Footer } from "@/components/layout/Footer";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import {
  Database,
  Layers,
  Cpu,
  ArrowRight,
  ShieldCheck,
  CheckCircle2,
  FileText,
  Search,
  Server,
  Zap,
  ExternalLink,
} from "lucide-react";

export default function DataArchitecturePage() {
  const { language } = useLanguage();
  const [arxivQuery, setArxivQuery] = useState("adaptive tutoring bloom taxonomy");
  const [arxivResults, setArxivResults] = useState<ArxivPaper[]>([]);
  const [arxivStatus, setArxivStatus] = useState<string>("");

  const handleTestArxiv = async () => {
    setArxivStatus("Querying export.arxiv.org...");
    const res = await fetchLiveArxivPapers(arxivQuery, 2);
    setArxivResults(res.papers);
    setArxivStatus(res.isLive ? "Live API Response Received" : "Using Offline Fallback");
  };

  return (
    <div className="min-h-screen flex flex-col bg-sage-mist/20 dark:bg-forest-obsidian text-forest-slate dark:text-sage-mist">
      <CongressHub />
      <Navbar />

      <main className="flex-1 max-w-7xl w-full mx-auto px-4 sm:px-6 lg:px-8 py-10 space-y-10">
        {/* Header */}
        <div className="space-y-3">
          <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-sage-primary/10 text-sage-primary text-xs font-semibold">
            <Database className="w-3.5 h-3.5" />
            <span>Section 10.8 Evaluation: Route 5 of 10</span>
          </div>
          <h1 className="text-3xl sm:text-4xl font-extrabold text-forest-slate dark:text-sage-mist">
            {language === "bn"
              ? "ডাটা ও জ্ঞান পাইপলাইন স্থাপত্য"
              : "Data & Knowledge Architecture"}
          </h1>
          <p className="text-sm text-forest-pine dark:text-sage-tint max-w-3xl leading-relaxed">
            {language === "bn"
              ? "এনসিটিবি ১ম-১২শ শ্রেণির পাঠ্যক্রম গ্রহণ, মাল্টিমোডাল ওসিআর ভিশন প্রক্রিয়াকরণ, পিজিভেক্টর জ্ঞান ইনডেক্সিং এবং সেমান্টিক ক্যাশিং আর্কিটেকচারের বিশদ বিবরণ।"
              : "Architecture specification for NCTB Classes 1-12 curriculum ingestion, multimodal OCR/Vision processing, PGVector semantic indexing, and vector caching design."}
          </p>
        </div>

        {/* 5 Integrated AI Teacher Data Sources */}
        <div className="bg-white dark:bg-forest-slate rounded-3xl border border-sage-tint dark:border-forest-pine p-6 sm:p-8 shadow-subtle space-y-6">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
            <div>
              <h2 className="text-xl font-bold text-forest-slate dark:text-sage-mist">
                5 Pedagogical &amp; Scientific Data Sources (LearnSphere AI Teacher)
              </h2>
              <p className="text-xs text-forest-pine dark:text-sage-tint mt-1">
                Open textbooks, curriculum trees, multilingual voice prosody, dropout modeling, and live ArXiv scientific search.
              </p>
            </div>
            <Button size="sm" asChild>
              <Link href="/app/tutor">Open AI Tutor Studio</Link>
            </Button>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
            {DATA_SOURCE_REGISTRY.map((src) => (
              <div
                key={src.id}
                className="p-4 rounded-2xl bg-sage-mist/40 dark:bg-forest-obsidian border border-sage-tint dark:border-forest-pine space-y-2"
              >
                <div className="flex items-center justify-between">
                  <span className="font-bold text-sm text-forest-slate dark:text-sage-mist">
                    {src.name}
                  </span>
                  <Badge variant="outline">{src.license}</Badge>
                </div>
                <p className="text-xs text-forest-pine dark:text-sage-tint leading-relaxed">
                  {src.role}
                </p>
                <a
                  href={src.endpoint}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-1 text-[11px] font-mono text-sage-primary hover:underline"
                >
                  <span>{src.endpoint}</span>
                  <ExternalLink className="w-3 h-3" />
                </a>
              </div>
            ))}
          </div>

          {/* Live ArXiv API Query Tester */}
          <div className="p-4 rounded-2xl border border-border bg-secondary/20 space-y-3">
            <div className="flex flex-col sm:flex-row gap-2">
              <input
                type="text"
                value={arxivQuery}
                onChange={(e) => setArxivQuery(e.target.value)}
                className="flex-1 h-9 px-3 rounded-lg border border-input bg-background text-xs font-mono"
                placeholder="Query live ArXiv research API..."
              />
              <Button size="sm" onClick={handleTestArxiv} className="gap-1.5">
                <Search className="w-3.5 h-3.5" />
                <span>Query Live ArXiv API</span>
              </Button>
            </div>
            {arxivStatus && (
              <div className="text-xs font-mono text-emerald-500">{arxivStatus}</div>
            )}
            {arxivResults.length > 0 && (
              <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                {arxivResults.map((p) => (
                  <div key={p.id} className="p-3 rounded-lg border border-border bg-card space-y-1">
                    <a
                      href={p.link}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="text-xs font-semibold text-foreground hover:underline flex items-center gap-1"
                    >
                      <span>{p.title}</span>
                      <ExternalLink className="w-3 h-3 shrink-0" />
                    </a>
                    <p className="text-[11px] text-muted-foreground line-clamp-2">{p.summary}</p>
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>

        {/* 4-Stage Ingestion Pipeline Diagram */}
        <div className="bg-white dark:bg-forest-slate rounded-3xl border border-sage-tint dark:border-forest-pine p-6 sm:p-8 shadow-subtle space-y-6">
          <h2 className="text-xl font-bold text-forest-slate dark:text-sage-mist">
            {language === "bn" ? "এনসিটিবি কারিকুলাম ইনজেশন পাইপলাইন" : "End-to-End Curriculum Ingestion & Processing Pipeline"}
          </h2>

          <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
            <div className="p-4 rounded-2xl bg-sage-mist/40 dark:bg-forest-obsidian border border-sage-tint dark:border-forest-pine space-y-2">
              <div className="w-8 h-8 rounded-xl bg-sage-primary text-forest-offwhite flex items-center justify-center font-bold text-xs">
                01
              </div>
              <h3 className="font-bold text-sm text-forest-slate dark:text-sage-mist">
                Raw NCTB Parsing
              </h3>
              <p className="text-xs text-forest-pine dark:text-sage-tint leading-relaxed">
                Official Bengali & English textbooks digitized into structured Markdown, LaTeX formulas, and SVG circuit/geometry diagrams.
              </p>
            </div>

            <div className="p-4 rounded-2xl bg-sage-mist/40 dark:bg-forest-obsidian border border-sage-tint dark:border-forest-pine space-y-2">
              <div className="w-8 h-8 rounded-xl bg-sage-secondary text-forest-offwhite flex items-center justify-center font-bold text-xs">
                02
              </div>
              <h3 className="font-bold text-sm text-forest-slate dark:text-sage-mist">
                Taxonomy Deconstruction
              </h3>
              <p className="text-xs text-forest-pine dark:text-sage-tint leading-relaxed">
                Pedagogical engine classifies every paragraph into Bloom Levels (Recall, Balance, Synthesis, Offline Khata Derivation).
              </p>
            </div>

            <div className="p-4 rounded-2xl bg-sage-mist/40 dark:bg-forest-obsidian border border-sage-tint dark:border-forest-pine space-y-2">
              <div className="w-8 h-8 rounded-xl bg-emerald-600 text-forest-offwhite flex items-center justify-center font-bold text-xs">
                03
              </div>
              <h3 className="font-bold text-sm text-forest-slate dark:text-sage-mist">
                PGVector Indexing
              </h3>
              <p className="text-xs text-forest-pine dark:text-sage-tint leading-relaxed">
                Text embeddings (768-dim) stored with HNSW cosine indexes in Supabase PostgreSQL for sub-10ms concept retrieval.
              </p>
            </div>

            <div className="p-4 rounded-2xl bg-sage-mist/40 dark:bg-forest-obsidian border border-sage-tint dark:border-forest-pine space-y-2">
              <div className="w-8 h-8 rounded-xl bg-amber-500 text-forest-offwhite flex items-center justify-center font-bold text-xs">
                04
              </div>
              <h3 className="font-bold text-sm text-forest-slate dark:text-sage-mist">
                Semantic Cache (Design Target)
              </h3>
              <p className="text-xs text-forest-pine dark:text-sage-tint leading-relaxed">
                Repeated challenges are intended to reuse cached vector templates rather than repeating full LLM calls. (Savings unmeasured in production.)
              </p>
            </div>
          </div>
        </div>

        {/* Data Lineage & Schema Breakdown */}
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          <div className="p-6 rounded-3xl bg-white dark:bg-forest-slate border border-sage-tint dark:border-forest-pine shadow-subtle space-y-4">
            <h3 className="text-lg font-bold text-forest-slate dark:text-sage-mist">
              Multimodal OCR & Vision Parsing Stack
            </h3>
            <ul className="space-y-3 text-xs">
              <li className="flex items-start gap-2.5">
                <CheckCircle2 className="w-4 h-4 text-emerald-600 shrink-0 mt-0.5" />
                <div>
                  <strong className="text-forest-slate dark:text-sage-mist">Bengali Script Recognition:</strong> UTF-8 handling designed for Bengali conjuncts (juktakkhor) across printed and handwritten input (precision not yet benchmarked).
                </div>
              </li>
              <li className="flex items-start gap-2.5">
                <CheckCircle2 className="w-4 h-4 text-emerald-600 shrink-0 mt-0.5" />
                <div>
                  <strong className="text-forest-slate dark:text-sage-mist">LaTeX Formula Extraction:</strong> High school kinematics, thermodynamic equations, and logarithmic proofs normalized into strict symbolic expressions.
                </div>
              </li>
              <li className="flex items-start gap-2.5">
                <CheckCircle2 className="w-4 h-4 text-emerald-600 shrink-0 mt-0.5" />
                <div>
                  <strong className="text-forest-slate dark:text-sage-mist">Handwritten Khata Validation:</strong> Dual-layer verification matches student intermediate steps against known proof trees before emitting unlock signals.
                </div>
              </li>
            </ul>
          </div>

          <div className="p-6 rounded-3xl bg-white dark:bg-forest-slate border border-sage-tint dark:border-forest-pine shadow-subtle space-y-4">
            <h3 className="text-lg font-bold text-forest-slate dark:text-sage-mist">
              Caching Layer & Cost Engineering
            </h3>
            <div className="space-y-3 text-xs text-forest-pine dark:text-sage-tint leading-relaxed">
              <p>
                To keep inference scalable at national education scale, Learnescape outlines a 3-tier caching architecture:
              </p>
              <div className="p-3 rounded-xl bg-sage-mist/50 dark:bg-forest-obsidian font-mono text-[11px] space-y-1">
                <div>Tier 1: Browser In-Memory LRU</div>
                <div>Tier 2: Edge KV Cache for core curriculum metadata</div>
                <div>Tier 3: PGVector Semantic Similarity Matching</div>
              </div>
              <p>
                Note: Cache hit ratios and per-session LLM costs are architectural targets pending live load measurement.
              </p>
            </div>
          </div>
        </div>
      </main>

      <Footer />
    </div>
  );
}
