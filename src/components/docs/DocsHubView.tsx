"use client";

import React, { useEffect, useMemo, useState } from "react";
import Link from "next/link";
import { PublicLayout } from "@/components/layout/PublicLayout";
import { PageHeader } from "@/components/shared/PageHeader";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { useToast } from "@/components/shared/ToastProvider";
import { useAuth } from "@/lib/auth-context";
import { TOPIC_GRAPH, QUESTION_BANK, getFullCurriculumIndex } from "@/lib/rag-pipeline";
import { NCTB_CLASSES, SUBJECTS_CLASS_10 } from "@/lib/curriculum-data";
import {
  runBilingualParityAudit,
  runSimulatedBaselineBenchmark,
} from "@/lib/evaluation-harness";
import { checkBackendHealth } from "@/lib/server-client";
import { DocsDiagrams } from "@/components/docs/DocsDiagrams";
import {
  AIBC_CHALLENGE_AND_FDE_ALIGNMENT,
  DOCS_DEFAULT_SECTION_ORDER,
  DocsCmsConfig,
  NEXMENT_GLOBAL_TEAM,
  UNICORN_BUSINESS_MODEL,
  evaluateDocsAccess,
  generateDocsMarkdownExport,
  loadDocsCmsConfig,
  saveDocsCmsConfig,
} from "@/lib/docs-cms";
import {
  ArrowRight,
  Award,
  BookOpen,
  CalendarClock,
  CheckCircle2,
  Cpu,
  Database,
  Download,
  ExternalLink,
  FileCode2,
  FileText,
  Layers,
  Lock,
  Mail,
  Printer,
  Rocket,
  Search,
  Share2,
  Shield,
  TrendingUp,
  Users,
} from "lucide-react";

type ViewMode = "all" | "pitch" | "tech";

const SECTION_KEYWORDS: Record<string, string> = {
  "pitch-deck": "executive summary problem solution why now product demonstration demo market opportunity traction unique advantage go to market gtm vision yc pitch deck",
  "business-model": "business model unicorn 100m arr revenue pricing b2c b2b institution sdk licensing unit economics cogs gross margin khanmigo duolingo century tech coursera coach",
  "team-roster": "team nexment global sandipta karmakar zawad hossain th nirob jannatul masuma shihab tahir islam contributors",
  "product-overview": "product overview feature matrix telemetry live sync 3d escape game sathi voice guide",
  "architecture-diagrams": "system architecture diagram data flow svg pipeline 9 agents worker mcp",
  "tech-stack-api": "tech stack nextjs threejs katex cloudflare worker api endpoints ocr vision grade tutor tts generate game mcp servers 22 tools",
  "data-layer": "curriculum data layer nctb openstax cc by 4.0 bijoy legacy ocr rag vector 0.14 abstention mathjs explorer diya arin tasnim",
  "ai-layer": "9 agents profiler retriever difficulty controller bloom latency 3.5s 14s socratic khata pdf to 3d blueprint spaced repetition",
  "rubric-traceability": "aibc 2026 challenge 3.1 ai teacher fde domain technical governance 30 35 35 rubric evaluation",
  "security-rai": "security responsible ai pii redaction prompt injection minors privacy export delete account memory bilingual parity",
  "scalability-roadmap": "scalability roadmap analytics kpis normalized gain retention changelog version history 3.1 serverless edge",
};

const WORKER_ROUTES = [
  { method: "GET", route: "/health", purpose: "Live Cloudflare Worker status, model priority list, and security config." },
  { method: "GET", route: "/models", purpose: "Lists active Gemini text & multimodal model endpoints verified at edge." },
  { method: "POST", route: "/ocr", purpose: "Extracts Unicode Bangla + LaTeX math from textbook/student page scans (handles Bijoy fallback)." },
  { method: "POST", route: "/vision-grade", purpose: "Step-by-step Khata handwritten solution evaluation with deterministic rubric hints." },
  { method: "POST", route: "/tutor", purpose: "RAG-grounded Socratic & code-switched Bangla/English explanation generator." },
  { method: "POST", route: "/tts", purpose: "Gemini native audio Bangla speech generation for Sathi voice coach." },
  { method: "POST", route: "/analyze-upload", purpose: "Inspects uploaded PDFs/images and extracts chapters, concepts, and learning tasks." },
  { method: "POST", route: "/generate-game", purpose: "Synthesizes a 5-station validated 3D escape blueprint tailored to the user topic/PDF." },
];

const MCP_SERVERS = [
  {
    pkg: "mcp/vision-evaluator",
    server: "learnescape-vision-evaluator-mcp",
    tools: "grade_khata_proof, extract_bengali_handwriting, verify_derivation_sequence, score_rubric",
    scope: "Handwritten Khata step parsing & formula verification",
  },
  {
    pkg: "mcp/nctb-curriculum",
    server: "learnescape-nctb-curriculum-mcp",
    tools: "get_class_syllabus, query_chapter_standards, search_curriculum_vectors, cite_page, check_prerequisite",
    scope: "Class 1-12 syllabus lookup & NCTB/OpenStax passage grounding",
  },
  {
    pkg: "mcp/chamber-engine",
    server: "learnescape-chamber-engine-mcp",
    tools: "generate_escape_room, verify_chamber_lock, generate_pedagogical_hint, assign_station, unlock_vault",
    scope: "5-station 3D escape world blueprint generation & task binding",
  },
  {
    pkg: "mcp/scholar-telemetry",
    server: "learnescape-scholar-telemetry-mcp",
    tools: "get_scholar_profile, update_mastery_meter, award_escape_xp, compute_normalized_gain",
    scope: "Student Bloom mastery, latency logs & normalized gain g",
  },
  {
    pkg: "mcp/classroom-sync",
    server: "learnescape-classroom-sync-mcp",
    tools: "create_cohort_session, assign_escape_homework, flag_at_risk_learner, export_institutional_report",
    scope: "Institutional MCP SDK package (UI roles cleanly scoped to student & admin)",
  },
];

