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
import { AppShell } from "@/components/layout/AppShell";
import { PageHeader } from "@/components/shared/PageHeader";
import { Tabs, TabsList, TabsTrigger, TabsContent } from "@/components/ui/tabs";
import { Badge } from "@/components/ui/badge";
import { Card, CardContent } from "@/components/ui/card";
import { BookOpen, Camera, Mic, MessageSquare, Briefcase, Database } from "lucide-react";

type TutorTab = "bloom" | "visual" | "voice" | "socratic" | "career";

export function TutorView() {
  const { language, t } = useLanguage();
  const [activeTab, setActiveTab] = useState<TutorTab>("bloom");
  const [telemetry, setTelemetry] = useState<TutorProgressSnapshot>(loadTutorTelemetry());

  useEffect(() => {
    setTelemetry(loadTutorTelemetry());
  }, [activeTab]);

  const delta =
    telemetry.preScorePct !== null && telemetry.postScorePct !== null
      ? telemetry.postScorePct - telemetry.preScorePct
      : null;

  return (
    <AppShell
      allowedRoles={["student"]}
      breadcrumbs={[
        { label: t("sidebar.dashboard"), href: "/app" },
        { label: t("sidebar.tutor") },
      ]}
    >
      <div className="mx-auto max-w-7xl px-4 py-6 sm:px-6 lg:px-8 space-y-6">
        <PageHeader
          badge={language === "bn" ? "অ্যাডাপ্টিভ এআই শিক্ষক" : "Adaptive AI Tutor"}
          title={
            language === "bn"
              ? "এআই শিক্ষক ও খাতা বিশ্লেষক"
              : "AI Teacher Adaptive Studio"
          }
          description={
            language === "bn"
              ? "ব্লুম ট্যাক্সোনমি, হাতে লেখা গণিত যাচাই, দ্বিভাষিক ভয়েস এবং সক্র্যাটিক প্রশ্নোত্তর।"
              : "Adaptive Bloom RAG tutoring, handwritten math verification, bilingual voice support, Socratic practice, and career paths."
          }
          actions={
            <div className="flex flex-wrap items-center gap-2">
              <Badge variant="outline" className="font-mono">
                {language === "bn" ? "স্কোর পরিবর্তন" : "Score Gain"}:{" "}
                {delta !== null ? `${delta >= 0 ? "+" : ""}${delta}%` : "N/A"}
              </Badge>
              <Badge variant="outline" className="font-mono">
                {language === "bn" ? "ব্লুম স্তর" : "Bloom"}: {telemetry.currentBloomLevel}/6
              </Badge>
            </div>
          }
        />

        <Tabs value={activeTab} onValueChange={(v) => setActiveTab(v as TutorTab)}>
          <TabsList className="w-full justify-start overflow-x-auto">
            <TabsTrigger value="bloom" className="gap-1.5">
              <BookOpen className="h-3.5 w-3.5" />
              <span>{language === "bn" ? "ব্লুম টিউটর" : "Bloom RAG"}</span>
            </TabsTrigger>
            <TabsTrigger value="visual" className="gap-1.5">
              <Camera className="h-3.5 w-3.5" />
              <span>{language === "bn" ? "খাতা গণিত যাচাই" : "Visual Math"}</span>
            </TabsTrigger>
            <TabsTrigger value="voice" className="gap-1.5">
              <Mic className="h-3.5 w-3.5" />
              <span>{language === "bn" ? "ভয়েস টিউটর" : "Voice Tutor"}</span>
            </TabsTrigger>
            <TabsTrigger value="socratic" className="gap-1.5">
              <MessageSquare className="h-3.5 w-3.5" />
              <span>{language === "bn" ? "সক্র্যাটিক মোড" : "Socratic"}</span>
            </TabsTrigger>
            <TabsTrigger value="career" className="gap-1.5">
              <Briefcase className="h-3.5 w-3.5" />
              <span>{language === "bn" ? "ক্যারিয়ার পাথ" : "Career Paths"}</span>
            </TabsTrigger>
          </TabsList>

          <TabsContent value="bloom">
            <BloomAdaptiveTutor onTelemetryChange={setTelemetry} />
          </TabsContent>
          <TabsContent value="visual">
            <VisualMathAnalyzer />
          </TabsContent>
          <TabsContent value="voice">
            <BilingualVoiceTutor />
          </TabsContent>
          <TabsContent value="socratic">
            <SocraticTutor />
          </TabsContent>
          <TabsContent value="career">
            <CareerPathGenerator />
          </TabsContent>
        </Tabs>

        <Card className="bg-muted/20">
          <CardContent className="p-5 space-y-3">
            <div className="flex items-center justify-between gap-2">
              <div className="text-xs font-semibold flex items-center gap-1.5 text-foreground">
                <Database className="h-3.5 w-3.5 text-primary" />
                <span>
                  {language === "bn"
                    ? "সংযুক্ত শিক্ষামূলক তথ্যসূত্র"
                    : "Curriculum & Reference Sources"}
                </span>
              </div>
              <Link href="/docs?section=data" className="text-xs font-medium text-primary hover:underline">
                {language === "bn" ? "বিস্তারিত দেখুন" : "View documentation"}
              </Link>
            </div>
            <div className="grid grid-cols-1 gap-2.5 sm:grid-cols-2 lg:grid-cols-5">
              {DATA_SOURCE_REGISTRY.map((src) => (
                <div key={src.id} className="rounded-lg border border-border bg-card p-3 text-xs space-y-1">
                  <div className="font-semibold text-foreground">{src.name}</div>
                  <div className="text-[11px] text-muted-foreground leading-snug">{src.role}</div>
                </div>
              ))}
            </div>
          </CardContent>
        </Card>
      </div>
    </AppShell>
  );
}
