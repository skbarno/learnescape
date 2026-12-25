"use client";

import React, { useState, useEffect } from "react";
import { useLanguage } from "@/lib/language-context";
import { useAuth } from "@/lib/auth-context";
import { loadTutorTelemetry, TutorProgressSnapshot } from "@/lib/ai-teacher-engine";
import { LearnerMemory, loadLearnerMemory } from "@/lib/learner-memory";
import { BloomAdaptiveTutor } from "@/components/tutor/BloomAdaptiveTutor";
import { AdaptiveDiagnosticPanel } from "@/components/tutor/AdaptiveDiagnosticPanel";
import { VisualMathAnalyzer } from "@/components/tutor/VisualMathAnalyzer";
import { BilingualVoiceTutor } from "@/components/tutor/BilingualVoiceTutor";
import { SocraticTutor } from "@/components/tutor/SocraticTutor";
import { CareerPathGenerator } from "@/components/tutor/CareerPathGenerator";
import { ImpactAndEvaluationPanel } from "@/components/tutor/ImpactAndEvaluationPanel";
import { LearnerMemoryPanel } from "@/components/tutor/LearnerMemoryPanel";
import { AppShell } from "@/components/layout/AppShell";
import { PageHeader } from "@/components/shared/PageHeader";
import { Tabs, TabsList, TabsTrigger, TabsContent } from "@/components/ui/tabs";
import { Badge } from "@/components/ui/badge";
import {
  UserCheck,
  BookOpen,
  Camera,
  Mic,
  MessageSquare,
  Briefcase,
  TrendingUp,
  Database,
} from "lucide-react";

type TutorTab =
  | "diagnostic"
  | "bloom"
  | "impact"
  | "socratic"
  | "visual"
  | "voice"
  | "career"
  | "memory";

export function TutorView() {
  const { language, t } = useLanguage();
  const { user } = useAuth();
  const [activeTab, setActiveTab] = useState<TutorTab>("bloom");
  const [telemetry, setTelemetry] = useState<TutorProgressSnapshot>(loadTutorTelemetry());
  const [memory, setMemory] = useState<LearnerMemory>(() =>
    loadLearnerMemory(user?.id === "tanvir-09-uuid", {
      learnerId: user?.id || "learner",
      handle: user?.username || "learner",
      grade: user?.academicLevel || "Class 9 (SSC)",
      language,
    })
  );

  useEffect(() => {
    setTelemetry(loadTutorTelemetry());
  }, [activeTab]);

  useEffect(() => {
    if (user) {
      setMemory(
        loadLearnerMemory(user.id === "tanvir-09-uuid", {
          learnerId: user.id,
          handle: user.username,
          grade: user.academicLevel,
          language,
        })
      );
    }
  }, [user, language]);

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
          badge={language === "bn" ? "সহজ গাইড ও অনুশীলন" : "Personal Study Guide"}
          title={language === "bn" ? "অধ্যায়ভিত্তিক অনুশীলন ও সহায়তা" : "Study Guide & Practice"}
          description={
            language === "bn"
              ? "তোমার গতি ও উত্তর অনুযায়ী ধাপে ধাপে প্রশ্ন, বইয়ের প্রমাণসহ ব্যাখ্যা এবং খাতা যাচাই।"
              : "Questions matched to your pace, book-grounded explanations, and handwritten notebook feedback."
          }
          actions={
            <div className="flex flex-wrap items-center gap-2">
              <Badge variant="outline" className="font-mono">
                {language === "bn" ? "স্কোর পরিবর্তন" : "Score Improvement"}:{" "}
                {delta !== null
                  ? `${delta >= 0 ? "+" : ""}${delta}%`
                  : language === "bn"
                  ? "শুরু ও শেষ যাচাই বাকি"
                  : "Complete warm-up & final"}
              </Badge>
              <Badge variant="outline">
                {language === "bn"
                  ? `দক্ষতা স্তর ${telemetry.currentBloomLevel}/৬`
                  : `Level ${telemetry.currentBloomLevel}/6`}
              </Badge>
            </div>
          }
        />

        <Tabs value={activeTab} onValueChange={(v) => setActiveTab(v as TutorTab)}>
          <TabsList className="w-full justify-start overflow-x-auto">
            <TabsTrigger value="diagnostic" className="gap-1.5">
              <UserCheck className="h-3.5 w-3.5" />
              <span>{language === "bn" ? "নিজের যাচাই" : "Quick Check"}</span>
            </TabsTrigger>
            <TabsTrigger value="bloom" className="gap-1.5">
              <BookOpen className="h-3.5 w-3.5" />
              <span>{language === "bn" ? "বই থেকে পড়া" : "Book Practice"}</span>
            </TabsTrigger>
            <TabsTrigger value="impact" className="gap-1.5">
              <TrendingUp className="h-3.5 w-3.5" />
              <span>{language === "bn" ? "আমার উন্নতি" : "My Improvement"}</span>
            </TabsTrigger>
            <TabsTrigger value="socratic" className="gap-1.5">
              <MessageSquare className="h-3.5 w-3.5" />
              <span>{language === "bn" ? "প্রশ্নোত্তর গাইড" : "Step-by-Step Guide"}</span>
            </TabsTrigger>
            <TabsTrigger value="visual" className="gap-1.5">
              <Camera className="h-3.5 w-3.5" />
              <span>{language === "bn" ? "খাতা যাচাই" : "Notebook Check"}</span>
            </TabsTrigger>
            <TabsTrigger value="voice" className="gap-1.5">
              <Mic className="h-3.5 w-3.5" />
              <span>{language === "bn" ? "ভয়েস সহায়তা" : "Voice Helper"}</span>
            </TabsTrigger>
            <TabsTrigger value="career" className="gap-1.5">
              <Briefcase className="h-3.5 w-3.5" />
              <span>{language === "bn" ? "ভবিষ্যৎ পথ" : "Career Path"}</span>
            </TabsTrigger>
            <TabsTrigger value="memory" className="gap-1.5">
              <Database className="h-3.5 w-3.5" />
              <span>{language === "bn" ? "আমার তথ্য" : "My Data"}</span>
            </TabsTrigger>
          </TabsList>

          <TabsContent value="diagnostic">
            <AdaptiveDiagnosticPanel memory={memory} onMemoryChange={setMemory} />
          </TabsContent>
          <TabsContent value="bloom">
            <BloomAdaptiveTutor
              memory={memory}
              onMemoryChange={setMemory}
              onTelemetryChange={setTelemetry}
            />
          </TabsContent>
          <TabsContent value="impact">
            <ImpactAndEvaluationPanel memory={memory} onMemoryChange={setMemory} />
          </TabsContent>
          <TabsContent value="socratic">
            <SocraticTutor />
          </TabsContent>
          <TabsContent value="visual">
            <VisualMathAnalyzer />
          </TabsContent>
          <TabsContent value="voice">
            <BilingualVoiceTutor />
          </TabsContent>
          <TabsContent value="career">
            <CareerPathGenerator />
          </TabsContent>
          <TabsContent value="memory">
            <LearnerMemoryPanel memory={memory} onMemoryReset={setMemory} />
          </TabsContent>
        </Tabs>
      </div>
    </AppShell>
  );
}
