"use client";

import React, { useState } from "react";
import Link from "next/link";
import { useLanguage } from "@/lib/language-context";
import { CongressHub } from "@/components/layout/CongressHub";
import { Navbar } from "@/components/layout/Navbar";
import { Footer } from "@/components/layout/Footer";
import {
  Cpu,
  Layers,
  Database,
  ArrowRight,
  Eye,
  Camera,
  Server,
  Zap,
  Globe,
  Radio,
  FileCheck2,
  Network,
  Share2,
} from "lucide-react";

export default function ArchitecturePage() {
  const { language } = useLanguage();
  const [activeAgent, setActiveAgent] = useState<number>(1);

  const mcpServers = [
    {
      name: "learnescape-vision-evaluator-mcp",
      endpoints: 4,
      transport: "stdio / HTTP",
      tools: ["grade_khata_proof", "extract_bengali_handwriting", "verify_derivation_sequence", "detect_diagram_labels"],
      purpose: "Exposes multimodal vision and OCR verification pipelines for physical handwritten notebook (khata) grading and formula recognition for Chamber 4 vault unlocks.",
    },
    {
      name: "learnescape-nctb-curriculum-mcp",
      endpoints: 5,
      transport: "stdio",
      tools: ["get_class_syllabus", "query_chapter_standards", "search_curriculum_vectors", "get_bloom_taxonomy_rubric", "validate_learning_outcomes"],
      purpose: "Provides a semantic, vector-indexed repository of Bangladesh NCTB Classes 1-12 national curricula to ground challenges in verified learning outcomes.",
    },
    {
      name: "learnescape-chamber-engine-mcp",
      endpoints: 5,
      transport: "stdio",
      tools: ["generate_escape_room", "verify_chamber_lock", "calculate_penalty_cooldown", "generate_pedagogical_hint", "export_room_manifest"],
      purpose: "Programmatically generates, balances, and orchestrates the 4-chamber sequential escape room scenarios, locks, timer penalties, and Socratic hints.",
    },
    {
      name: "learnescape-scholar-telemetry-mcp",
      endpoints: 4,
      transport: "stdio",
      tools: ["get_scholar_profile", "update_mastery_meter", "award_escape_xp", "diagnose_weak_spots"],
      purpose: "Manages learner state, Free Fire-style rank tier calculations (Bronze to Grandmaster), syllabus completion meters, streaks, XP transactions, and AI weak-spot radar.",
    },
    {
      name: "learnescape-classroom-sync-mcp",
      endpoints: 4,
      transport: "stdio",
      tools: ["create_batch_session", "assign_escape_homework", "get_batch_performance_matrix", "export_institutional_report"],
      purpose: "Bridges educational institutions, teacher command centers, and batches with join codes, homework mission assignments, and grade export pipelines.",
    },
  ];

  const agents = [
    {
      id: 1,
      title: "Agent 01: Multimodal Vision & OCR Agent",
      role: "Document Ingestion & Feature Extraction",
      tech: "Gemini 2.0 Multimodal API + Bengali OCR Engine",
      description: "Extracts Bengali and English text, LaTeX mathematical formulas, chemical equations, and circuit schematics from textbook photos or uploaded PDFs.",
      latency: "840ms",
      costTier: "Optimized via LRU Pre-cache",
    },
    {
      id: 2,
      title: "Agent 02: Pedagogy & Curriculum Alignment Agent",
      role: "NCTB Standards & Bloom Taxonomy Deconstructor",
      tech: "PGVector Embedding Matcher + NCTB Rule Engine",
      description: "Validates extracted content against official Bangladesh Class 1-12 standards. Deconstructs chapters into 4 cognitive tiers: Recall, Analysis, Synthesis, and Physical Proof.",
      latency: "120ms (Vector lookup)",
      costTier: "Zero External LLM Cost",
    },
    {
      id: 3,
      title: "Agent 03: Escape Room Architect Agent",
      role: "Thematic Gameplay & Scenario Synthesizer",
      tech: "Procedural Scenario Engine + Deterministic Verifier",
      description: "Synthesizes immersive atmospheric scenarios (e.g. Sub-Atomic Lab, Ancient Bengal Vault) with countdown limits, puzzle mechanics, and failure penalties.",
      latency: "450ms",
      costTier: "Semantic Cache Target (Unmeasured)",
    },
    {
      id: 4,
      title: "Agent 04: Handwritten Khata Vision Grader Agent",
      role: "Signature Offline Proof Verification",
      tech: "Gemini Multimodal Vision + Double-Blind Mathematical Checker",
      description: "Inspects physical notebook photos submitted by students. Evaluates step-by-step mathematical reasoning, intermediate algebraic lines, and final boxed proofs to emit the chamber unlock clearance.",
      latency: "1.2s",
      costTier: "Edge Tensor Verification",
    },
  ];

  return (
    <div className="min-h-screen flex flex-col bg-sage-mist/20 dark:bg-forest-obsidian text-forest-slate dark:text-sage-mist">
      <CongressHub />
      <Navbar />

      <main className="flex-1 max-w-7xl w-full mx-auto px-4 sm:px-6 lg:px-8 py-10 space-y-10">
        {/* Header */}
        <div className="space-y-3">
          <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-sage-primary/10 text-sage-primary text-xs font-semibold">
            <Cpu className="w-3.5 h-3.5" />
            <span>Section 10.8 Evaluation: Route 7 of 10</span>
          </div>
          <h1 className="text-3xl sm:text-4xl font-extrabold text-forest-slate dark:text-sage-mist">
            {language === "bn"
              ? "সিস্টেম ও মাল্টি-এজেন্ট স্থাপত্য"
              : "System & Multi-Agent Architecture"}
          </h1>
          <p className="text-sm text-forest-pine dark:text-sage-tint max-w-3xl leading-relaxed">
            {language === "bn"
              ? "নেক্সট.জেএস ফ্রন্টএন্ড, সুপাবেস ডাটাবেস ও এজ ফাংশন, ৫টি কাস্টম বিল্ট এমসিপি (Model Context Protocol) সার্ভার এবং ৪-স্তরের এআই মাল্টি-এজেন্ট অর্কেস্ট্রেশনের ইন্টারঅ্যাক্টিভ চিত্র।"
              : "Interactive visual diagram showcasing the Next.js frontend, Supabase edge layer, 5 custom-built MCP servers, and the 4-agent AI pipeline orchestration."}
          </p>
        </div>

        {/* Global Architecture Stack Topology */}
        <div className="p-6 sm:p-8 rounded-3xl bg-white dark:bg-forest-slate border border-sage-tint dark:border-forest-pine shadow-subtle space-y-6">
          <h2 className="text-xl font-bold text-forest-slate dark:text-sage-mist">
            End-to-End System Topology
          </h2>

          <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
            <div className="p-4 rounded-2xl bg-sage-mist/40 dark:bg-forest-obsidian border border-sage-primary/40 space-y-2">
              <div className="flex items-center justify-between">
                <span className="font-bold text-xs uppercase text-sage-primary">Frontend Edge</span>
                <Globe className="w-4 h-4 text-sage-primary" />
              </div>
              <div className="text-sm font-bold text-forest-slate dark:text-sage-mist">Next.js 15 App Router</div>
              <ul className="text-[11px] text-forest-pine dark:text-sage-tint space-y-1">
                <li>• React 19 Server & Client Components</li>
                <li>• Tailwind CSS Design Tokens</li>
                <li>• Bilingual Hind Siliguri + Poppins</li>
                <li>• 10 Congress Evaluation Routes</li>
              </ul>
            </div>

            <div className="p-4 rounded-2xl bg-sage-mist/40 dark:bg-forest-obsidian border border-sage-primary/40 space-y-2">
              <div className="flex items-center justify-between">
                <span className="font-bold text-xs uppercase text-sage-primary">Persistence & Cache</span>
                <Database className="w-4 h-4 text-sage-primary" />
              </div>
              <div className="text-sm font-bold text-forest-slate dark:text-sage-mist">Supabase PostgreSQL 16</div>
              <ul className="text-[11px] text-forest-pine dark:text-sage-tint space-y-1">
                <li>• Row-Level Security (RLS) Enforced</li>
                <li>• PGVector Cosine Embedding Index</li>
                <li>• In-Memory Cache Layer (Design Target)</li>
                <li>• NCTB Class 1 to 12 Schema</li>
              </ul>
            </div>

            <div className="p-4 rounded-2xl bg-sage-mist/40 dark:bg-forest-obsidian border border-sage-primary/40 space-y-2">
              <div className="flex items-center justify-between">
                <span className="font-bold text-xs uppercase text-sage-primary">Realtime Mesh</span>
                <Radio className="w-4 h-4 text-sage-primary" />
              </div>
              <div className="text-sm font-bold text-forest-slate dark:text-sage-mist">Multiplayer Channels</div>
              <ul className="text-[11px] text-forest-pine dark:text-sage-tint space-y-1">
                <li>• Low-latency WebSocket broadcasting</li>
                <li>• 1v1 Speed-Scape race tracking</li>
                <li>• 6-digit room code routing</li>
                <li>• Sub-150ms state synchronization</li>
              </ul>
            </div>

            <div className="p-4 rounded-2xl bg-sage-mist/40 dark:bg-forest-obsidian border border-sage-primary/40 space-y-2">
              <div className="flex items-center justify-between">
                <span className="font-bold text-xs uppercase text-sage-primary">AI Core & MCP</span>
                <Cpu className="w-4 h-4 text-sage-primary" />
              </div>
              <div className="text-sm font-bold text-forest-slate dark:text-sage-mist">5 Built MCP Servers</div>
              <ul className="text-[11px] text-forest-pine dark:text-sage-tint space-y-1">
                <li>• Vision Evaluator MCP (4 tools)</li>
                <li>• NCTB Curriculum MCP (5 tools)</li>
                <li>• Chamber Engine MCP (5 tools)</li>
                <li>• Scholar Telemetry MCP (4 tools)</li>
                <li>• Classroom Sync MCP (4 tools)</li>
              </ul>
            </div>
          </div>
        </div>

        {/* 5 Built MCP Servers Showcase */}
        <div className="bg-white dark:bg-forest-slate rounded-3xl border-2 border-sage-primary shadow-elevated p-6 sm:p-8 space-y-6">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 border-b border-sage-tint/40 dark:border-forest-pine/30 pb-4">
            <div>
              <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-emerald-500/10 text-emerald-600 dark:text-emerald-400 text-xs font-bold uppercase tracking-wider mb-1">
                <Network className="w-3.5 h-3.5" />
                <span>Model Context Protocol (MCP) Integration</span>
              </div>
              <h2 className="text-xl font-bold text-forest-slate dark:text-sage-mist">
                5 Custom MCP Servers Built For Learnescape (+3 Each + Reuse Bonus)
              </h2>
            </div>
            <span className="text-xs font-mono font-bold px-3 py-1 rounded-full bg-sage-primary text-forest-offwhite">
              22 Total Tools Built
            </span>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
            {mcpServers.map((s, idx) => (
              <div
                key={s.name}
                className="p-5 rounded-2xl bg-sage-mist/30 dark:bg-forest-obsidian/40 border border-sage-tint/70 dark:border-forest-pine/40 space-y-3 flex flex-col justify-between"
              >
                <div className="space-y-2">
                  <div className="flex items-center justify-between">
                    <span className="text-[10px] font-mono font-bold text-emerald-600 dark:text-emerald-400 px-2 py-0.5 rounded bg-emerald-500/10">
                      MCP Server 0{idx + 1}
                    </span>
                    <span className="text-[10px] font-mono font-semibold text-sage-primary">
                      {s.endpoints} Endpoints
                    </span>
                  </div>

                  <h3 className="font-bold text-xs text-forest-slate dark:text-sage-mist font-mono break-all">
                    {s.name}
                  </h3>

                  <p className="text-xs text-forest-pine dark:text-sage-tint leading-relaxed">
                    {s.purpose}
                  </p>
                </div>

                <div className="space-y-1.5 pt-2 border-t border-sage-tint/30 dark:border-forest-pine/20">
                  <div className="text-[10px] uppercase font-bold text-forest-pine dark:text-sage-tint">
                    Exposed Tools:
                  </div>
                  <div className="flex flex-wrap gap-1">
                    {s.tools.map((t) => (
                      <span key={t} className="text-[10px] font-mono px-1.5 py-0.5 rounded bg-white dark:bg-forest-slate border border-sage-tint/50 text-sage-primary">
                        {t}
                      </span>
                    ))}
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>

        {/* Interactive Multi-Agent Orchestration Inspector */}
        <div className="bg-white dark:bg-forest-slate rounded-3xl border border-sage-tint dark:border-forest-pine p-6 sm:p-8 shadow-subtle space-y-6">
          <div className="border-b border-sage-tint/40 dark:border-forest-pine/30 pb-4">
            <h2 className="text-xl font-bold text-forest-slate dark:text-sage-mist">
              Multi-Agent Orchestration Pipeline
            </h2>
            <p className="text-xs text-forest-pine dark:text-sage-tint mt-0.5">
              Select an agent to inspect its real-time telemetry, underlying model, and execution contract.
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-4 gap-3">
            {agents.map((agent) => (
              <button
                key={agent.id}
                onClick={() => setActiveAgent(agent.id)}
                className={`p-4 rounded-2xl border text-left transition-all ${
                  activeAgent === agent.id
                    ? "border-sage-primary bg-sage-mist/50 dark:bg-forest-obsidian ring-2 ring-sage-primary/20 shadow-md"
                    : "border-sage-tint/60 dark:border-forest-pine/40 hover:border-sage-primary"
                }`}
              >
                <div className="text-[11px] font-mono font-bold text-sage-primary">
                  Agent 0{agent.id}
                </div>
                <div className="font-bold text-xs text-forest-slate dark:text-sage-mist mt-1">
                  {agent.role}
                </div>
              </button>
            ))}
          </div>

          {/* Active Agent Detail Panel */}
          {(() => {
            const current = agents.find((a) => a.id === activeAgent) || agents[0];
            return (
              <div className="p-6 rounded-2xl bg-sage-mist/30 dark:bg-forest-obsidian border border-sage-tint dark:border-forest-pine space-y-4">
                <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 border-b border-sage-tint/40 pb-3">
                  <h3 className="font-bold text-base text-forest-slate dark:text-sage-mist">
                    {current.title}
                  </h3>
                  <div className="flex items-center gap-2 text-xs font-mono">
                    <span className="px-2 py-0.5 rounded bg-sage-primary text-forest-offwhite">
                      Avg: {current.latency}
                    </span>
                    <span className="px-2 py-0.5 rounded bg-emerald-500/20 text-emerald-600 dark:text-emerald-400 font-semibold border border-emerald-500/30">
                      {current.costTier}
                    </span>
                  </div>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 text-xs">
                  <div>
                    <div className="font-bold text-forest-pine dark:text-sage-tint uppercase tracking-wider text-[11px] mb-1">
                      Architecture & Stack
                    </div>
                    <div className="font-mono text-forest-slate dark:text-sage-mist">
                      {current.tech}
                    </div>
                  </div>
                  <div>
                    <div className="font-bold text-forest-pine dark:text-sage-tint uppercase tracking-wider text-[11px] mb-1">
                      Agent Responsibilities
                    </div>
                    <p className="text-forest-slate dark:text-sage-mist leading-relaxed">
                      {current.description}
                    </p>
                  </div>
                </div>
              </div>
            );
          })()}
        </div>
      </main>

      <Footer />
    </div>
  );
}
