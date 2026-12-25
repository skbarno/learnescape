"use client";

import React, { useState, useEffect } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useLanguage } from "@/lib/language-context";
import { useAuth, GUEST_MERGED_NOTICE_KEY } from "@/lib/auth-context";
import { getCharacterById } from "@/lib/characters";
import { NCTB_CLASSES, getSubjectsForClass } from "@/lib/curriculum-data";
import { TOPIC_GRAPH } from "@/lib/rag-pipeline";
import { loadLearnerMemory } from "@/lib/learner-memory";
import { checkAndRecordReturningSession, recordPilotEvent } from "@/lib/pilot-evidence";
import { AppShell } from "@/components/layout/AppShell";
import { PageHeader } from "@/components/shared/PageHeader";
import { StatCard } from "@/components/shared/StatCard";
import { EmptyState } from "@/components/shared/EmptyState";
import {
  analyzeUploadAndSave,
  buildAndSaveCustomEscapeGameAsync,
  proposeGamePlanFromPrompt,
} from "@/lib/game-builder-pipeline";
import { useToast } from "@/components/shared/ToastProvider";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Select } from "@/components/ui/select";
import { Progress } from "@/components/ui/progress";
import {
  Sparkles,
  CheckSquare,
  Square,
  Target,
  TrendingUp,
  Gamepad2,
  Upload,
  ArrowRight,
  BookOpen,
  Settings2,
} from "lucide-react";

function parseClassNumber(academicLevel?: string): number {
  if (!academicLevel) return 9;
  if (academicLevel.toLowerCase().includes("other") || academicLevel.includes("অন্যান্য")) {
    return 99;
  }
  const m = academicLevel.match(/\d+/);
  const num = m ? Number(m[0]) : 9;
  return num >= 1 && num <= 12 ? num : 9;
}

