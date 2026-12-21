"use client";

import React, { useState, useEffect, Suspense } from "react";
import Link from "next/link";
import { useSearchParams } from "next/navigation";
import { useLanguage } from "@/lib/language-context";
import { DATA_SOURCE_REGISTRY } from "@/lib/rag-knowledge-base";
import { PublicLayout } from "@/components/layout/PublicLayout";
import { PageHeader } from "@/components/shared/PageHeader";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import {
  BookOpen,
  Cpu,
  Database,
  ShieldCheck,
  CheckCircle2,
  Server,
  Download,
  ExternalLink,
} from "lucide-react";

type DocsSection = "overview" | "architecture" | "data" | "security" | "audit";

function DocsHubInner() {
  const { language } = useLanguage();
  const searchParams = useSearchParams();
  const initialSection = (searchParams.get("section") as DocsSection) || "overview";
  const [section, setSection] = useState<DocsSection>(
    ["overview", "architecture", "data", "security", "audit"].includes(initialSection)
      ? initialSection
      : "overview"
  );

  useEffect(() => {
    const s = searchParams.get("section") as DocsSection | null;
    if (s && ["overview", "architecture", "data", "security", "audit"].includes(s)) {
      setSection(s);
    }
  }, [searchParams]);

  const navItems: { id: DocsSection; labelEn: string; labelBn: string; icon: React.ComponentType<{ className?: string }> }[] = [
    { id: "overview", labelEn: "Platform Overview", labelBn: "প্ল্যাটফর্ম পরিচিতি", icon: BookOpen },
    { id: "architecture", labelEn: "System Architecture", labelBn: "সিস্টেম স্থাপত্য", icon: Cpu },
    { id: "data", labelEn: "Data Pipeline", labelBn: "ডাটা পাইপলাইন", icon: Database },
    { id: "security", labelEn: "Security & Privacy", labelBn: "নিরাপত্তা ও গোপনীয়তা", icon: ShieldCheck },
    { id: "audit", labelEn: "Capability Audit", labelBn: "সক্ষমতা যাচাই", icon: CheckCircle2 },
  ];

  const mcpServers = [
    {
      name: "learnescape-vision-evaluator-mcp",
      tools: ["grade_khata_proof", "extract_bengali_handwriting", "verify_derivation_sequence"],
      purpose: "Handwritten notebook step verification and OCR structuring.",
    },
    {
      name: "learnescape-nctb-curriculum-mcp",
      tools: ["get_class_syllabus", "query_chapter_standards", "search_curriculum_vectors"],
      purpose: "NCTB Classes 1-12 syllabus metadata and Bloom taxonomy mapping.",
    },
    {
      name: "learnescape-chamber-engine-mcp",
      tools: ["generate_escape_room", "verify_chamber_lock", "generate_pedagogical_hint"],
      purpose: "Four-chamber progression rules and Socratic hint generation.",
    },
    {
      name: "learnescape-scholar-telemetry-mcp",
      tools: ["get_scholar_profile", "update_mastery_meter", "award_escape_xp"],
      purpose: "XP tracking, rank tiers, and mastery breakdowns.",
    },
    {
      name: "learnescape-classroom-sync-mcp",
      tools: ["create_batch_session", "assign_escape_homework", "export_institutional_report"],
      purpose: "Teacher batch sync, mission assignments, and CSV report generation.",
    },
  ];

  const capabilityChecks = [
    {
      title: "Bloom Adaptive RAG Tutor",
      route: "/app/tutor",
      summary: "Adjusts question complexity across Bloom levels 1-6 from measured response latency.",
    },
    {
      title: "Pre/Post Score Improvement Tracker",
      route: "/app/tutor",
      summary: "Records baseline pre-test and post-tutor scores inside local telemetry.",
    },
    {
      title: "Handwritten Khata Math Grader",
      route: "/app/tutor",
      summary: "Inspects uploaded workbook images and step-by-step algebraic proofs.",
    },
    {
      title: "Bilingual Voice Tutor",
      route: "/app/tutor",
      summary: "Explains scientific concepts with English and Bangla speech synthesis controls.",
    },
    {
      title: "Socratic & Career Generators",
      route: "/app/tutor",
      summary: "Guides conceptual explanations via Socratic questions and maps skills to daily paths.",
    },
    {
      title: "3D Rigged Character Engine",
      route: "/app/armory",
      summary: "Three rigged Mixamo GLB characters sharing locomotion clips with HDRI PBR lighting.",
    },
  ];

  const handleExportAuditJson = () => {
    const payload = {
      project: "Learnescape",
      author: "Sandipta Karmakar Barno",
      verifiedAssets: {
        characters: 3,
        chambersPerMission: 4,
        aiTutorModules: 5,
        mcpServers: mcpServers.length,
        dataSources: DATA_SOURCE_REGISTRY.length,
      },
      capabilities: capabilityChecks,
      exportedAt: new Date().toISOString(),
    };
    const blob = new Blob([JSON.stringify(payload, null, 2)], { type: "application/json" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = "learnescape-technical-report.json";
    a.click();
    URL.revokeObjectURL(url);
  };

  return (
    <div className="mx-auto max-w-7xl px-4 py-10 sm:px-6 lg:px-8 space-y-8">
      <PageHeader
        badge={language === "bn" ? "টেকনিক্যাল ডকুমেন্টেশন" : "Documentation"}
        title={language === "bn" ? "Learnescape ডকুমেন্টেশন হাব" : "Learnescape Documentation"}
        description={
          language === "bn"
            ? "আর্কিটেকচার, ডাটা পাইপলাইন, নিরাপত্তা নীতি এবং সক্ষমতা যাচাই এক পাতায়।"
            : "Technical architecture, curriculum data grounding, privacy controls, and verified capabilities."
        }
        actions={
          <Button variant="outline" size="sm" onClick={handleExportAuditJson} className="gap-1.5">
            <Download className="h-3.5 w-3.5 text-primary" />
            <span>{language === "bn" ? "রিপোর্ট ডাউনলোড" : "Export JSON"}</span>
          </Button>
        }
      />

      <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
        {/* Sidebar Nav */}
        <aside className="lg:col-span-3 space-y-1.5">
          {navItems.map((item) => {
            const Icon = item.icon;
            const active = section === item.id;
            return (
              <button
                key={item.id}
                type="button"
                onClick={() => setSection(item.id)}
                className={`flex w-full items-center gap-2.5 rounded-xl border px-3.5 py-2.5 text-left text-xs font-medium transition-colors ${
                  active
                    ? "border-primary bg-primary/10 text-primary"
                    : "border-border bg-card text-muted-foreground hover:text-foreground hover:bg-muted/50"
                }`}
              >
                <Icon className="h-4 w-4 shrink-0" />
                <span>{language === "bn" ? item.labelBn : item.labelEn}</span>
              </button>
            );
          })}
        </aside>

        {/* Active Section */}
        <div className="lg:col-span-9 space-y-6">
          {section === "overview" && (
            <Card>
              <CardHeader>
                <CardTitle>
                  {language === "bn" ? "প্রোডাক্ট ও টেকনিক্যাল সংক্ষেপ" : "Product & Technical Overview"}
                </CardTitle>
              </CardHeader>
              <CardContent className="space-y-4 text-sm text-muted-foreground leading-relaxed">
                <p>
                  Learnescape pairs a Three.js 3D exploration arena with a four-chamber curriculum progression loop (Concept Recall, Formula Puzzle, Crisis Simulation, and Handwritten Khata Verification) plus an adaptive AI Teacher Studio.
                </p>
                <div className="grid grid-cols-1 gap-3 sm:grid-cols-3 pt-2">
                  <div className="rounded-xl border border-border bg-muted/30 p-4">
                    <div className="text-xs font-semibold text-foreground">Frontend Stack</div>
                    <div className="text-xs text-muted-foreground mt-1">
                      Next.js 15 App Router, React 19, TypeScript, Tailwind CSS, Framer Motion, Three.js
                    </div>
                  </div>
                  <div className="rounded-xl border border-border bg-muted/30 p-4">
                    <div className="text-xs font-semibold text-foreground">3D Asset Pipeline</div>
                    <div className="text-xs text-muted-foreground mt-1">
                      3 Mixamo GLB characters (Soldier, Xbot, Michelle) sharing animation clips on an HDRI stage
                    </div>
                  </div>
                  <div className="rounded-xl border border-border bg-muted/30 p-4">
                    <div className="text-xs font-semibold text-foreground">Auth &amp; Role Separation</div>
                    <div className="text-xs text-muted-foreground mt-1">
                      Isolated workspaces for Students (/app), Teachers (/teacher), and Admin (/admin)
                    </div>
                  </div>
                </div>
              </CardContent>
            </Card>
          )}

          {section === "architecture" && (
            <div className="space-y-4">
              <Card>
                <CardHeader>
                  <CardTitle className="flex items-center gap-2 text-base">
                    <Server className="h-4 w-4 text-primary" />
                    <span>Model Context Protocol (MCP) Packages ({mcpServers.length})</span>
                  </CardTitle>
                </CardHeader>
                <CardContent className="grid grid-cols-1 gap-3 md:grid-cols-2">
                  {mcpServers.map((srv) => (
                    <div key={srv.name} className="rounded-xl border border-border bg-muted/30 p-4 space-y-2">
                      <div className="font-mono text-xs font-semibold text-primary break-all">
                        {srv.name}
                      </div>
                      <p className="text-xs text-muted-foreground">{srv.purpose}</p>
                      <div className="flex flex-wrap gap-1 pt-1">
                        {srv.tools.map((tool) => (
                          <Badge key={tool} variant="outline" className="font-mono text-[10px]">
                            {tool}
                          </Badge>
                        ))}
                      </div>
                    </div>
                  ))}
                </CardContent>
              </Card>
            </div>
          )}

          {section === "data" && (
            <Card>
              <CardHeader>
                <CardTitle>Pedagogical Data Sources ({DATA_SOURCE_REGISTRY.length})</CardTitle>
              </CardHeader>
              <CardContent className="grid grid-cols-1 gap-3 sm:grid-cols-2">
                {DATA_SOURCE_REGISTRY.map((src) => (
                  <div key={src.id} className="rounded-xl border border-border bg-muted/30 p-4 space-y-1.5">
                    <div className="flex items-center justify-between gap-2">
                      <div className="font-semibold text-sm text-foreground">{src.name}</div>
                      <Badge variant="outline" className="text-[10px]">{src.license}</Badge>
                    </div>
                    <p className="text-xs text-muted-foreground">{src.role}</p>
                  </div>
                ))}
              </CardContent>
            </Card>
          )}

          {section === "security" && (
            <Card>
              <CardHeader>
                <CardTitle>Security, Privacy &amp; Guardrails</CardTitle>
              </CardHeader>
              <CardContent className="space-y-4 text-sm text-muted-foreground">
                <ul className="space-y-2.5">
                  <li className="flex items-start gap-2">
                    <CheckCircle2 className="h-4 w-4 text-primary shrink-0 mt-0.5" />
                    <span>
                      Student profiles use pseudonymous `@username` handles and omit personal addresses, phone numbers, and biometrics.
                    </span>
                  </li>
                  <li className="flex items-start gap-2">
                    <CheckCircle2 className="h-4 w-4 text-primary shrink-0 mt-0.5" />
                    <span>
                      Student, Teacher, and Admin portals enforce explicit role guards (`RouteGuard`) so users cannot open another role&apos;s workspace.
                    </span>
                  </li>
                  <li className="flex items-start gap-2">
                    <CheckCircle2 className="h-4 w-4 text-primary shrink-0 mt-0.5" />
                    <span>
                      Full privacy policy and terms of service are published cleanly at{" "}
                      <Link href="/privacy" className="text-primary underline">/privacy</Link> and{" "}
                      <Link href="/terms" className="text-primary underline">/terms</Link>.
                    </span>
                  </li>
                </ul>
              </CardContent>
            </Card>
          )}

          {section === "audit" && (
            <Card>
              <CardHeader>
                <CardTitle>Verified Platform Capabilities</CardTitle>
              </CardHeader>
              <CardContent className="grid grid-cols-1 gap-3 sm:grid-cols-2">
                {capabilityChecks.map((item) => (
                  <div key={item.title} className="rounded-xl border border-border bg-muted/30 p-4 space-y-2">
                    <div className="flex items-center justify-between gap-2">
                      <div className="font-semibold text-sm text-foreground">{item.title}</div>
                      <Badge variant="success">Verified</Badge>
                    </div>
                    <p className="text-xs text-muted-foreground">{item.summary}</p>
                    <Link
                      href={item.route}
                      className="inline-flex items-center gap-1 text-xs font-medium text-primary hover:underline"
                    >
                      <span>Open route ({item.route})</span>
                      <ExternalLink className="h-3 w-3" />
                    </Link>
                  </div>
                ))}
              </CardContent>
            </Card>
          )}
        </div>
      </div>
    </div>
  );
}

export function DocsHubView() {
  return (
    <PublicLayout>
      <Suspense fallback={<div className="p-12 text-center text-sm text-muted-foreground">Loading documentation...</div>}>
        <DocsHubInner />
      </Suspense>
    </PublicLayout>
  );
}
