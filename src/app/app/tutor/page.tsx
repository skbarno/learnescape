"use client";

import React, { useState, useEffect } from "react";
import Link from "next/link";
import { useLanguage } from "@/lib/language-context";
import { DATA_SOURCE_REGISTRY } from "@/lib/rag-knowledge-base";
import { loadTutorTelemetry, TutorProgressSnapshot } from "@/lib/ai-teacher-engine";
import { BloomAdaptiveTutor } from "@/components/tutor/BloomAdaptiveTutor";
import { VisualMathAnalyzer } from "@/components/tutor/VisualMathAnalyzer";
import { BilingualVoiceTutor } from "@/components/tutor/BilingualVoiceTutor";
import { SocraticTutor } from "@/components/tutor/SocraticTutor";
import { CareerPathGenerator } from "@/components/tutor/CareerPathGenerator";
import { Navbar } from "@/components/layout/Navbar";
import { Footer } from "@/components/layout/Footer";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Card, CardContent } from "@/components/ui/card";
import {
  ArrowLeft,
  BookOpen,
  Camera,
  Mic,
  MessageSquare,
  Briefcase,
  Database,
} from "lucide-react";

type TutorTab = "bloom" | "visual" | "voice" | "socratic" | "career";

export default function AiTeacherStudioPage() {
  const { language } = useLanguage();
  const [activeTab, setActiveTab] = useState<TutorTab>("bloom");
  const [telemetry, setTelemetry] = useState<TutorProgressSnapshot>(loadTutorTelemetry());

  useEffect(() => {
    setTelemetry(loadTutorTelemetry());
  }, [activeTab]);

  const tabs: { id: TutorTab; label: string; icon: React.ComponentType<{ className?: string }> }[] = [
    { id: "bloom", label: "Bloom RAG Tutor", icon: BookOpen },
    { id: "visual", label: "Visual Math Grader", icon: Camera },
    { id: "voice", label: "ESL Voice Agent", icon: Mic },
    { id: "socratic", label: "Socratic Mode", icon: MessageSquare },
    { id: "career", label: "Career Paths", icon: Briefcase },
  ];

  const delta =
    telemetry.preScorePct !== null && telemetry.postScorePct !== null
      ? telemetry.postScorePct - telemetry.preScorePct
      : null;

  return (
    <div className="min-h-screen flex flex-col bg-background text-foreground">
      <Navbar />

      <main className="flex-1 max-w-7xl w-full mx-auto px-4 sm:px-6 lg:px-8 py-8 space-y-6">
        {/* Header */}
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
          <div className="flex items-center gap-3">
            <Button variant="outline" size="icon" asChild>
              <Link href="/app">
                <ArrowLeft className="w-4 h-4" />
              </Link>
            </Button>
            <div>
              <div className="flex items-center gap-2">
                <Badge variant="success">LearnSphere AI: AI Teacher</Badge>
                <Badge variant="secondary">Bloom + Latency + RAG</Badge>
              </div>
              <h1 className="text-2xl sm:text-3xl font-bold tracking-tight text-foreground mt-1">
                {language === "bn" ? "অ্যাডাপ্টিভ এআই শিক্ষক স্টুডিও" : "AI Teacher Adaptive Studio"}
              </h1>
            </div>
          </div>

          <div className="flex flex-wrap items-center gap-2 text-xs">
            <Badge variant="outline" className="font-mono">
              Measured Score Gain: {delta !== null ? `${delta >= 0 ? "+" : ""}${delta}%` : "Run Pre & Post Test"}
            </Badge>
            <Badge variant="outline" className="font-mono">
              Bloom Level: {telemetry.currentBloomLevel}/6
            </Badge>
          </div>
        </div>

        {/* Navigation Tabs */}
        <div className="flex flex-wrap gap-2 border-b border-border pb-4">
          {tabs.map((tab) => {
            const Icon = tab.icon;
            const active = activeTab === tab.id;
            return (
              <Button
                key={tab.id}
                variant={active ? "default" : "outline"}
                size="sm"
                onClick={() => setActiveTab(tab.id)}
                className="gap-1.5"
              >
                <Icon className="w-3.5 h-3.5" />
                <span>{tab.label}</span>
              </Button>
            );
          })}
        </div>

        {/* Active Interactive Tutor Module */}
        <div>
          {activeTab === "bloom" && (
            <BloomAdaptiveTutor onTelemetryChange={setTelemetry} />
          )}
          {activeTab === "visual" && <VisualMathAnalyzer />}
          {activeTab === "voice" && <BilingualVoiceTutor />}
          {activeTab === "socratic" && <SocraticTutor />}
          {activeTab === "career" && <CareerPathGenerator />}
        </div>

        {/* Integrated Open Data Sources Bar */}
        <Card className="bg-secondary/20">
          <CardContent className="p-5 space-y-3">
            <div className="flex items-center justify-between">
              <div className="text-xs font-semibold flex items-center gap-1.5 text-foreground">
                <Database className="w-3.5 h-3.5 text-emerald-500" />
                <span>Integrated Pedagogical Data Sources (5 Verified Frameworks &amp; APIs)</span>
              </div>
              <Link href="/data" className="text-xs font-medium text-muted-foreground hover:text-foreground underline">
                View Full Data Pipeline
              </Link>
            </div>
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-2.5">
              {DATA_SOURCE_REGISTRY.map((src) => (
                <div
                  key={src.id}
                  className="p-2.5 rounded-lg border border-border bg-card text-[11px] space-y-1"
                >
                  <div className="font-semibold text-foreground">{src.name}</div>
                  <div className="text-muted-foreground leading-snug">{src.role}</div>
                </div>
              ))}
            </div>
          </CardContent>
        </Card>
      </main>

      <Footer />
    </div>
  );
}