export function DocsHubView() {
  const { toast } = useToast();
  const { user } = useAuth();
  const isAdmin = user?.role === "admin";

  const [cmsConfig, setCmsConfig] = useState<DocsCmsConfig>(() => loadDocsCmsConfig());
  const [viewMode, setViewMode] = useState<ViewMode>("all");
  const [searchQuery, setSearchQuery] = useState("");
  const [workerStatus, setWorkerStatus] = useState<string>("Checking live Cloudflare Worker...");
  const [chunksCount, setChunksCount] = useState<number>(() => getFullCurriculumIndex().length);

  const parity = useMemo(() => runBilingualParityAudit(), []);
  const sim = useMemo(() => runSimulatedBaselineBenchmark(), []);
  const totalChapters = useMemo(
    () => SUBJECTS_CLASS_10.reduce((sum, s) => sum + s.chapters.length, 0),
    []
  );

  useEffect(() => {
    setCmsConfig(loadDocsCmsConfig());
    setChunksCount(getFullCurriculumIndex().length);
    let active = true;
    checkBackendHealth()
      .then((res) => {
        if (!active) return;
        setWorkerStatus(res.statusText);
      })
      .catch(() => {
        if (active) setWorkerStatus("Offline / Local Grounded Fallback Active");
      });
    return () => {
      active = false;
    };
  }, []);

  const accessState = evaluateDocsAccess(cmsConfig, isAdmin);

  const orderedSections = useMemo(() => {
    const byId = new Map(DOCS_DEFAULT_SECTION_ORDER.map((s) => [s.id, s]));
    const ordered = cmsConfig.sectionOrder
      .map((id) => byId.get(id))
      .filter((x): x is (typeof DOCS_DEFAULT_SECTION_ORDER)[number] => Boolean(x));
    for (const s of DOCS_DEFAULT_SECTION_ORDER) {
      if (!ordered.some((o) => o.id === s.id)) ordered.push(s);
    }
    return ordered.filter((sec) => {
      const edit = cmsConfig.sectionEdits[sec.id];
      if (!isAdmin && edit?.status === "draft") return false;
      if (viewMode === "pitch" && sec.group !== "pitch") return false;
      if (viewMode === "tech" && sec.group !== "tech") return false;
      const q = searchQuery.trim().toLowerCase();
      if (!q) return true;
      const hay = `${sec.defaultTitle} ${edit?.title ?? ""} ${edit?.customNote ?? ""} ${SECTION_KEYWORDS[sec.id] ?? ""}`.toLowerCase();
      return hay.includes(q);
    });
  }, [cmsConfig, isAdmin, searchQuery, viewMode]);

  const handlePrintPdf = () => {
    if (typeof window !== "undefined") {
      window.print();
    }
  };

  const handleExportMarkdown = () => {
    const md = generateDocsMarkdownExport({
      workerStatus,
      parityPct: parity.bilingualCoveragePct,
      simGainDelta: sim.deltaNormalizedGainG,
      customEdits: cmsConfig.sectionEdits,
    });
    const blob = new Blob([md], { type: "text/markdown;charset=utf-8" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = "learnescape-docs-whitepaper-2026.md";
    a.click();
    URL.revokeObjectURL(url);
    toast({ title: "Downloaded Markdown documentation (.md)", variant: "success" });
  };

  const handleExportJson = () => {
    const payload = {
      exportedAt: new Date().toISOString(),
      product: "Learnescape",
      liveUrl: "https://learnescape.web.app",
      event: "International AI Builders Congress 2026 - LearnSphere AI / AI Teacher",
      team: NEXMENT_GLOBAL_TEAM,
      telemetry: {
        indexedChunks: chunksCount,
        questionBankSize: QUESTION_BANK.length,
        topicNodes: TOPIC_GRAPH.length,
        flagshipSubjects: SUBJECTS_CLASS_10.length,
        flagshipEscapeChapters: totalChapters,
        classStructureSlots: NCTB_CLASSES.length,
        bilingualParityPct: parity.bilingualCoveragePct,
        simulatedBaselineDelta: sim.deltaNormalizedGainG,
        workerHealth: workerStatus,
      },
      businessModel: UNICORN_BUSINESS_MODEL,
      rubricAlignment: AIBC_CHALLENGE_AND_FDE_ALIGNMENT,
      mcpServers: MCP_SERVERS,
    };
    const blob = new Blob([JSON.stringify(payload, null, 2)], { type: "application/json" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = "learnescape-docs-audit.json";
    a.click();
    URL.revokeObjectURL(url);
    toast({ title: "Exported live JSON specification", variant: "success" });
  };

  const handleCopyShareUrl = async () => {
    try {
      await navigator.clipboard.writeText(window.location.href);
      toast({ title: "Shareable /docs URL copied", variant: "success" });
    } catch {
      toast({ title: "Copy failed - copy directly from browser bar", variant: "default" });
    }
  };

  const handleUpdateDiagramCaption = (key: "archCaption" | "dataCaption", val: string) => {
    const next: DocsCmsConfig = {
      ...cmsConfig,
      sectionEdits: {
        ...cmsConfig.sectionEdits,
        ["architecture-diagrams"]: {
          ...cmsConfig.sectionEdits["architecture-diagrams"],
          [key === "archCaption" ? "title" : "subtitle"]: val,
        },
      },
    };
    setCmsConfig(saveDocsCmsConfig(next));
  };

  if (!accessState.allowed) {
    return (
      <PublicLayout>
        <div className="mx-auto max-w-2xl px-4 py-20 text-center space-y-6">
          <div className="mx-auto flex h-14 w-14 items-center justify-center rounded-2xl border border-amber-500/30 bg-amber-500/10 text-amber-400">
            <Lock className="h-7 w-7" />
          </div>
          <div className="space-y-2">
            <Badge variant="warning">HTTP 403 - Documentation Window Closed</Badge>
            <h1 className="text-2xl font-bold text-foreground">
              Documentation Currently Not Available
            </h1>
            <p className="text-sm text-muted-foreground leading-relaxed">
              {accessState.reason === "disabled"
                ? "Public visibility for /docs has been disabled by the platform administrator."
                : `Scheduled public access window (${accessState.windowLabel}) is not currently active.`}
            </p>
          </div>
          <div className="flex flex-wrap justify-center gap-3">
            <Button asChild variant="outline">
              <Link href="/">Return Home</Link>
            </Button>
            <Button asChild>
              <Link href="/admin?tab=docs-cms">Admin Access &amp; Schedule Control</Link>
            </Button>
          </div>
        </div>
      </PublicLayout>
    );
  }

  const isVisible = (id: string) => orderedSections.some((s) => s.id === id);
  const sectionOrderOf = (id: string) => {
    const idx = orderedSections.findIndex((s) => s.id === id);
    return idx >= 0 ? idx : 99;
  };
  const renderSectionEditCallout = (id: string) => {
    const edit = cmsConfig.sectionEdits[id];
    if (!edit?.title && !edit?.customNote) return null;
    return (
      <div className="col-span-full rounded-lg border border-primary/30 bg-primary/5 px-3 py-2 text-xs space-y-0.5">
        {edit.title && (
          <div className="font-semibold text-primary">CMS Section Title: {edit.title}</div>
        )}
        {edit.customNote && (
          <p className="text-muted-foreground whitespace-pre-wrap">{edit.customNote}</p>
        )}
      </div>
    );
  };

  return (
    <PublicLayout>
      <style>{`
        @media print {
          header, footer, nav, .no-print { display: none !important; }
          body { background: #ffffff !important; color: #0f172a !important; }
          .print-break-avoid { break-inside: avoid; }
        }
      `}</style>

      <div className="mx-auto max-w-7xl px-4 py-8 sm:px-6 lg:px-8 space-y-6">
        <PageHeader
          badge="Official Documentation Hub, YC Pitch Deck & Whitepaper"
          title="Learnescape Architecture, Business Model & Technical Docs"
          description="Complete system specification, YC-style investor & Congress pitch deck, $100M scale capacity assumptions, 9-agent architecture, 5 MCP servers, and live verified telemetry."
          actions={
            <div className="no-print flex flex-wrap gap-2">
              <Button size="sm" variant="outline" onClick={handlePrintPdf} className="gap-1.5">
                <Printer className="h-3.5 w-3.5 text-primary" />
                <span>Print / PDF</span>
              </Button>
              <Button size="sm" variant="outline" onClick={handleExportMarkdown} className="gap-1.5">
                <Download className="h-3.5 w-3.5 text-primary" />
                <span>Export .md</span>
              </Button>
              <Button size="sm" variant="outline" onClick={handleExportJson} className="gap-1.5">
                <FileCode2 className="h-3.5 w-3.5 text-primary" />
                <span>Export JSON</span>
              </Button>
              <Button size="sm" variant="outline" onClick={handleCopyShareUrl} className="gap-1.5">
                <Share2 className="h-3.5 w-3.5 text-primary" />
                <span>Copy Link</span>
              </Button>
              {isAdmin && (
                <Button asChild size="sm" className="gap-1.5">
                  <Link href="/admin?tab=docs-cms">
                    <CalendarClock className="h-3.5 w-3.5" />
                    <span>Admin Docs Controls</span>
                  </Link>
                </Button>
              )}
            </div>
          }
        />

        {/* Control Toolbar: Search + View Filter + Access Window Indicator */}
        <div className="no-print rounded-2xl border border-border bg-card/70 p-4 flex flex-col lg:flex-row lg:items-center lg:justify-between gap-3">
          <div className="flex flex-wrap items-center gap-2">
            {(
              [
                { key: "all", label: "All Sections (A-K)" },
                { key: "pitch", label: "YC Pitch & Business Model" },
                { key: "tech", label: "Technical Whitepaper & Diagrams" },
              ] as const
            ).map((tab) => (
              <Button
                key={tab.key}
                size="sm"
                variant={viewMode === tab.key ? "default" : "outline"}
                onClick={() => setViewMode(tab.key)}
              >
                {tab.label}
              </Button>
            ))}
          </div>

          <div className="flex flex-wrap items-center gap-2 sm:w-auto w-full">
            <div className="relative flex-1 sm:w-72">
              <Search className="h-3.5 w-3.5 text-muted-foreground absolute left-3 top-1/2 -translate-y-1/2" />
              <Input
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder="Search pitch, $100M, RAG, MCP, team..."
                className="pl-8 h-9 text-xs"
                aria-label="Search documentation sections"
              />
            </div>
            {searchQuery && (
              <Button size="sm" variant="ghost" onClick={() => setSearchQuery("")}>
                Clear
              </Button>
            )}
            <Badge variant="outline" className="text-[11px] font-mono">
              Window: {accessState.windowLabel}
            </Badge>
          </div>
        </div>

        {/* Main 2-Column Layout: Sticky Anchor Nav + Document Body */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
          {/* Left Sticky Section Jump Sidebar */}
          <aside className="no-print lg:col-span-3 lg:sticky lg:top-20 rounded-2xl border border-border bg-card/60 p-4 space-y-3">
            <div className="text-xs font-semibold uppercase tracking-wider text-muted-foreground">
              Section Index ({orderedSections.length})
            </div>
            <nav className="space-y-1" aria-label="Documentation Sections">
              {orderedSections.map((sec) => {
                const edit = cmsConfig.sectionEdits[sec.id];
                return (
                  <a
                    key={sec.id}
                    href={`#${sec.id}`}
                    className="flex items-center justify-between gap-2 rounded-lg px-2.5 py-1.5 text-xs text-muted-foreground hover:bg-muted/60 hover:text-foreground transition-colors"
                  >
                    <span className="truncate">{edit?.title || sec.defaultTitle}</span>
                    {edit?.status === "draft" && (
                      <Badge variant="warning" className="text-[10px]">
                        Draft
                      </Badge>
                    )}
                  </a>
                );
              })}
            </nav>

            <div className="border-t border-border pt-3 space-y-2 text-[11px] text-muted-foreground">
              <div className="font-semibold text-foreground">Quick Judge Links</div>
              <div className="flex flex-col gap-1">
                <Link href="/demo" className="text-primary hover:underline flex items-center gap-1">
                  <ArrowRight className="h-3 w-3" /> /demo (90s Live Flow)
                </Link>
                <Link href="/demo-user" className="text-primary hover:underline flex items-center gap-1">
                  <ArrowRight className="h-3 w-3" /> /demo-user (Student App)
                </Link>
                <Link href="/presentation" className="text-primary hover:underline flex items-center gap-1">
                  <ArrowRight className="h-3 w-3" /> /presentation (Commercial Case)
                </Link>
                <Link href="/requirements" className="text-primary hover:underline flex items-center gap-1">
                  <ArrowRight className="h-3 w-3" /> /requirements (30s Proof Map)
                </Link>
                <a href="/llms.txt" className="text-primary hover:underline flex items-center gap-1">
                  <ExternalLink className="h-3 w-3" /> /llms.txt (AI Evaluator Index)
                </a>
              </div>
            </div>
          </aside>

          {/* Main Documentation & Pitch Deck Content */}
          <main className="lg:col-span-9 flex flex-col gap-8 min-w-0">
            {orderedSections.length === 0 && (
              <Card>
                <CardContent className="p-8 text-center text-sm text-muted-foreground">
                  No sections match &ldquo;{searchQuery}&rdquo;. Try clearing your search filter.
                </CardContent>
              </Card>
            )}

            {/* A. YC-Style Pitch Deck */}
            {isVisible("pitch-deck") && (
              <section id="pitch-deck" style={{ order: sectionOrderOf("pitch-deck") }} className="scroll-mt-20 space-y-4 print-break-avoid">
                <Card className="border-primary/25">
                  <CardHeader>
                    <div className="flex flex-wrap items-center justify-between gap-2">
                      <Badge variant="default">Part I: YC-Style Pitch Deck</Badge>
                      <span className="text-xs font-mono text-muted-foreground">
                        International AI Builders Congress 2026 - Challenge 3.1 (AI Teacher)
                      </span>
                    </div>
                    <CardTitle className="text-xl mt-2">
                      {cmsConfig.sectionEdits["pitch-deck"]?.title || "A. Learnescape: Turn Any Textbook Chapter Into a 3D Escape Game"}
                    </CardTitle>
                    <CardDescription>
                      Curriculum-grounded adaptive AI tutor with 4-quadrant Bloom + latency adaptation, Sathi Bangla native voice guidance, and instant PDF-to-3D escape missions.
                    </CardDescription>
                  </CardHeader>
                  <CardContent className="space-y-4 text-xs">
                    {renderSectionEditCallout("pitch-deck")}
                    <div className="rounded-xl border border-primary/25 bg-primary/5 p-4 space-y-1.5">
                      <div className="font-semibold text-sm text-foreground">Executive Summary</div>
                      <p className="text-muted-foreground leading-relaxed">
                        Learnescape turns Class 1-12 textbooks and student-uploaded PDFs into interactive 3D escape missions guided by a 9-agent adaptive AI Teacher. Rather than treating every wrong click identically, Learnescape combines Bloom&apos;s Taxonomy (L1-L6), response-latency classification (`3.5s` slip vs `14s` fluency cutoff), grounded RAG (`0.14` abstention gate), Khata handwritten grading, and Sathi human-native Bangla voice coaching to deliver measurable normalized learning gains (`g`).
                      </p>
                    </div>

                    <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                      <div className="rounded-xl border border-border bg-muted/25 p-4 space-y-1.5">
                        <div className="font-semibold text-sm text-foreground">1. The Problem</div>
                        <p className="text-muted-foreground leading-relaxed">
                          Students spend hours playing PUBG and Free Fire yet find 50:1 classrooms and flat digital PDFs boring. Generic AI chatbots hallucinate ungrounded answers and treat a 2-second impulsive guess identically to a 25-second conceptual struggle. Meanwhile, Bangladeshi Class 1-12 learners lack Bangla-first adaptive STEM tooling.
                        </p>
                      </div>
                      <div className="rounded-xl border border-primary/30 bg-primary/5 p-4 space-y-1.5">
                        <div className="font-semibold text-sm text-foreground">2. The Solution</div>
                        <p className="text-muted-foreground leading-relaxed">
                          Every chapter (Class 1-12) or uploaded PDF/photo becomes an interactive 3D Escape Room. Students unlock 5 themed rooms by solving adaptive MCQs, 4-part Creative Questions (CQ), handwritten Khata paper problems graded by AI Vision + deterministic mathjs checks, and 3D lab instruments with Sathi Bangla voice coaching.
                        </p>
                      </div>
                      <div className="rounded-xl border border-border bg-muted/25 p-4 space-y-1.5">
                        <div className="font-semibold text-sm text-foreground">3. Why Now &amp; Product Demonstration</div>
                        <p className="text-muted-foreground leading-relaxed">
                          Lightweight Gemini Flash-Lite / Flash models behind a Cloudflare Edge Worker + client-side Three.js allow rich 3D learning labs and custom PDF-to-3D generation on mid-range mobile phones with scale-to-zero fixed server costs. Verify the full loop live at /demo and /app/escape/phy-c9-ch01.
                        </p>
                      </div>
                      <div className="rounded-xl border border-border bg-muted/25 p-4 space-y-1.5">
                        <div className="font-semibold text-sm text-foreground">4. Market Opportunity &amp; Honest Traction</div>
                        <p className="text-muted-foreground leading-relaxed">
                          Initial beachhead: 37M+ Bangladeshi K-12 students and coaching batches, expanding across South Asia, MENA, and global ESL learners. Current status: Working pre-revenue production build with {chunksCount} indexed core passages (plus 1,366 full-book OCR chunks verified in docs/RAG-REPORT.md), {QUESTION_BANK.length} EN/BN items, and live 3D labs (no invented revenue or unverified pilots claimed).
                        </p>
                      </div>
                      <div className="rounded-xl border border-border bg-muted/25 p-4 space-y-1.5">
                        <div className="font-semibold text-sm text-foreground">5. Unique Advantage &amp; Go-To-Market (GTM)</div>
                        <p className="text-muted-foreground leading-relaxed">
                          Unfair moat: Bangla-first pedagogy + Bijoy legacy PDF OCR recovery + contextual latency adaptation + 3D spatial reinforcement. GTM Stage 1: Free student viral challenges &amp; coaching-batch pilots (using built-in join codes &amp; CSV exports); Stage 2: Institutional school licensing; Stage 3: Global Publisher MCP SDK.
                        </p>
                      </div>
                      <div className="rounded-xl border border-border bg-muted/25 p-4 space-y-1.5">
                        <div className="font-semibold text-sm text-foreground">6. Long-Term Vision</div>
                        <p className="text-muted-foreground leading-relaxed">
                          Transform every textbook globally into an accessible, individualized 3D mastery world where no student falls behind because of language barriers, 50:1 class ratios, or ungrounded AI tools.
                        </p>
                      </div>
                    </div>

                    <div className="rounded-xl border border-border bg-card p-4 flex flex-wrap items-center justify-between gap-3">
                      <div className="space-y-0.5">
                        <div className="font-semibold text-foreground">Interactive 10-Slide Deck &amp; Live 90s Loop</div>
                        <div className="text-muted-foreground">
                          Inspect full keyboard-navigable slides or test the zero-login adaptive diagnosis -&gt; feedback loop live.
                        </div>
                      </div>
                      <div className="flex flex-wrap gap-2">
                        <Button asChild size="sm" variant="outline">
                          <Link href="/pitchdeck">Open 10-Slide Deck</Link>
                        </Button>
                        <Button asChild size="sm">
                          <Link href="/demo">Launch 90s Judge Demo</Link>
                        </Button>
                      </div>
                    </div>
                  </CardContent>
                </Card>
              </section>
            )}

            {/* B. Unicorn Business Model & $100M ARR Capacity */}
            {isVisible("business-model") && (
              <section id="business-model" style={{ order: sectionOrderOf("business-model") }} className="scroll-mt-20 space-y-4 print-break-avoid">
                <Card>
                  <CardHeader>
                    <div className="flex flex-wrap items-center justify-between gap-2">
                      <Badge variant="warning">FDE-D6 &amp; FDE-G7 Modeled Scenario</Badge>
                      <span className="text-xs font-mono text-muted-foreground">
                        Zero Unverified Revenue Claims
                      </span>
                    </div>
                    <CardTitle className="text-lg flex items-center gap-2 mt-1">
                      <TrendingUp className="h-4 w-4 text-primary" />
                      <span>{cmsConfig.sectionEdits["business-model"]?.title || "B. Unicorn-Scale Business Model & $100M Annual Revenue Capacity"}</span>
                    </CardTitle>
                    <CardDescription>{UNICORN_BUSINESS_MODEL.disclosure}</CardDescription>
                  </CardHeader>
                  <CardContent className="space-y-6 text-xs">
                    {renderSectionEditCallout("business-model")}
                    {/* 3 Engines */}
                    <div className="grid grid-cols-1 md:grid-cols-3 gap-3">
                      {UNICORN_BUSINESS_MODEL.engines.map((eng) => (
                        <div key={eng.id} className="rounded-xl border border-border bg-muted/20 p-4 flex flex-col justify-between gap-3">
                          <div className="space-y-1.5">
                            <Badge variant="outline" className="text-[10px]">
                              {eng.statusNote}
                            </Badge>
                            <div className="font-semibold text-sm text-foreground">{eng.tier}</div>
                            <div className="text-[11px] text-primary font-medium">{eng.segment}</div>
                            <p className="text-muted-foreground leading-relaxed">{eng.valueProp}</p>
                          </div>
                          <div className="border-t border-border pt-2 space-y-0.5 font-mono text-[11px]">
                            <div className="text-foreground">BD: {eng.bdPrice}</div>
                            <div className="text-muted-foreground">Global: {eng.globalPrice}</div>
                          </div>
                        </div>
                      ))}
                    </div>

                    {/* $100M ARR Mathematical Capacity Model */}
                    <div className="rounded-xl border border-amber-500/30 bg-amber-500/5 p-4 space-y-3">
                      <div className="flex flex-wrap items-center justify-between gap-2">
                        <div className="font-semibold text-sm text-foreground">
                          Mathematical Path to {UNICORN_BUSINESS_MODEL.cgrsScaleModel.targetArrUsd}
                        </div>
                        <Badge variant="warning">Modeled Financial Assumption (Not Current Traction)</Badge>
                      </div>
                      <div className="overflow-x-auto">
                        <table className="w-full text-left border-collapse">
                          <thead>
                            <tr className="border-b border-border text-muted-foreground">
                              <th className="py-2 pr-3 font-medium">Revenue Pillar</th>
                              <th className="py-2 pr-3 font-medium">Target Scale Volume</th>
                              <th className="py-2 pr-3 font-medium">Blended ARPU</th>
                              <th className="py-2 font-medium">Modeled ARR</th>
                            </tr>
                          </thead>
                          <tbody className="divide-y divide-border/70">
                            {UNICORN_BUSINESS_MODEL.cgrsScaleModel.pillars.map((p) => (
                              <tr key={p.pillar}>
                                <td className="py-2 pr-3 font-semibold text-foreground">{p.pillar}</td>
                                <td className="py-2 pr-3 text-muted-foreground">{p.targetAccounts}</td>
                                <td className="py-2 pr-3 font-mono text-foreground">{p.blendedArpu}</td>
                                <td className="py-2 font-mono font-bold text-primary">{p.modeledArr}</td>
                              </tr>
                            ))}
                          </tbody>
                        </table>
                      </div>

                      <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 pt-2">
                        {UNICORN_BUSINESS_MODEL.cgrsScaleModel.unitEconomics.map((u) => (
                          <div key={u.metric} className="rounded-lg border border-border bg-card/80 p-3 space-y-1">
                            <div className="text-[11px] text-muted-foreground">{u.metric}</div>
                            <div className="font-mono font-bold text-sm text-foreground">{u.modeledValue}</div>
                            <p className="text-[11px] text-muted-foreground leading-relaxed">{u.rationale}</p>
                          </div>
                        ))}
                      </div>
                    </div>

                    {/* Competitor Comparison */}
                    <div className="space-y-2">
                      <div className="font-semibold text-sm text-foreground">
                        Competitive Moat vs Global Incumbents
                      </div>
                      <div className="overflow-x-auto">
                        <table className="w-full text-left border-collapse">
                          <thead>
                            <tr className="border-b border-border text-muted-foreground">
                              <th className="py-2 pr-3 font-medium">Platform</th>
                              <th className="py-2 pr-3 font-medium">Bangla &amp; Multilingual</th>
                              <th className="py-2 pr-3 font-medium">Latency Policy</th>
                              <th className="py-2 pr-3 font-medium">RAG &amp; Abstention</th>
                              <th className="py-2 font-medium">Learning Format</th>
                            </tr>
                          </thead>
                          <tbody className="divide-y divide-border/70">
                            {UNICORN_BUSINESS_MODEL.competitors.map((c) => (
                              <tr key={c.product} className={c.product.includes("Learnescape") ? "bg-primary/5" : ""}>
                                <td className="py-2 pr-3 font-semibold text-foreground">{c.product}</td>
                                <td className="py-2 pr-3 text-muted-foreground">{c.languageFocus}</td>
                                <td className="py-2 pr-3 text-muted-foreground">{c.latencyAware}</td>
                                <td className="py-2 pr-3 text-muted-foreground">{c.curriculumRag}</td>
                                <td className="py-2 text-muted-foreground">{c.worldExperience}</td>
                              </tr>
                            ))}
                          </tbody>
                        </table>
                      </div>
                    </div>
                  </CardContent>
                </Card>
              </section>
            )}

            {/* C. Mandatory Team Nexment Global */}
            {isVisible("team-roster") && (
              <section id="team-roster" style={{ order: sectionOrderOf("team-roster") }} className="scroll-mt-20 space-y-4 print-break-avoid">
                <Card>
                  <CardHeader>
                    <div className="flex flex-wrap items-center justify-between gap-2">
                      <CardTitle className="text-lg flex items-center gap-2">
                        <Users className="h-4 w-4 text-primary" />
                        <span>C. Team Nexment Global &amp; Verified Contributors</span>
                      </CardTitle>
                      <a
                        href="https://github.com/skbarno/learnescape"
                        target="_blank"
                        rel="noreferrer"
                        className="text-xs font-mono text-primary hover:underline flex items-center gap-1"
                      >
                        <span>github.com/skbarno/learnescape</span>
                        <ExternalLink className="h-3 w-3" />
                      </a>
                    </div>
                    <CardDescription>
                      Submitted roster aligned with CloudCamp International AI Builders Congress 2026 entry.
                    </CardDescription>
                  </CardHeader>
                  <CardContent className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4 text-xs">
                    {renderSectionEditCallout("team-roster")}
                    {NEXMENT_GLOBAL_TEAM.map((member) => (
                      <div
                        key={member.id}
                        className="h-full rounded-xl border border-border bg-muted/20 p-4 flex flex-col justify-between gap-3"
                      >
                        <div className="space-y-2.5">
                          <div className="flex items-center gap-3">
                            <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full border border-primary/40 bg-primary/15 text-xs font-bold text-primary">
                              {member.initials}
                            </div>
                            <div className="min-w-0">
                              <div className="font-semibold text-sm text-foreground truncate">
                                {member.name}
                              </div>
                              <div className="text-[11px] text-primary font-medium truncate">
                                {member.role}
                              </div>
                            </div>
                          </div>
                          <p className="text-muted-foreground leading-relaxed">
                            {member.contribution}
                          </p>
                        </div>
                        <div className="border-t border-border/70 pt-2 flex flex-wrap items-center justify-between gap-1 text-[11px] text-muted-foreground">
                          <Badge variant="outline" className="text-[10px]">
                            {member.track} ({member.location})
                          </Badge>
                          <a
                            href={`mailto:${member.email || "contactsandipta@gmail.com"}`}
                            className="inline-flex items-center gap-1 text-primary hover:underline truncate max-w-full"
                          >
                            <Mail className="h-3 w-3 shrink-0" />
                            <span className="truncate">{member.email || "contactsandipta@gmail.com"}</span>
                          </a>
                        </div>
                      </div>
                    ))}
                  </CardContent>
                </Card>
              </section>
            )}

            {/* D. Product Overview & Live Telemetry Sync */}
            {isVisible("product-overview") && (
              <section id="product-overview" style={{ order: sectionOrderOf("product-overview") }} className="scroll-mt-20 space-y-4 print-break-avoid">
                <Card>
                  <CardHeader>
                    <CardTitle className="text-lg flex items-center gap-2">
                      <BookOpen className="h-4 w-4 text-primary" />
                      <span>{cmsConfig.sectionEdits["product-overview"]?.title || "D. Product Overview & Live System Sync"}</span>
                    </CardTitle>
                    <CardDescription>
                      Automatically synchronized with running curriculum index, question bank, evaluation harness, and Cloudflare Edge proxy.
                    </CardDescription>
                  </CardHeader>
                  <CardContent className="space-y-4 text-xs">
                    {renderSectionEditCallout("product-overview")}
                    <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
                      <div className="rounded-xl border border-border bg-muted/25 p-3">
                        <div className="text-[11px] text-muted-foreground">Indexed Passages</div>
                        <div className="text-xl font-bold font-mono text-primary mt-0.5">{chunksCount}</div>
                        <div className="text-[11px] text-muted-foreground">NCTB + OpenStax RAG</div>
                      </div>
                      <div className="rounded-xl border border-border bg-muted/25 p-3">
                        <div className="text-[11px] text-muted-foreground">Bilingual Items</div>
                        <div className="text-xl font-bold font-mono text-foreground mt-0.5">{QUESTION_BANK.length}</div>
                        <div className="text-[11px] text-muted-foreground">{parity.bilingualCoveragePct}% EN/BN parity</div>
                      </div>
                      <div className="rounded-xl border border-border bg-muted/25 p-3">
                        <div className="text-[11px] text-muted-foreground">Flagship Subjects</div>
                        <div className="text-xl font-bold font-mono text-foreground mt-0.5">{SUBJECTS_CLASS_10.length}</div>
                        <div className="text-[11px] text-muted-foreground">{totalChapters} chapters · {NCTB_CLASSES.length} class slots</div>
                      </div>
                      <div className="rounded-xl border border-border bg-muted/25 p-3">
                        <div className="text-[11px] text-muted-foreground">Edge Worker</div>
                        <div className="text-sm font-bold text-primary mt-1">{workerStatus}</div>
                      </div>
                    </div>

                    <div className="rounded-xl border border-border bg-muted/20 p-4 space-y-2">
                      <div className="font-semibold text-foreground">Core Implemented vs Modeled Capabilities</div>
                      <ul className="grid grid-cols-1 sm:grid-cols-2 gap-2 text-muted-foreground">
                        <li className="flex items-start gap-2">
                          <CheckCircle2 className="h-3.5 w-3.5 text-primary shrink-0 mt-0.5" />
                          <span><strong className="text-foreground">Implemented:</strong> Class 1-12 syllabus selector + custom PDF/image-to-5-station 3D escape generator.</span>
                        </li>
                        <li className="flex items-start gap-2">
                          <CheckCircle2 className="h-3.5 w-3.5 text-primary shrink-0 mt-0.5" />
                          <span><strong className="text-foreground">Implemented:</strong> 4-quadrant Bloom + response latency adaptation + RAG 0.14 abstention.</span>
                        </li>
                        <li className="flex items-start gap-2">
                          <CheckCircle2 className="h-3.5 w-3.5 text-primary shrink-0 mt-0.5" />
                          <span><strong className="text-foreground">Implemented:</strong> Pre/Post Form A-&gt;B normalized gain + isolated 30-learner baseline eval.</span>
                        </li>
                        <li className="flex items-start gap-2">
                          <CheckCircle2 className="h-3.5 w-3.5 text-primary shrink-0 mt-0.5" />
                          <span><strong className="text-foreground">Implemented:</strong> 3 friendly GLB heroes (Diya, Arin, Tasnim), KaTeX + mhchem, Sathi Bangla TTS.</span>
                        </li>
                      </ul>
                    </div>
                  </CardContent>
                </Card>
              </section>
            )}

            {/* E. Interactive SVG System Architecture & Data Flow */}
            {isVisible("architecture-diagrams") && (
              <section id="architecture-diagrams" style={{ order: sectionOrderOf("architecture-diagrams") }} className="scroll-mt-20 space-y-4 print-break-avoid">
                <Card>
                  <CardHeader>
                    <CardTitle className="text-lg flex items-center gap-2">
                      <Layers className="h-4 w-4 text-primary" />
                      <span>E. System Architecture &amp; Data Flow Diagrams</span>
                    </CardTitle>
                    <CardDescription>
                      Clean vector topology synchronized with src/lib/ai-agents.ts, cloudflare/worker.js, and mcp/* packages.
                    </CardDescription>
                  </CardHeader>
                  <CardContent>
                    <DocsDiagrams
                      editable={isAdmin}
                      architectureNote={cmsConfig.sectionEdits["architecture-diagrams"]?.title}
                      dataFlowNote={cmsConfig.sectionEdits["architecture-diagrams"]?.subtitle}
                      onUpdateArchitectureNote={(val) => handleUpdateDiagramCaption("archCaption", val)}
                      onUpdateDataFlowNote={(val) => handleUpdateDiagramCaption("dataCaption", val)}
                    />
                  </CardContent>
                </Card>
              </section>
            )}

            {/* F. Tech Stack, Worker API & 5 MCP Servers */}
            {isVisible("tech-stack-api") && (
              <section id="tech-stack-api" style={{ order: sectionOrderOf("tech-stack-api") }} className="scroll-mt-20 space-y-4 print-break-avoid">
                <Card>
                  <CardHeader>
                    <CardTitle className="text-lg flex items-center gap-2">
                      <FileCode2 className="h-4 w-4 text-primary" />
                      <span>F. Tech Stack, Cloudflare Worker API &amp; 5 MCP Servers</span>
                    </CardTitle>
                    <CardDescription>
                      Static Next.js 15 App Router + Three.js WebGL + Firebase Auth/Firestore/Hosting + Cloudflare Edge Gemini Proxy.
                    </CardDescription>
                  </CardHeader>
                  <CardContent className="space-y-5 text-xs">
                    <div className="space-y-2">
                      <div className="font-semibold text-foreground">Cloudflare Worker Endpoints (learnescape-gemini-proxy.nexmentglobal.workers.dev)</div>
                      <div className="overflow-x-auto">
                        <table className="w-full text-left border-collapse">
                          <thead>
                            <tr className="border-b border-border text-muted-foreground">
                              <th className="py-2 pr-3 font-medium">Method</th>
                              <th className="py-2 pr-3 font-medium">Endpoint</th>
                              <th className="py-2 font-medium">Responsibility</th>
                            </tr>
                          </thead>
                          <tbody className="divide-y divide-border/70">
                            {WORKER_ROUTES.map((r) => (
                              <tr key={r.route}>
                                <td className="py-1.5 pr-3 font-mono text-primary font-semibold">{r.method}</td>
                                <td className="py-1.5 pr-3 font-mono text-foreground">{r.route}</td>
                                <td className="py-1.5 text-muted-foreground">{r.purpose}</td>
                              </tr>
                            ))}
                          </tbody>
                        </table>
                      </div>
                    </div>

                    <div className="space-y-2">
                      <div className="font-semibold text-foreground">5 Built TypeScript MCP Servers (22 Tools under mcp/)</div>
                      <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                        {MCP_SERVERS.map((m) => (
                          <div key={m.server} className="rounded-xl border border-border bg-muted/20 p-3 space-y-1">
                            <div className="flex items-center justify-between gap-2">
                              <span className="font-mono font-semibold text-primary">{m.server}</span>
                              <Badge variant="outline" className="text-[10px]">{m.pkg}</Badge>
                            </div>
                            <p className="text-muted-foreground">{m.scope}</p>
                            <div className="font-mono text-[10.5px] text-foreground/80">Tools: {m.tools}</div>
                          </div>
                        ))}
                      </div>
                    </div>
                  </CardContent>
                </Card>
              </section>
            )}

            {/* G. Curriculum Data Layer, RAG & Bijoy OCR */}
            {isVisible("data-layer") && (
              <section id="data-layer" style={{ order: sectionOrderOf("data-layer") }} className="scroll-mt-20 space-y-4 print-break-avoid">
                <Card>
                  <CardHeader>
                    <CardTitle className="text-lg flex items-center gap-2">
                      <Database className="h-4 w-4 text-primary" />
                      <span>G. Data Layer, Grounded RAG &amp; Bijoy Legacy OCR</span>
                    </CardTitle>
                    <CardDescription>
                      Verified knowledge base grounding without inventing textbook claims or silently hallucinating answers.
                    </CardDescription>
                  </CardHeader>
                  <CardContent className="space-y-3 text-xs text-muted-foreground leading-relaxed">
                    <p>
                      <strong className="text-foreground">Verified Sources:</strong> Secondary NCTB Class 9-10 Physics (2026 edition JSON chunk index with page/chapter citations), OpenStax Physics Vol. 1 and Chemistry 2e (CC BY 4.0), UCI Student Performance heuristics (Cortez &amp; Silva), and private student-uploaded PDFs/notes.
                    </p>
                    <p>
                      <strong className="text-foreground">Bijoy OCR Recovery:</strong> Many Bangladesh PDFs copy as corrupted legacy ASCII fonts. Learnescape detects malformed glyph streams automatically (`src/lib/pdf-bijoy-detector.ts`) and routes page images to Gemini Vision OCR (`/ocr`) to output clean Unicode Bangla + KaTeX LaTeX math.
                    </p>
                    <p>
                      <strong className="text-foreground">3D Assets &amp; Rigging Integrity:</strong> Replaces generic boxes with three upright friendly rigged GLB heroes (`Explorer Diya`, `Scientist Arin`, `Scholar Tasnim`), CC0 Poly Haven lighting (`studio_small_09_1k.hdr`), and modular 3-world escape scenes (`Science Complex`, `Ancient Library`, `Eco City`).
                    </p>
                    <Button asChild size="sm" variant="outline">
                      <Link href="/data">Inspect Live Vector Search &amp; Lineage</Link>
                    </Button>
                  </CardContent>
                </Card>
              </section>
            )}

            {/* H. AI Layer, 9 Agents & PDF-to-3D Pipeline */}
            {isVisible("ai-layer") && (
              <section id="ai-layer" style={{ order: sectionOrderOf("ai-layer") }} className="scroll-mt-20 space-y-4 print-break-avoid">
                <Card>
                  <CardHeader>
                    <CardTitle className="text-lg flex items-center gap-2">
                      <Cpu className="h-4 w-4 text-primary" />
                      <span>H. 9-Agent AI Layer, 4-Quadrant Policy &amp; PDF-to-3D Generator</span>
                    </CardTitle>
                  </CardHeader>
                  <CardContent className="space-y-4 text-xs">
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                      <div className="rounded-xl border border-primary/30 bg-primary/5 p-3 space-y-1">
                        <div className="font-semibold text-foreground">Fast + Correct (&lt;= 14,000ms)</div>
                        <div className="font-mono text-primary">Bloom = min(6, current + 1), Mastery +10%</div>
                        <p className="text-muted-foreground">Fluent mastery; advances cognitive complexity.</p>
                      </div>
                      <div className="rounded-xl border border-border bg-muted/20 p-3 space-y-1">
                        <div className="font-semibold text-foreground">Slow + Correct (&gt; 14,000ms)</div>
                        <div className="font-mono text-foreground">Bloom = hold, Mastery +5%</div>
                        <p className="text-muted-foreground">Accurate with high effort; stabilizes fluency first.</p>
                      </div>
                      <div className="rounded-xl border border-amber-500/30 bg-amber-500/5 p-3 space-y-1">
                        <div className="font-semibold text-foreground">Fast + Wrong (&lt;= 3,500ms)</div>
                        <div className="font-mono text-amber-400">Bloom = hold, Tag: rapid_guess_slip</div>
                        <p className="text-muted-foreground">Probable impulsive guess; reveals targeted hint.</p>
                      </div>
                      <div className="rounded-xl border border-destructive/30 bg-destructive/5 p-3 space-y-1">
                        <div className="font-semibold text-foreground">Slow + Wrong (&gt; 3,500ms)</div>
                        <div className="font-mono text-destructive">Bloom = max(1, current - 1), Re-teach = true</div>
                        <p className="text-muted-foreground">Conceptual gap; steps down and cites passage.</p>
                      </div>
                    </div>
                    <p className="text-muted-foreground leading-relaxed">
                      <strong className="text-foreground">PDF/Prompt-to-3D Escape Blueprint (`src/lib/game-builder-pipeline.ts`):</strong> Analyzes student-uploaded PDFs or prompts via Cloudflare Worker `/analyze-upload` and `/generate-game`, selecting a matching 3D environment template and generating 5 interactive stations (MCQ, Creative Question, Khata Vision, Concept Puzzle) playable immediately inside Three.js.
                    </p>
                  </CardContent>
                </Card>
              </section>
            )}

            {/* I. AIBC Challenge 3.1 & FDE (30/35/35) Matrix */}
            {isVisible("rubric-traceability") && (
              <section id="rubric-traceability" style={{ order: sectionOrderOf("rubric-traceability") }} className="scroll-mt-20 space-y-4 print-break-avoid">
                <Card className="border-primary/25">
                  <CardHeader>
                    <CardTitle className="text-lg flex items-center gap-2">
                      <Award className="h-4 w-4 text-primary" />
                      <span>I. AIBC 2026 Challenge 3.1 &amp; FDE (30 + 35 + 35) Evidence Matrix</span>
                    </CardTitle>
                    <CardDescription>
                      Direct mapping from Idea to Unicorn judging criteria to working code and live verification routes.
                    </CardDescription>
                  </CardHeader>
                  <CardContent className="overflow-x-auto text-xs">
                    <table className="w-full text-left border-collapse">
                      <thead>
                        <tr className="border-b border-border text-muted-foreground">
                          <th className="py-2 pr-3 font-medium">Criterion</th>
                          <th className="py-2 pr-3 font-medium">Requirement Focus</th>
                          <th className="py-2 pr-3 font-medium">Implemented Proof</th>
                          <th className="py-2 font-medium">Verify Route</th>
                        </tr>
                      </thead>
                      <tbody className="divide-y divide-border/70">
                        {AIBC_CHALLENGE_AND_FDE_ALIGNMENT.map((row) => (
                          <tr key={row.code}>
                            <td className="py-2 pr-3 font-semibold text-primary whitespace-nowrap">{row.code}</td>
                            <td className="py-2 pr-3 text-foreground font-medium">{row.pillar}</td>
                            <td className="py-2 pr-3 text-muted-foreground">{row.implementation}</td>
                            <td className="py-2 font-mono text-foreground">{row.verificationRoute}</td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </CardContent>
                </Card>
              </section>
            )}

            {/* J. Security, Minors Safety & Responsible AI */}
            {isVisible("security-rai") && (
              <section id="security-rai" style={{ order: sectionOrderOf("security-rai") }} className="scroll-mt-20 space-y-4 print-break-avoid">
                <Card>
                  <CardHeader>
                    <CardTitle className="text-lg flex items-center gap-2">
                      <Shield className="h-4 w-4 text-primary" />
                      <span>{cmsConfig.sectionEdits["security-rai"]?.title || "J. Security, Minors Safety & Responsible AI Governance"}</span>
                    </CardTitle>
                  </CardHeader>
                  <CardContent className="grid grid-cols-1 md:grid-cols-2 gap-3 text-xs text-muted-foreground">
                    {renderSectionEditCallout("security-rai")}
                    <div className="rounded-xl border border-border bg-muted/20 p-3 space-y-1">
                      <div className="font-semibold text-foreground">Key Isolation &amp; Edge Rate Limits</div>
                      <p>No LLM secret key exists in the static frontend bundle. All calls transit `learnescape-gemini-proxy` with 25 req/min IP throttling, payload caps, and CORS allowlisting.</p>
                    </div>
                    <div className="rounded-xl border border-border bg-muted/20 p-3 space-y-1">
                      <div className="font-semibold text-foreground">Minors Privacy &amp; Memory Control</div>
                      <p>Under-13 consent notice at signup, pseudonym-only leaderboards (`@username`), zero free-text stranger chat, PII redaction, and full Export/Delete learner memory.</p>
                    </div>
                  </CardContent>
                </Card>
              </section>
            )}

            {/* K. Scalability, KPIs, Roadmap & Version Changelog */}
            {isVisible("scalability-roadmap") && (
              <section id="scalability-roadmap" style={{ order: sectionOrderOf("scalability-roadmap") }} className="scroll-mt-20 space-y-4 print-break-avoid">
                <Card>
                  <CardHeader>
                    <CardTitle className="text-lg flex items-center gap-2">
                      <Rocket className="h-4 w-4 text-primary" />
                      <span>{cmsConfig.sectionEdits["scalability-roadmap"]?.title || "K. Scalability, KPIs, Roadmap & Version Changelog"}</span>
                    </CardTitle>
                  </CardHeader>
                  <CardContent className="space-y-4 text-xs">
                    {renderSectionEditCallout("scalability-roadmap")}
                    <div className="grid grid-cols-1 md:grid-cols-3 gap-3">
                      <div className="rounded-xl border border-border bg-muted/20 p-3 space-y-1">
                        <div className="font-semibold text-primary">Short Term (Q1 2027)</div>
                        <p className="text-muted-foreground">Complete Class 6-12 NCTB Mathematics &amp; Chemistry indexpacks + 500-student Dhaka school pilot cohort measurements.</p>
                      </div>
                      <div className="rounded-xl border border-border bg-muted/20 p-3 space-y-1">
                        <div className="font-semibold text-primary">Mid Term (Q3 2027)</div>
                        <p className="text-muted-foreground">District institutional coaching portal dashboards, offline-first PWA cache for rural schools, and Android tablet optimization.</p>
                      </div>
                      <div className="rounded-xl border border-border bg-muted/20 p-3 space-y-1">
                        <div className="font-semibold text-primary">Long Term (2028+)</div>
                        <p className="text-muted-foreground">Global South Asian/MENA curriculum expansion &amp; Publisher MCP SDK ecosystem targeting $100M ARR scale capacity.</p>
                      </div>
                    </div>

                    <div className="rounded-xl border border-border bg-muted/20 p-4 space-y-2">
                      <div className="font-semibold text-foreground">Analytics &amp; Educational Outcome KPIs Tracked</div>
                      <div className="grid grid-cols-1 sm:grid-cols-4 gap-3 text-muted-foreground">
                        <div><strong className="text-foreground">Normalized Gain (g):</strong> Pre Form A vs Post Form B `(post - pre)/(100 - pre)`.</div>
                        <div><strong className="text-foreground">Fluency &amp; Latency:</strong> Contextual response-time tracking (`slip` vs `gap` discrimination).</div>
                        <div><strong className="text-foreground">Retention &amp; Spacing:</strong> Priority review queue (`getDueReviewTopics`) &amp; misconception decay.</div>
                        <div><strong className="text-foreground">Cohort Readiness:</strong> Join-code &amp; CSV exports ready; external school pilot count currently 0 (pending).</div>
                      </div>
                    </div>

                    <div className="rounded-xl border border-border bg-card p-3 space-y-1.5">
                      <div className="font-semibold text-foreground flex items-center gap-1.5">
                        <FileText className="h-3.5 w-3.5 text-primary" />
                        <span>Verified Version Changelog &amp; CMS Revision History</span>
                      </div>
                      <ul className="space-y-1 text-muted-foreground">
                        <li><strong className="text-foreground">v3.2 (Dec 25, 2026):</strong> Security &amp; pedagogy hardening: salted credential digests, account deletion workflow, contextual reading-time latency bounds, spaced-repetition due queue, full runtime unit/AI/accessibility test suite, and complete /docs/aibc/* audit dossier.</li>
                        <li><strong className="text-foreground">v3.1 (Dec 25, 2026):</strong> Added full YC Pitch Deck, $100M ARR capacity scenario, Team Nexment Global roster, inline SVG architecture diagrams, search/PDF/Markdown export, Admin Docs schedule CMS, and `llms.txt` / `sitemap.xml` discovery.</li>
                        <li><strong className="text-foreground">v3.0 (Dec 25, 2026):</strong> Dynamic PDF/Image/Prompt-to-5-Station 3D Escape Game builder, Sathi Gemini Native Bangla TTS across all views, Class 1-12 platform framing.</li>
                      </ul>
                      <div className="pt-2 border-t border-border/60 text-[11px] text-muted-foreground">
                        Active CMS Revision: v{cmsConfig.versionHistory?.[0]?.version ?? 1} ({cmsConfig.versionHistory?.[0]?.timestampIso}) - {cmsConfig.versionHistory?.[0]?.summary}
                      </div>
                    </div>
                  </CardContent>
                </Card>
              </section>
            )}
          </main>
        </div>
      </div>
    </PublicLayout>
  );
}