export function StudentDashboardView() {
  const { language, t } = useLanguage();
  const { user, updateUser } = useAuth();
  const router = useRouter();
  const { toast } = useToast();

  const userClassNum = parseClassNumber(user?.academicLevel);
  const [completedTasks, setCompletedTasks] = useState<Record<string, boolean>>({});
  const [showClassDialog, setShowClassDialog] = useState(false);
  const [pendingClassName, setPendingClassName] = useState(user?.academicLevel || "Class 9 (Secondary)");

  const [memory] = useState(() =>
    loadLearnerMemory(user?.id === "tanvir-09-uuid", {
      learnerId: user?.id || "learner",
      handle: user?.username || "learner",
      grade: user?.academicLevel || "Class 9",
      language,
    })
  );

  useEffect(() => {
    try {
      const savedTasks = localStorage.getItem("l2s_today_tasks");
      if (savedTasks) setCompletedTasks(JSON.parse(savedTasks));

      const isSynth = user?.id === "tanvir-09-uuid";
      const ident = user?.username || user?.id || "learner";
      recordPilotEvent({
        eventType: "user_engaged",
        handleOrId: ident,
        isSynthetic: isSynth,
        metadata: { route: "/app" },
      });
      checkAndRecordReturningSession(ident, isSynth);

      const mergedCoins = localStorage.getItem(GUEST_MERGED_NOTICE_KEY);
      if (mergedCoins) {
        localStorage.removeItem(GUEST_MERGED_NOTICE_KEY);
        toast({
          title: language === "bn" ? "গেস্ট অগ্রগতি যুক্ত হয়েছে!" : "Guest progress saved!",
          description:
            language === "bn"
              ? `আগে খেলা গেমের ${mergedCoins} কয়েন ও পয়েন্ট তোমার অ্যাকাউন্টে যোগ হয়েছে।`
              : `${mergedCoins} earned coins from your guest run were merged into your account.`,
          variant: "success",
        });
      }
    } catch {}
  }, [language, toast]);

  const equippedChar = getCharacterById(user?.equippedCharacterId);
  const subjects = getSubjectsForClass(userClassNum);

  const topicEntries = Object.values(memory.topicStates);
  const weakestTopicState = [...topicEntries].sort((a, b) => a.masteryPct - b.masteryPct)[0];
  const recommendedTopic =
    TOPIC_GRAPH.find((tNode) => tNode.topicId === weakestTopicState?.topicId) || TOPIC_GRAPH[0];

  const avgMastery = Math.round(
    topicEntries.reduce((s, item) => s + item.masteryPct, 0) / Math.max(1, topicEntries.length)
  );

  const kinState = memory.topicStates["phy-kinematics"];
  const prePct = kinState?.preScorePct ?? null;
  const postPct = kinState?.postScorePct ?? null;
  const improvedPct = prePct !== null && postPct !== null ? postPct - prePct : null;

  const todayTasks = [
    {
      id: "task-ch1",
      labelBn: "ক্লাস ৯ পদার্থবিজ্ঞান: অধ্যায় ১ (পরিমাপ) এস্কেপ খেলো",
      labelEn: "Clear Class 9 Physics Chapter 1 (Measurement)",
      href: "/app/escape/phy-c9-ch01",
    },
    {
      id: "task-tutor",
      labelBn: "সহজ গাইডে নিজের প্রস্তুতি যাচাই করো",
      labelEn: "Run quick check in Study Guide",
      href: "/app/tutor",
    },
    {
      id: "task-khata",
      labelBn: "খাতায় অঙ্ক লিখে ১টি ছবি যাচাই করাও",
      labelEn: "Check 1 handwritten notebook solution",
      href: "/app/practice",
    },
  ];

  const toggleTask = (id: string) => {
    const next = { ...completedTasks, [id]: !completedTasks[id] };
    setCompletedTasks(next);
    localStorage.setItem("l2s_today_tasks", JSON.stringify(next));
  };

  const handleUploadNotes = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    toast({
      title: language === "bn" ? "পিডিএফ/ছবি বিশ্লেষণ করে নতুন গেম তৈরি হচ্ছে..." : "Analyzing file & building custom 3D game...",
      description: file.name,
      variant: "success",
    });
    const uploaded = await analyzeUploadAndSave(file, "", user?.username, language);
    if (!uploaded.ok || !uploaded.record) {
      toast({
        title: language === "bn" ? "আপলোড ত্রুটি" : "Upload error",
        description: language === "bn" ? uploaded.errorBn : uploaded.errorEn,
      });
      return;
    }
    const plan = proposeGamePlanFromPrompt(uploaded.record.detectedConcepts[0] || file.name, uploaded.record);
    const { savedGame } = await buildAndSaveCustomEscapeGameAsync(plan, uploaded.record, language);
    router.push(`/app/escape/phy-c9-ch01?customId=${encodeURIComponent(savedGame.id)}`);
  };

  const handleConfirmClassChange = (e: React.FormEvent) => {
    e.preventDefault();
    updateUser({ academicLevel: pendingClassName });
    setShowClassDialog(false);
    toast({
      title: language === "bn" ? "শ্রেণি পরিবর্তন সম্পন্ন" : "Class updated",
      description: pendingClassName,
      variant: "success",
    });
  };

  return (
    <AppShell allowedRoles={["student"]} breadcrumbs={[{ label: t("sidebar.dashboard") }]}>
      <div className="mx-auto max-w-7xl px-4 py-6 sm:px-6 lg:px-8 space-y-6">
        {/* Main Action Banner */}
        <PageHeader
          badge={user?.academicLevel || (language === "bn" ? "৯ম শ্রেণি" : "Class 9")}
          title={
            language === "bn"
              ? `স্বাগতম, @${user?.username || "learner"}`
              : `Welcome back, @${user?.username || "learner"}`
          }
          description={
            language === "bn"
              ? `সঙ্গী ক্যারেক্টার: ${equippedChar.nameBn} | যেকোনো অধ্যায়ের ৩ডি এস্কেপ শুরু করো`
              : `Companion: ${equippedChar.nameEn} | Jump right back into your chapter escape games.`
          }
          actions={
            <div data-tour-id="tour-hero-continue" className="flex flex-wrap items-center gap-2">
              <Button
                variant="outline"
                size="sm"
                onClick={() => setShowClassDialog(true)}
                className="gap-1.5"
              >
                <Settings2 className="h-4 w-4 text-primary" />
                <span>{language === "bn" ? "শ্রেণি বদল" : "Change class"}</span>
              </Button>
              <Button asChild size="lg" className="gap-2">
                <Link href={subjects.length > 0 ? `/app/escape/${subjects[0].chapters[0].id}` : "/app/tutor"}>
                  <Gamepad2 className="h-4 w-4" />
                  <span>
                    {language === "bn" ? "খেলা চালিয়ে যাও" : "Continue playing"}
                  </span>
                </Link>
              </Button>
            </div>
          }
        />

        {/* FOCUSED 6 WIDGETS */}
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {/* 1. Companion & Coins */}
          <StatCard
            label={language === "bn" ? "অর্জিত কয়েন (পোশাক ও ক্যারেক্টার)" : "Earned Coins"}
            value={(user?.goldCoins ?? 0).toLocaleString()}
            hint={
              language === "bn"
                ? "গেম খেলে আয় করো, ড্রেসিং রুমে ব্যবহার করো"
                : "Earned through play, spent only on outfits"
            }
            icon={<Sparkles className="h-4 w-4 text-primary" />}
            accent
          />

          {/* 2. Syllabus Progress */}
          <Card>
            <CardContent className="p-4 sm:p-5 space-y-2.5">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-xs font-medium text-muted-foreground">
                    {language === "bn" ? "অধ্যায় দক্ষতা" : "Topic Mastery"}
                  </p>
                  <p className="text-xl sm:text-2xl font-bold text-foreground font-mono">
                    {avgMastery}%
                  </p>
                </div>
                <div className="rounded-lg border border-border bg-muted/50 p-2 text-primary">
                  <TrendingUp className="h-4 w-4" />
                </div>
              </div>
              <Progress value={avgMastery} className="h-2" />
            </CardContent>
          </Card>

          {/* 3. Recommended Next Topic */}
          <Card>
            <CardContent className="p-4 sm:p-5 flex flex-col justify-between gap-2 h-full">
              <div className="flex items-center justify-between">
                <span className="inline-flex items-center gap-1.5 text-xs font-medium text-muted-foreground">
                  <Target className="h-3.5 w-3.5 text-primary" />
                  <span>{language === "bn" ? "এখন যেটি পড়বে" : "Recommended next"}</span>
                </span>
                <Badge variant="outline">{weakestTopicState?.masteryPct ?? 40}%</Badge>
              </div>
              <div className="text-sm font-semibold text-foreground truncate">
                {language === "bn" ? recommendedTopic.titleBn : recommendedTopic.titleEn}
              </div>
              <Button asChild size="sm" variant="secondary" className="w-fit gap-1.5">
                <Link href="/app/tutor">
                  <span>{language === "bn" ? "অনুশীলন শুরু" : "Practice now"}</span>
                  <ArrowRight className="h-3.5 w-3.5" />
                </Link>
              </Button>
            </CardContent>
          </Card>

          {/* 4. Today's Daily Missions */}
          <Card data-tour-id="tour-missions">
            <CardHeader className="pb-2 pt-4 px-5">
              <CardTitle className="text-sm font-semibold">
                {language === "bn" ? "আজকের ৩টি সহজ কাজ" : "Today's 3 missions"}
              </CardTitle>
            </CardHeader>
            <CardContent className="px-5 pb-4 space-y-2">
              {todayTasks.map((task) => {
                const done = Boolean(completedTasks[task.id]);
                return (
                  <div
                    key={task.id}
                    className="flex items-center justify-between gap-2 text-xs rounded-lg border border-border/70 px-2.5 py-2"
                  >
                    <button
                      type="button"
                      onClick={() => toggleTask(task.id)}
                      className="flex items-center gap-2 text-left min-w-0 flex-1"
                    >
                      {done ? (
                        <CheckSquare className="h-4 w-4 text-primary shrink-0" />
                      ) : (
                        <Square className="h-4 w-4 text-muted-foreground shrink-0" />
                      )}
                      <span
                        className={
                          done ? "line-through text-muted-foreground truncate" : "text-foreground truncate"
                        }
                      >
                        {language === "bn" ? task.labelBn : task.labelEn}
                      </span>
                    </button>
                    <Link href={task.href} className="text-primary font-medium shrink-0 hover:underline">
                      {language === "bn" ? "যাও" : "Go"}
                    </Link>
                  </div>
                );
              })}
            </CardContent>
          </Card>

          {/* 5. Measured Real Improvement */}
          <Card>
            <CardHeader className="pb-2 pt-4 px-5 flex flex-row items-center justify-between">
              <CardTitle className="text-sm font-semibold">
                {language === "bn" ? "তোমার স্কোর উন্নতি" : "Your Score Improvement"}
              </CardTitle>
              <Link href="/app/progress" className="text-xs text-primary hover:underline">
                {language === "bn" ? "বিস্তারিত" : "Details"}
              </Link>
            </CardHeader>
            <CardContent className="px-5 pb-4 space-y-2 text-xs">
              <div className="grid grid-cols-3 gap-2">
                <div className="rounded-lg border border-border bg-muted/30 p-2">
                  <div className="text-muted-foreground">{language === "bn" ? "শুরু" : "Start"}</div>
                  <div className="font-mono font-semibold text-sm">{prePct ?? "--"}%</div>
                </div>
                <div className="rounded-lg border border-border bg-muted/30 p-2">
                  <div className="text-muted-foreground">{language === "bn" ? "শেষ" : "End"}</div>
                  <div className="font-mono font-semibold text-sm">{postPct ?? "--"}%</div>
                </div>
                <div className="rounded-lg border border-primary/30 bg-primary/10 p-2">
                  <div className="text-muted-foreground">{language === "bn" ? "উন্নতি" : "Up by"}</div>
                  <div className="font-mono font-semibold text-sm text-primary">
                    {improvedPct !== null ? `+${improvedPct}%` : "--"}
                  </div>
                </div>
              </div>
              <p className="text-muted-foreground">
                {improvedPct !== null
                  ? language === "bn"
                    ? `তুমি ${improvedPct}% এগিয়েছো!`
                    : `You improved by ${improvedPct}%!`
                  : language === "bn"
                  ? "সহজ গাইডে শুরুর ও শেষ যাচাই দিলে উন্নতি দেখতে পাবে।"
                  : "Finish a warm-up & final check in Study Guide to track real improvement."}
              </p>
            </CardContent>
          </Card>

          {/* 6. My Uploads & Custom Game Builder */}
          <Card data-tour-id="tour-chatbot">
            <CardHeader className="pb-2 pt-4 px-5">
              <CardTitle className="text-sm font-semibold flex items-center gap-1.5">
                <Upload className="h-4 w-4 text-primary" />
                <span>{language === "bn" ? "আমার আপলোড ও নতুন গেম" : "My Uploads & New Game"}</span>
              </CardTitle>
            </CardHeader>
            <CardContent className="px-5 pb-4 space-y-3 text-xs">
              <p className="text-muted-foreground">
                {language === "bn"
                  ? "নিজস্ব পিডিএফ বা বইয়ের পাতার ছবি আপলোড করে নতুন ৩ডি এস্কেপ গেম বানাও।"
                  : "Upload a PDF or textbook photo to generate your own custom 3D escape game."}
              </p>
              <div className="flex flex-wrap gap-2">
                <Button asChild size="sm">
                  <Link href="/app/my-games">
                    <Sparkles className="h-3.5 w-3.5 mr-1.5" />
                    <span>{language === "bn" ? "গেম তৈরি করো" : "Create a Game"}</span>
                  </Link>
                </Button>
                <label className="inline-flex cursor-pointer items-center gap-1.5 rounded-lg border border-dashed border-primary/50 bg-primary/10 px-3 py-1.5 font-semibold text-primary hover:bg-primary/15 transition-colors">
                  <Upload className="h-3.5 w-3.5" />
                  <span>{language === "bn" ? "দ্রুত পিডিএফ" : "Quick Upload"}</span>
                  <input type="file" accept="image/*,.pdf" onChange={handleUploadNotes} className="hidden" />
                </label>
              </div>
            </CardContent>
          </Card>
        </div>

        {/* Strict Class-Filtered Curriculum Explorer (No Cross-Class Noise, Honest Empty State) */}
        <section data-tour-id="tour-syllabus" className="space-y-4">
          <div className="flex flex-col gap-2 sm:flex-row sm:items-center sm:justify-between">
            <div>
              <h2 className="type-h2 text-foreground flex items-center gap-2">
                <BookOpen className="h-5 w-5 text-primary" />
                <span>
                  {userClassNum === 99
                    ? language === "bn"
                      ? "আমার আপলোড ও আমার গেম (অন্যান্য)"
                      : "My Uploads & My Games (Others)"
                    : language === "bn"
                    ? `তোমার শ্রেণির বিষয়সমূহ (${user?.academicLevel || "৯ম শ্রেণি"})`
                    : `Your Class Subjects (${user?.academicLevel || "Class 9"})`}
                </span>
              </h2>
              <p className="text-xs text-muted-foreground">
                {userClassNum === 99
                  ? language === "bn"
                    ? "তোমার আপলোড করা বইয়ের পাতা ও পিডিএফ থেকে তৈরি সব গেম এখানে থাকবে।"
                    : "Custom 3D escape games created from your own uploaded PDFs and book photos appear here."
                  : language === "bn"
                  ? "কেবল তোমার নির্বাচিত শ্রেণির অধ্যায়গুলো এখানে দেখাচ্ছে।"
                  : "Showing only subjects loaded for your selected class."}
              </p>
            </div>
          </div>

          {subjects.length === 0 ? (
            <EmptyState
              icon={<BookOpen className="h-6 w-6" />}
              title={
                language === "bn"
                  ? `${user?.academicLevel || "এই শ্রেণির"} পাঠ্যবই এখনও যুক্ত করা হয়নি`
                  : `No books loaded yet for ${user?.academicLevel || "this class"}`
              }
              description={
                language === "bn"
                  ? "এই শ্রেণির বই এখনও যুক্ত করা হয়নি। ততক্ষণ তুমি চাইলে নিজের বইয়ের পাতা বা পিডিএফ আপলোড করে খেলা শুরু করতে পারো।"
                  : "No textbook chapters are indexed for this class yet. You can upload your own PDF or book photos right now to play, or switch to Class 9-10."
              }
              action={
                <div className="flex flex-wrap justify-center gap-2">
                  <Button size="sm" onClick={() => setShowClassDialog(true)} variant="outline">
                    {language === "bn" ? "শ্রেণি পরিবর্তন করো" : "Switch Class"}
                  </Button>
                  <Button asChild size="sm">
                    <Link href="/app/tutor">
                      {language === "bn" ? "নিজের নোট থেকে খেলো" : "Play from Own Notes"}
                    </Link>
                  </Button>
                </div>
              }
            />
          ) : (
            <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
              {subjects.map((subject) => (
                <Card key={subject.id}>
                  <CardHeader className="pb-3">
                    <div className="flex items-center justify-between gap-2">
                      <CardTitle className="text-base">
                        {language === "bn" ? subject.nameBn : subject.nameEn}
                      </CardTitle>
                      <Badge variant="outline" className="font-mono text-[11px]">
                        {subject.code}
                      </Badge>
                    </div>
                    <CardDescription className="text-xs">
                      {subject.chapters.length}{" "}
                      {language === "bn" ? "টি অধ্যায়" : subject.chapters.length === 1 ? "Chapter" : "Chapters"}
                    </CardDescription>
                  </CardHeader>
                  <CardContent className="space-y-2.5">
                    {subject.chapters.map((chapter) => (
                      <div
                        key={chapter.id}
                        className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 rounded-lg border border-border bg-muted/30 p-3"
                      >
                        <div className="min-w-0 space-y-0.5">
                          <div className="flex flex-wrap items-center gap-2">
                            <Badge variant="secondary" className="text-[10px]">
                              {language === "bn" ? `অধ্যায় ${chapter.chapterNumber}` : `Ch ${chapter.chapterNumber}`}
                            </Badge>
                            {chapter.editionYear && (
                              <span className="text-[10px] font-mono text-muted-foreground">
                                NCTB {chapter.editionYear} {chapter.bookPageRange ? `· ${chapter.bookPageRange}` : ""}
                              </span>
                            )}
                          </div>
                          <div className="text-sm font-semibold text-foreground truncate">
                            {language === "bn" ? chapter.titleBn : chapter.titleEn}
                          </div>
                        </div>
                        <Button asChild size="sm" variant="outline" className="shrink-0 gap-1.5">
                          <Link href={`/app/escape/${chapter.id}`}>
                            <span>{language === "bn" ? "খেলো" : "Play"}</span>
                            <ArrowRight className="h-3.5 w-3.5" />
                          </Link>
                        </Button>
                      </div>
                    ))}
                  </CardContent>
                </Card>
              ))}
            </div>
          )}
        </section>
      </div>

      {/* Confirmation Dialog for Changing Class */}
      <Dialog open={showClassDialog} onOpenChange={setShowClassDialog}>
        <DialogContent onClose={() => setShowClassDialog(false)}>
          <DialogHeader>
            <DialogTitle>
              {language === "bn" ? "শ্রেণি পরিবর্তন নিশ্চিত করো" : "Confirm Class Change"}
            </DialogTitle>
            <DialogDescription>
              {language === "bn"
                ? "নতুন শ্রেণি নির্বাচন করলে ড্যাশবোর্ডে সেই শ্রেণির বিষয় দেখাবে।"
                : "Selecting a different class switches your dashboard curriculum view."}
            </DialogDescription>
          </DialogHeader>
          <form onSubmit={handleConfirmClassChange} className="space-y-4">
            <Select
              aria-label="Choose new class"
              value={pendingClassName}
              onChange={(e) => setPendingClassName(e.target.value)}
            >
              {NCTB_CLASSES.map((c) => (
                <option key={c.classNumber} value={c.nameEn}>
                  {language === "bn" ? c.nameBn : c.nameEn}
                </option>
              ))}
              <option value="Others">
                {language === "bn" ? "অন্যান্য (নিজস্ব পিডিএফ আপলোড)" : "Others (Custom Upload)"}
              </option>
            </Select>
            <DialogFooter>
              <Button type="button" variant="outline" onClick={() => setShowClassDialog(false)}>
                {language === "bn" ? "বাতিল" : "Cancel"}
              </Button>
              <Button type="submit">
                {language === "bn" ? "নিশ্চিত করো" : "Confirm"}
              </Button>
            </DialogFooter>
          </form>
        </DialogContent>
      </Dialog>
    </AppShell>
  );
}
