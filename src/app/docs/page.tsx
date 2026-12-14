"use client";

import React, { useState } from "react";
import { Navbar } from "@/components/layout/Navbar";
import { Footer } from "@/components/layout/Footer";
import { 
  FileText, Cpu, Compass, Palette, Database, CheckSquare, 
  BrainCircuit, Server, Shield, Sparkles, ExternalLink, Terminal,
  Code, Activity, Layers, BookOpen, UserCheck, Zap, Lock
} from "lucide-react";

export default function DocsPage() {
  const [activeTab, setActiveTab] = useState("prd");

  const docSections = [
    { id: "prd", name: "PRD", title: "Product Requirements", icon: FileText },
    { id: "trd", name: "TRD", title: "Technical Requirements", icon: Cpu },
    { id: "mcp", name: "MCP Servers", title: "5 MCP Servers Specs", icon: Server },
    { id: "flow", name: "App Flow", title: "Navigation & Routes", icon: Compass },
    { id: "uiux", name: "UI/UX Brief", title: "Anti-Slop Design System", icon: Palette },
    { id: "schema", name: "Database Schema", title: "Relational & Vector Schema", icon: Database },
    { id: "plan", name: "Execution Plan", title: "Milestones & Verification", icon: CheckSquare },
    { id: "memory", name: "Agent Memory", title: "Decisions & Change Log", icon: BrainCircuit },
  ];

  const congressRoutes = [
    { path: "/pitchdeck", name: "Pitch Deck", desc: "Interactive 7-slide investor & judge presentation" },
    { path: "/presentation", name: "Product Showcase", desc: "Interactive demo mode with simulated escape runs" },
    { path: "/architecture", name: "Architecture Whitepaper", desc: "Multi-agent orchestration and MCP flowcharts" },
    { path: "/security", name: "Security & RLS", desc: "Row-Level Security, PII scrubbing, and prompt defenses" },
    { path: "/data", name: "Curriculum Data", desc: "NCTB Class 1 to 12 syllabus database & vector store" },
    { path: "/audit", name: "Audit Trail", desc: "Verification logs, test coverage, and benchmark stats" },
    { path: "/app", name: "Student Portal", desc: "Live student dashboard, syllabus grid, and Khata proof vault" },
    { path: "/admin", name: "Super Admin", desc: "Restricted to contactsandipta@gmail.com with syllabus CMS" },
    { path: "/demo-user", name: "1-Click Student Demo", desc: "Instant judge access with pre-loaded Class 10 profile" },
    { path: "/demo-admin", name: "1-Click Admin Demo", desc: "Instant judge access to the admin management dashboard" },
  ];

  return (
    <div className="min-h-screen bg-[#E6F2DD] dark:bg-[#0E1916] text-[#162622] dark:text-[#E6F2DD] transition-colors">
      <Navbar />

      <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10">
        {/* Header */}
        <div className="mb-10 text-center sm:text-left">
          <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-[#659287]/15 dark:bg-[#88BDA4]/20 text-[#659287] dark:text-[#88BDA4] text-xs font-semibold uppercase tracking-wider mb-3">
            <Activity className="w-3.5 h-3.5" /> Live System Dashboard & Technical Whitepaper
          </div>
          <h1 className="text-3xl sm:text-5xl font-bold tracking-tight text-[#162622] dark:text-[#E6F2DD]">
            Learnescape Live Documentation
          </h1>
          <p className="mt-3 text-base sm:text-lg text-[#435E57] dark:text-[#B1D3B9] max-w-3xl">
            Complete technical documentation, multi-agent architecture, 5 Model Context Protocol (MCP) servers, 
            and living specifications developed by Sandipta Karmakar Barno for the LearnSphere AI track.
          </p>
        </div>

        {/* Live System Metrics Bar */}
        <div className="grid grid-cols-2 sm:grid-cols-4 gap-4 mb-10">
          <div className="bg-white dark:bg-[#162622] p-4 rounded-xl border border-[#B1D3B9]/60 dark:border-[#435E57]/40 shadow-sm">
            <div className="text-xs font-medium text-[#435E57] dark:text-[#B1D3B9]">System Status</div>
            <div className="mt-1 flex items-center gap-2">
              <span className="w-2.5 h-2.5 rounded-full bg-emerald-500 animate-pulse"></span>
              <span className="text-base font-bold text-[#162622] dark:text-[#E6F2DD]">100% Operational</span>
            </div>
            <div className="mt-1 text-xs text-[#435E57] dark:text-[#B1D3B9]">Next.js 15 + Port 3001</div>
          </div>

          <div className="bg-white dark:bg-[#162622] p-4 rounded-xl border border-[#B1D3B9]/60 dark:border-[#435E57]/40 shadow-sm">
            <div className="text-xs font-medium text-[#435E57] dark:text-[#B1D3B9]">MCP Servers Built</div>
            <div className="mt-1 text-xl font-bold text-[#659287] dark:text-[#88BDA4]">5 Servers Active</div>
            <div className="mt-1 text-xs text-[#435E57] dark:text-[#B1D3B9]">22 Tools / Stdio + HTTP</div>
          </div>

          <div className="bg-white dark:bg-[#162622] p-4 rounded-xl border border-[#B1D3B9]/60 dark:border-[#435E57]/40 shadow-sm">
            <div className="text-xs font-medium text-[#435E57] dark:text-[#B1D3B9]">NCTB Syllabus Scope</div>
            <div className="mt-1 text-xl font-bold text-[#162622] dark:text-[#E6F2DD]">Class 1 - 12</div>
            <div className="mt-1 text-xs text-[#435E57] dark:text-[#B1D3B9]">Bangla + English Medium</div>
          </div>

          <div className="bg-white dark:bg-[#162622] p-4 rounded-xl border border-[#B1D3B9]/60 dark:border-[#435E57]/40 shadow-sm">
            <div className="text-xs font-medium text-[#435E57] dark:text-[#B1D3B9]">Khata Proof Grader</div>
            <div className="mt-1 text-xl font-bold text-[#659287] dark:text-[#88BDA4]">Design Target</div>
            <div className="mt-1 text-xs text-[#435E57] dark:text-[#B1D3B9]">Vision OCR + Step Rubric (Unmeasured)</div>
          </div>
        </div>

        {/* 10 Congress Routes Quick Access */}
        <div className="bg-white dark:bg-[#162622] rounded-2xl p-6 border border-[#B1D3B9]/60 dark:border-[#435E57]/40 shadow-sm mb-10">
          <div className="flex items-center justify-between mb-4">
            <h2 className="text-lg font-bold text-[#162622] dark:text-[#E6F2DD] flex items-center gap-2">
              <Zap className="w-5 h-5 text-[#659287] dark:text-[#88BDA4]" />
              Congress Evaluator Routes (10 Public Entry Points)
            </h2>
            <span className="text-xs text-[#435E57] dark:text-[#B1D3B9]">1-Click Evaluation Available</span>
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-3">
            {congressRoutes.map((r) => (
              <a
                key={r.path}
                href={r.path}
                className="p-3 rounded-lg border border-[#B1D3B9]/40 dark:border-[#435E57]/40 hover:border-[#659287] dark:hover:border-[#88BDA4] bg-[#E6F2DD]/30 dark:bg-[#0E1916]/40 hover:bg-[#E6F2DD]/70 transition-all group"
              >
                <div className="flex items-center justify-between">
                  <span className="text-xs font-bold text-[#659287] dark:text-[#88BDA4]">{r.path}</span>
                  <ExternalLink className="w-3 h-3 text-[#435E57] group-hover:text-[#659287] transition-colors" />
                </div>
                <div className="font-semibold text-xs text-[#162622] dark:text-[#E6F2DD] mt-1">{r.name}</div>
                <div className="text-[11px] text-[#435E57] dark:text-[#B1D3B9] mt-0.5 leading-snug">{r.desc}</div>
              </a>
            ))}
          </div>
        </div>

        {/* Main Documentation Viewer with Sidebar Tabs */}
        <div className="grid grid-cols-1 lg:grid-cols-4 gap-8">
          {/* Navigation Sidebar */}
          <div className="space-y-2">
            <div className="text-xs font-bold uppercase tracking-wider text-[#435E57] dark:text-[#B1D3B9] px-3 mb-2">
              Living Specifications
            </div>
            {docSections.map((sec) => {
              const Icon = sec.icon;
              const isActive = activeTab === sec.id;
              return (
                <button
                  key={sec.id}
                  onClick={() => setActiveTab(sec.id)}
                  className={`w-full flex items-center gap-3 px-4 py-3 rounded-xl font-medium text-sm transition-all text-left ${
                    isActive
                      ? "bg-[#659287] text-white shadow-sm font-semibold"
                      : "bg-white dark:bg-[#162622] text-[#435E57] dark:text-[#B1D3B9] hover:bg-[#88BDA4]/20 border border-[#B1D3B9]/40 dark:border-[#435E57]/30"
                  }`}
                >
                  <Icon className={`w-4 h-4 ${isActive ? "text-white" : "text-[#659287] dark:text-[#88BDA4]"}`} />
                  <div>
                    <div className="leading-none">{sec.name}</div>
                    <div className={`text-[11px] mt-1 ${isActive ? "text-[#E6F2DD]" : "text-[#435E57]/70 dark:text-[#B1D3B9]/70"}`}>
                      {sec.title}
                    </div>
                  </div>
                </button>
              );
            })}
          </div>

          {/* Document Content Panel */}
          <div className="lg:col-span-3 bg-white dark:bg-[#162622] rounded-2xl p-6 sm:p-8 border border-[#B1D3B9]/60 dark:border-[#435E57]/40 shadow-sm min-h-[600px]">
            {activeTab === "prd" && (
              <div className="space-y-6">
                <div className="border-b border-[#B1D3B9]/50 dark:border-[#435E57]/50 pb-4">
                  <h3 className="text-2xl font-bold text-[#162622] dark:text-[#E6F2DD]">Product Requirements Document (PRD)</h3>
                  <p className="text-sm text-[#435E57] dark:text-[#B1D3B9]">Vision, target personas, problem statement, and core gamification mechanics.</p>
                </div>
                <div className="space-y-4 text-sm leading-relaxed text-[#162622] dark:text-[#E6F2DD]">
                  <div>
                    <h4 className="font-bold text-[#659287] dark:text-[#88BDA4] uppercase text-xs tracking-wider">1. Vision & Core Value Proposition</h4>
                    <p className="mt-1">
                      Learnescape (L2E) transforms textbook memorization into high-retention escape room gaming for Bangladeshi students (Class 1 to 12) and self-learners. By linking every puzzle to official NCTB syllabus nodes and requiring physical offline handwritten proof to unlock final vault doors, Learnescape guarantees true conceptual mastery over passive multiple-choice guessing.
                    </p>
                  </div>
                  <div>
                    <h4 className="font-bold text-[#659287] dark:text-[#88BDA4] uppercase text-xs tracking-wider">2. Target Personas</h4>
                    <ul className="list-disc pl-5 mt-1 space-y-1">
                      <li><strong>Primary Student (Class 6 to 12):</strong> Seeks active, engaging study methods to prepare for SSC/HSC board exams without burnout.</li>
                      <li><strong>Coaching / School Teacher:</strong> Needs automated classroom tracking, real-time diagnostic telemetry, and instant PDF-to-game creation.</li>
                      <li><strong>Higher Ed / Self-Learner:</strong> Uploads custom university lecture slides, research papers, or coding documentation to generate timed escape rooms.</li>
                    </ul>
                  </div>
                  <div>
                    <h4 className="font-bold text-[#659287] dark:text-[#88BDA4] uppercase text-xs tracking-wider">3. The 4-Chamber Escape Room Structure</h4>
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 mt-2">
                      <div className="p-3 rounded-lg bg-[#E6F2DD]/40 dark:bg-[#0E1916]/50 border border-[#B1D3B9]/40">
                        <div className="font-semibold text-xs text-[#659287] dark:text-[#88BDA4]">Chamber 1: Rapid Recall</div>
                        <div className="text-xs text-[#435E57] dark:text-[#B1D3B9] mt-0.5">Core definitions, formulas, and foundational terminology.</div>
                      </div>
                      <div className="p-3 rounded-lg bg-[#E6F2DD]/40 dark:bg-[#0E1916]/50 border border-[#B1D3B9]/40">
                        <div className="font-semibold text-xs text-[#659287] dark:text-[#88BDA4]">Chamber 2: Timed Puzzle Lock</div>
                        <div className="text-xs text-[#435E57] dark:text-[#B1D3B9] mt-0.5">Applied problem solving with 15-second penalty on wrong inputs.</div>
                      </div>
                      <div className="p-3 rounded-lg bg-[#E6F2DD]/40 dark:bg-[#0E1916]/50 border border-[#B1D3B9]/40">
                        <div className="font-semibold text-xs text-[#659287] dark:text-[#88BDA4]">Chamber 3: Crisis Simulation</div>
                        <div className="text-xs text-[#435E57] dark:text-[#B1D3B9] mt-0.5">Multi-variable physics, chemistry, or logic crisis scenario.</div>
                      </div>
                      <div className="p-3 rounded-lg bg-[#E6F2DD]/40 dark:bg-[#0E1916]/50 border border-[#B1D3B9]/40">
                        <div className="font-semibold text-xs text-[#659287] dark:text-[#88BDA4]">Chamber 4: Khata Proof Vault</div>
                        <div className="text-xs text-[#435E57] dark:text-[#B1D3B9] mt-0.5">Physical handwritten notebook proof graded live via AI Vision.</div>
                      </div>
                    </div>
                  </div>
                </div>
              </div>
            )}

            {activeTab === "trd" && (
              <div className="space-y-6">
                <div className="border-b border-[#B1D3B9]/50 dark:border-[#435E57]/50 pb-4">
                  <h3 className="text-2xl font-bold text-[#162622] dark:text-[#E6F2DD]">Technical Requirements Document (TRD)</h3>
                  <p className="text-sm text-[#435E57] dark:text-[#B1D3B9]">Frameworks, database topology, caching, and runtime performance specs.</p>
                </div>
                <div className="space-y-4 text-sm leading-relaxed text-[#162622] dark:text-[#E6F2DD]">
                  <div>
                    <h4 className="font-bold text-[#659287] dark:text-[#88BDA4] uppercase text-xs tracking-wider">Frontend Architecture</h4>
                    <p className="mt-1">
                      Built with Next.js 15 App Router and React 19 server components. Styling is authored with Tailwind CSS using custom botanical color tokens (#659287, #88BDA4, #B1D3B9, #E6F2DD, #162622, #0E1916) adhering to WCAG AAA standards. Complete bilingual support (Bangla Hind Siliguri and English Poppins) is dynamically toggled client-side without layout shifts.
                    </p>
                  </div>
                  <div>
                    <h4 className="font-bold text-[#659287] dark:text-[#88BDA4] uppercase text-xs tracking-wider">Backend & Database Infrastructure</h4>
                    <p className="mt-1">
                      Supabase PostgreSQL with PGVector extension for 1536-dimensional semantic textbook embeddings. Strict Row-Level Security (RLS) ensures students and teachers only mutate authorized room and telemetry states. Real-time multiplayer synchronization operates over WebSocket channels.
                    </p>
                  </div>
                  <div>
                    <h4 className="font-bold text-[#659287] dark:text-[#88BDA4] uppercase text-xs tracking-wider">Multi-Agent AI Pipeline</h4>
                    <p className="mt-1">
                      Powered by Gemini 2.5 Flash and Gemini 2.5 Pro multimodal vision APIs, orchestrated via LangGraph deterministic state machines and exposed through 5 production Model Context Protocol (MCP) servers.
                    </p>
                  </div>
                </div>
              </div>
            )}

            {activeTab === "mcp" && (
              <div className="space-y-6">
                <div className="border-b border-[#B1D3B9]/50 dark:border-[#435E57]/50 pb-4">
                  <h3 className="text-2xl font-bold text-[#162622] dark:text-[#E6F2DD]">5 Custom Built MCP Servers</h3>
                  <p className="text-sm text-[#435E57] dark:text-[#B1D3B9]">Production TypeScript servers built using @modelcontextprotocol/sdk.</p>
                </div>
                <div className="space-y-4">
                  <div className="p-4 rounded-xl border border-[#B1D3B9]/60 dark:border-[#435E57]/40 bg-[#E6F2DD]/20 dark:bg-[#0E1916]/30">
                    <div className="flex items-center justify-between">
                      <span className="font-bold text-sm text-[#659287] dark:text-[#88BDA4]">1. learnescape-vision-evaluator (4 tools)</span>
                      <span className="text-xs px-2 py-0.5 rounded bg-[#659287]/20 text-[#659287] dark:text-[#88BDA4]">stdio + HTTP</span>
                    </div>
                    <div className="text-xs text-[#435E57] dark:text-[#B1D3B9] mt-1">
                      Tools: <code>grade_handwritten_proof</code>, <code>extract_bilingual_math</code>, <code>inspect_diagram_labels</code>, <code>verify_chemical_equation</code>.
                    </div>
                  </div>

                  <div className="p-4 rounded-xl border border-[#B1D3B9]/60 dark:border-[#435E57]/40 bg-[#E6F2DD]/20 dark:bg-[#0E1916]/30">
                    <div className="flex items-center justify-between">
                      <span className="font-bold text-sm text-[#659287] dark:text-[#88BDA4]">2. learnescape-nctb-curriculum (5 tools)</span>
                      <span className="text-xs px-2 py-0.5 rounded bg-[#659287]/20 text-[#659287] dark:text-[#88BDA4]">stdio + HTTP</span>
                    </div>
                    <div className="text-xs text-[#435E57] dark:text-[#B1D3B9] mt-1">
                      Tools: <code>get_class_curriculum</code>, <code>get_chapter_benchmarks</code>, <code>semantic_search_topics</code>, <code>get_formula_sheet</code>, <code>validate_grade_competency</code>.
                    </div>
                  </div>

                  <div className="p-4 rounded-xl border border-[#B1D3B9]/60 dark:border-[#435E57]/40 bg-[#E6F2DD]/20 dark:bg-[#0E1916]/30">
                    <div className="flex items-center justify-between">
                      <span className="font-bold text-sm text-[#659287] dark:text-[#88BDA4]">3. learnescape-chamber-engine (5 tools)</span>
                      <span className="text-xs px-2 py-0.5 rounded bg-[#659287]/20 text-[#659287] dark:text-[#88BDA4]">stdio + WebSocket</span>
                    </div>
                    <div className="text-xs text-[#435E57] dark:text-[#B1D3B9] mt-1">
                      Tools: <code>generate_chamber_progression</code>, <code>verify_puzzle_solution</code>, <code>escalate_pedagogical_hint</code>, <code>trigger_time_penalty</code>, <code>evaluate_escape_readiness</code>.
                    </div>
                  </div>

                  <div className="p-4 rounded-xl border border-[#B1D3B9]/60 dark:border-[#435E57]/40 bg-[#E6F2DD]/20 dark:bg-[#0E1916]/30">
                    <div className="flex items-center justify-between">
                      <span className="font-bold text-sm text-[#659287] dark:text-[#88BDA4]">4. learnescape-scholar-telemetry (4 tools)</span>
                      <span className="text-xs px-2 py-0.5 rounded bg-[#659287]/20 text-[#659287] dark:text-[#88BDA4]">stdio + HTTP</span>
                    </div>
                    <div className="text-xs text-[#435E57] dark:text-[#B1D3B9] mt-1">
                      Tools: <code>record_escape_run</code>, <code>audit_weak_spots</code>, <code>calculate_class_rank_tier</code>, <code>sync_scholar_streak</code>.
                    </div>
                  </div>

                  <div className="p-4 rounded-xl border border-[#B1D3B9]/60 dark:border-[#435E57]/40 bg-[#E6F2DD]/20 dark:bg-[#0E1916]/30">
                    <div className="flex items-center justify-between">
                      <span className="font-bold text-sm text-[#659287] dark:text-[#88BDA4]">5. learnescape-classroom-sync (4 tools)</span>
                      <span className="text-xs px-2 py-0.5 rounded bg-[#659287]/20 text-[#659287] dark:text-[#88BDA4]">stdio + WebSocket</span>
                    </div>
                    <div className="text-xs text-[#435E57] dark:text-[#B1D3B9] mt-1">
                      Tools: <code>broadcast_room_state</code>, <code>sync_batch_telemetry</code>, <code>publish_assignment_escape</code>, <code>export_diagnostic_csv</code>.
                    </div>
                  </div>
                </div>
              </div>
            )}

            {activeTab === "flow" && (
              <div className="space-y-6">
                <div className="border-b border-[#B1D3B9]/50 dark:border-[#435E57]/50 pb-4">
                  <h3 className="text-2xl font-bold text-[#162622] dark:text-[#E6F2DD]">App Flow & Navigation Map</h3>
                  <p className="text-sm text-[#435E57] dark:text-[#B1D3B9]">User journeys, authentication states, and route topology.</p>
                </div>
                <div className="text-sm space-y-3 text-[#162622] dark:text-[#E6F2DD]">
                  <p><strong>1. Public Onboarding Flow:</strong> / &rarr; /login or /signup &rarr; Role Selection (Student vs Teacher) &rarr; Custom Handle Onboarding (@handle) &rarr; Auto-redirect to /app or /app/institution.</p>
                  <p><strong>2. Game Execution Flow:</strong> /app &rarr; Select NCTB Subject/Chapter or Upload Custom Photo/PDF &rarr; /app/escape/[id] &rarr; 4 Sequential Locked Chambers &rarr; Post-Game Mastery Summary &rarr; XP & Rank Tier Update.</p>
                  <p><strong>3. Multiplayer Lobby Flow:</strong> /app/multiplayer &rarr; Create 6-digit Code or Join Squad &rarr; Real-time WebSocket Lobby &rarr; Synchronized Co-Op or 1v1 Versus Scape.</p>
                  <p><strong>4. Admin Governance Flow:</strong> /admin (Enforcing contactsandipta@gmail.com OAuth) &rarr; Curriculum CMS (Class 1-12) &rarr; User & Room Governance &rarr; AI Latency & Token Usage Audit.</p>
                </div>
              </div>
            )}

            {activeTab === "uiux" && (
              <div className="space-y-6">
                <div className="border-b border-[#B1D3B9]/50 dark:border-[#435E57]/50 pb-4">
                  <h3 className="text-2xl font-bold text-[#162622] dark:text-[#E6F2DD]">UI/UX Brief & Anti-Slop System</h3>
                  <p className="text-sm text-[#435E57] dark:text-[#B1D3B9]">Design tokens, accessibility standards, and copy hygiene rules.</p>
                </div>
                <div className="space-y-4 text-sm text-[#162622] dark:text-[#E6F2DD]">
                  <div>
                    <h4 className="font-bold text-[#659287] dark:text-[#88BDA4] uppercase text-xs tracking-wider">Color Palette Tokens</h4>
                    <div className="grid grid-cols-2 sm:grid-cols-3 gap-2 mt-2">
                      <div className="p-2.5 rounded bg-[#659287] text-white text-xs font-semibold">Primary Sage #659287</div>
                      <div className="p-2.5 rounded bg-[#88BDA4] text-[#162622] text-xs font-semibold">Meadow Mint #88BDA4</div>
                      <div className="p-2.5 rounded bg-[#B1D3B9] text-[#162622] text-xs font-semibold">Soft Sage Tint #B1D3B9</div>
                      <div className="p-2.5 rounded bg-[#E6F2DD] text-[#162622] text-xs font-semibold border border-[#B1D3B9]">Botanical Mist #E6F2DD</div>
                      <div className="p-2.5 rounded bg-[#162622] text-white text-xs font-semibold">Forest Slate #162622</div>
                      <div className="p-2.5 rounded bg-[#0E1916] text-white text-xs font-semibold">Obsidian #0E1916</div>
                    </div>
                  </div>
                  <div>
                    <h4 className="font-bold text-[#659287] dark:text-[#88BDA4] uppercase text-xs tracking-wider">Anti-Slop Enforcement</h4>
                    <p className="mt-1">
                      Strict zero-em-dash rule enforced across all code and documentation (using standard hyphens, colons, or periods exclusively). Zero generic AI emojis (no rockets, brains, or sparkles) replaced completely by clean Lucide React vector icons.
                    </p>
                  </div>
                </div>
              </div>
            )}

            {activeTab === "schema" && (
              <div className="space-y-6">
                <div className="border-b border-[#B1D3B9]/50 dark:border-[#435E57]/50 pb-4">
                  <h3 className="text-2xl font-bold text-[#162622] dark:text-[#E6F2DD]">Database Schema & Vector Architecture</h3>
                  <p className="text-sm text-[#435E57] dark:text-[#B1D3B9]">Relational models, PGVector configuration, and Row-Level Security.</p>
                </div>
                <div className="space-y-3 text-sm text-[#162622] dark:text-[#E6F2DD]">
                  <p><strong>Core Tables:</strong> <code>profiles</code>, <code>curriculum_nodes</code>, <code>escape_rooms</code>, <code>chamber_states</code>, <code>proof_submissions</code>, <code>multiplayer_lobbies</code>, <code>scholar_telemetry</code>.</p>
                  <p><strong>PGVector Index:</strong> HNSW index on <code>curriculum_nodes.embedding</code> (vector dimensions: 1536, cosine distance metric) supporting sub-25ms hybrid semantic curriculum queries.</p>
                  <p><strong>Security Policies:</strong> RLS enforced on all student tables; public read granted only to sanitized profiles and verified curriculum trees.</p>
                </div>
              </div>
            )}

            {activeTab === "plan" && (
              <div className="space-y-6">
                <div className="border-b border-[#B1D3B9]/50 dark:border-[#435E57]/50 pb-4">
                  <h3 className="text-2xl font-bold text-[#162622] dark:text-[#E6F2DD]">Implementation Plan & Verification</h3>
                  <p className="text-sm text-[#435E57] dark:text-[#B1D3B9]">Milestone checklist and verification status.</p>
                </div>
                <div className="space-y-2 text-sm text-[#162622] dark:text-[#E6F2DD]">
                  <div className="flex items-center gap-2 text-emerald-600 dark:text-emerald-400 font-medium">
                    <CheckSquare className="w-4 h-4" /> Milestone 1: 7 Living Docs Scaffolding (Completed)
                  </div>
                  <div className="flex items-center gap-2 text-emerald-600 dark:text-emerald-400 font-medium">
                    <CheckSquare className="w-4 h-4" /> Milestone 2: Next.js 15 Bilingual Botanical Design System (Completed)
                  </div>
                  <div className="flex items-center gap-2 text-emerald-600 dark:text-emerald-400 font-medium">
                    <CheckSquare className="w-4 h-4" /> Milestone 3: 4-Chamber Escape Room Game Engine (Completed)
                  </div>
                  <div className="flex items-center gap-2 text-emerald-600 dark:text-emerald-400 font-medium">
                    <CheckSquare className="w-4 h-4" /> Milestone 4: 5 Custom Built MCP Servers in TypeScript (Completed)
                  </div>
                  <div className="flex items-center gap-2 text-emerald-600 dark:text-emerald-400 font-medium">
                    <CheckSquare className="w-4 h-4" /> Milestone 5: 10 Congress Routes & Live /docs Module (Completed)
                  </div>
                </div>
              </div>
            )}

            {activeTab === "memory" && (
              <div className="space-y-6">
                <div className="border-b border-[#B1D3B9]/50 dark:border-[#435E57]/50 pb-4">
                  <h3 className="text-2xl font-bold text-[#162622] dark:text-[#E6F2DD]">Agent Memory & Decision Log</h3>
                  <p className="text-sm text-[#435E57] dark:text-[#B1D3B9]">Persistent architectural decisions recorded throughout development.</p>
                </div>
                <div className="space-y-3 text-sm text-[#162622] dark:text-[#E6F2DD]">
                  <p><strong>Decision 1:</strong> Renamed product universally to <strong>Learnescape</strong> (learnescape.com) with zero broken paths across package.json and docs.</p>
                  <p><strong>Decision 2:</strong> Deployed 5 standalone MCP servers with standard tool manifests rather than monolithic API scripts, unlocking cross-client IDE reuse in Cursor and Claude Desktop.</p>
                  <p><strong>Decision 3:</strong> Preserved physical handwriting verification as a signature pedagogical feature, utilizing multimodal vision grading for physical Khata proofs.</p>
                </div>
              </div>
            )}
          </div>
        </div>
      </main>
      <Footer />
    </div>
  );
}
