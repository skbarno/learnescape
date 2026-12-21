"use client";

import React, { useState, useEffect } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useLanguage } from "@/lib/language-context";
import { useAuth } from "@/lib/auth-context";
import { getCharacterById } from "@/lib/characters";
import {
  NCTB_CLASSES,
  WEAK_SPOTS_TANVIR,
  getSubjectsForClass,
} from "@/lib/curriculum-data";
import { AppShell } from "@/components/layout/AppShell";
import { PageHeader } from "@/components/shared/PageHeader";
import { StatCard } from "@/components/shared/StatCard";
import { useToast } from "@/components/shared/ToastProvider";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Select } from "@/components/ui/select";
import { Progress } from "@/components/ui/progress";
import {
  Play,
  Coins,
  Zap,
  CheckSquare,
  Square,
  Target,
  Megaphone,
  History,
  Upload,
  ArrowRight,
  BookOpen,
} from "lucide-react";

interface TeacherAssignmentNotice {
  id: string;
  chapterLabel: string;
  batchLabel: string;
  dueDate: string;
}

export function StudentDashboardView() {
  const { language, t } = useLanguage();
  const { user } = useAuth();
  const router = useRouter();
  const { toast } = useToast();

  const [activeClassNum, setActiveClassNum] = useState<number>(10);
  const [roomCodeInput, setRoomCodeInput] = useState("");
  const [completedTasks, setCompletedTasks] = useState<Record<string, boolean>>({});
  const [announcements, setAnnouncements] = useState<TeacherAssignmentNotice[]>([]);

  useEffect(() => {
    try {
      const savedTasks = localStorage.getItem("l2s_today_tasks");
      if (savedTasks) setCompletedTasks(JSON.parse(savedTasks));
      const savedAssign = localStorage.getItem("l2s_teacher_missions");
      if (savedAssign) setAnnouncements(JSON.parse(savedAssign));
    } catch {}
  }, []);

  const equippedChar = getCharacterById(user?.equippedCharacterId);
  const subjects = getSubjectsForClass(activeClassNum);
  const nextTopic = WEAK_SPOTS_TANVIR[0];

  const todayTasks = [
    {
      id: "task-phy",
      labelEn: "Clear Motion & Kinematics (Ch 2)",
      labelBn: "গতি ও গতিবিদ্যা (অধ্যায় ২) সম্পন্ন করুন",
      href: "/app/escape/phy-c10-ch02",
    },
    {
      id: "task-tutor",
      labelEn: "Complete 1 Bloom RAG Tutor check",
      labelBn: "এআই টিউটরে ১টি ব্লুম যাচাই শেষ করুন",
      href: "/app/tutor",
    },
    {
      id: "task-khata",
      labelEn: "Submit 1 handwritten khata proof",
      labelBn: "খাতার ১টি হাতে লেখা সমাধান জমা দিন",
      href: "/app/practice",
    },
  ];

  const recentMatches = [
    {
      id: "m1",
      chapterEn: "Motion & Kinematics",
      chapterBn: "গতি ও গতিবিদ্যা",
      mode: "Solo Arena",
      xp: "+350 XP",
      statusEn: "Cleared",
      statusBn: "সম্পন্ন",
    },
    {
      id: "m2",
      chapterEn: "Chemical Bonds",
      chapterBn: "রাসায়নিক বন্ধন",
      mode: "Squad #581203",
      xp: "+380 XP",
      statusEn: "Cleared",
      statusBn: "সম্পন্ন",
    },
  ];

  const toggleTask = (id: string) => {
    const next = { ...completedTasks, [id]: !completedTasks[id] };
    setCompletedTasks(next);
    localStorage.setItem("l2s_today_tasks", JSON.stringify(next));
  };

  const handleJoinRoom = (e: React.FormEvent) => {
    e.preventDefault();
    if (roomCodeInput.trim().length < 4) {
      toast({
        title: language === "bn" ? "সঠিক কোড দিন" : "Enter a valid room code",
        description:
          language === "bn" ? "কমপক্ষে ৪ সংখ্যার রুম কোড প্রয়োজন।" : "Enter at least 4 characters.",
        variant: "error",
      });
      return;
    }
    router.push(`/app/multiplayer?code=${roomCodeInput.trim()}`);
  };

  const handleUploadNotes = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    toast({
      title: language === "bn" ? "মিশন তৈরি হচ্ছে" : "Building custom mission",
      description: file.name,
      variant: "success",
    });
    router.push(`/app/escape/phy-c10-ch02?custom=true&source=${encodeURIComponent(file.name)}`);
  };

  const levelNumber = Math.max(1, Math.floor((user?.xpPoints || 0) / 350) + 1);

  return (
    <AppShell allowedRoles={["student"]} breadcrumbs={[{ label: t("sidebar.dashboard") }]}>
      <div className="mx-auto max-w-7xl px-4 py-6 sm:px-6 lg:px-8 space-y-6">
        {/* Main Action Hero Banner */}
        <PageHeader
          badge={user?.academicLevel || "Class 10"}
          title={`${t("dash.welcome")}, ${user?.fullName || "Scholar"}`}
          description={
            language === "bn"
              ? `সক্রিয় ক্যারেক্টার: ${equippedChar.nameBn} (${user?.rankTier})`
              : `Equipped character: ${equippedChar.nameEn} (${user?.rankTier})`
          }
          actions={
            <>
              <Button asChild variant="outline">
                <Link href="/app/arena">
                  {language === "bn" ? "সব অ্যারেনা" : "Browse arenas"}
                </Link>
              </Button>
              <Button asChild size="lg" className="gap-2">
                <Link href="/app/escape/phy-c10-ch02">
                  <Play className="h-4 w-4" />
                  <span>{language === "bn" ? "খেলা চালিয়ে যান" : "Continue playing"}</span>
                </Link>
              </Button>
            </>
          }
        />

        {/* FOCUSED 6 ABOVE-THE-FOLD WIDGETS */}
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {/* 1. Coin Balance */}
          <StatCard
            label={t("ui.coins")}
            value={(user?.goldCoins ?? 0).toLocaleString()}
            hint={language === "bn" ? "ক্যারেক্টার আনলকে ব্যবহার করুন" : "Redeemable in Character Vault"}
            icon={<Coins className="h-4 w-4 text-amber-500" />}
            accent
          />

          {/* 2. Level / XP */}
          <Card>
            <CardContent className="p-4 sm:p-5 space-y-2.5">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-xs font-medium text-muted-foreground">
                    {language === "bn" ? "লেভেল ও এক্সপি" : "Level & XP"}
                  </p>
                  <p className="text-xl sm:text-2xl font-bold text-foreground">
                    Lv.{levelNumber} &middot; {(user?.xpPoints ?? 0).toLocaleString()} XP
                  </p>
                </div>
                <div className="rounded-lg border border-border bg-muted/50 p-2 text-primary">
                  <Zap className="h-4 w-4" />
                </div>
              </div>
              <Progress value={user?.syllabusMasteryPercentage ?? 0} className="h-2" />
            </CardContent>
          </Card>

          {/* 3. Recommended Next Topic */}
          <Card>
            <CardContent className="p-4 sm:p-5 flex flex-col justify-between gap-2 h-full">
              <div className="flex items-center justify-between">
                <span className="inline-flex items-center gap-1.5 text-xs font-medium text-muted-foreground">
                  <Target className="h-3.5 w-3.5 text-primary" />
                  <span>{language === "bn" ? "পরবর্তী প্রস্তাবিত অধ্যায়" : "Recommended next topic"}</span>
                </span>
                <Badge variant="outline">{nextTopic.accuracy}%</Badge>
              </div>
              <div className="text-sm font-semibold text-foreground truncate">
                {language === "bn" ? nextTopic.chapterBn : nextTopic.chapter}
              </div>
              <Button asChild size="sm" variant="secondary" className="w-fit gap-1.5">
                <Link href={nextTopic.actionLink}>
                  <span>{language === "bn" ? "শুরু করুন" : "Start drill"}</span>
                  <ArrowRight className="h-3.5 w-3.5" />
                </Link>
              </Button>
            </CardContent>
          </Card>

          {/* 4. Today's Tasks */}
          <Card>
            <CardHeader className="pb-2 pt-4 px-5">
              <CardTitle className="text-sm font-semibold">
                {language === "bn" ? "আজকের কাজ" : "Today's tasks"}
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
                      <span className={done ? "line-through text-muted-foreground truncate" : "text-foreground truncate"}>
                        {language === "bn" ? task.labelBn : task.labelEn}
                      </span>
                    </button>
                    <Link href={task.href} className="text-primary font-medium shrink-0 hover:underline">
                      {language === "bn" ? "যান" : "Go"}
                    </Link>
                  </div>
                );
              })}
            </CardContent>
          </Card>

          {/* 5. Recent Matches */}
          <Card>
            <CardHeader className="pb-2 pt-4 px-5 flex flex-row items-center justify-between">
              <CardTitle className="text-sm font-semibold flex items-center gap-1.5">
                <History className="h-4 w-4 text-primary" />
                <span>{language === "bn" ? "সাম্প্রতিক ম্যাচ" : "Recent matches"}</span>
              </CardTitle>
              <Link href="/app/progress" className="text-xs text-primary hover:underline">
                {language === "bn" ? "সব দেখুন" : "View all"}
              </Link>
            </CardHeader>
            <CardContent className="px-5 pb-4 space-y-2">
              {recentMatches.map((m) => (
                <div
                  key={m.id}
                  className="flex items-center justify-between gap-2 rounded-lg border border-border/70 px-2.5 py-2 text-xs"
                >
                  <div className="min-w-0">
                    <div className="font-medium text-foreground truncate">
                      {language === "bn" ? m.chapterBn : m.chapterEn}
                    </div>
                    <div className="text-[11px] text-muted-foreground">{m.mode}</div>
                  </div>
                  <div className="text-right shrink-0">
                    <div className="font-mono font-semibold text-primary">{m.xp}</div>
                    <div className="text-[10px] text-muted-foreground">
                      {language === "bn" ? m.statusBn : m.statusEn}
                    </div>
                  </div>
                </div>
              ))}
            </CardContent>
          </Card>

          {/* 6. Teacher Announcements */}
          <Card>
            <CardHeader className="pb-2 pt-4 px-5">
              <CardTitle className="text-sm font-semibold flex items-center gap-1.5">
                <Megaphone className="h-4 w-4 text-primary" />
                <span>{language === "bn" ? "শিক্ষকের ঘোষণা" : "Teacher announcements"}</span>
              </CardTitle>
            </CardHeader>
            <CardContent className="px-5 pb-4 space-y-2 text-xs">
              {announcements.length > 0 ? (
                announcements.slice(0, 2).map((a) => (
                  <div key={a.id} className="rounded-lg border border-primary/30 bg-primary/5 p-2.5 space-y-1">
                    <div className="font-semibold text-foreground">{a.chapterLabel}</div>
                    <div className="text-muted-foreground">
                      {a.batchLabel} &middot; Due {a.dueDate}
                    </div>
                  </div>
                ))
              ) : (
                <div className="rounded-lg border border-border/70 p-3 space-y-1">
                  <div className="font-semibold text-foreground">
                    {language === "bn"
                      ? "পদার্থবিজ্ঞান অধ্যায় ২ (এসএসসি ব্যাচ)"
                      : "Physics Ch 2 Mission Assigned"}
                  </div>
                  <p className="text-muted-foreground">
                    {language === "bn"
                      ? "মাস্টার রফিকুল ইসলাম: খাতার প্রমাণসহ এস্কেপ মিশন সম্পন্ন করুন।"
                      : "Master Rafiqul Islam: Complete all 4 chambers with notebook proof."}
                  </p>
                </div>
              )}
            </CardContent>
          </Card>
        </div>

        {/* Upload Notes + Join Room Quick Row */}
        <div className="grid grid-cols-1 gap-4 lg:grid-cols-2">
          <Card>
            <CardContent className="p-5 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
              <div className="space-y-1">
                <h2 className="text-base font-semibold text-foreground">{t("dash.upload_title")}</h2>
                <p className="text-xs text-muted-foreground">{t("dash.upload_desc")}</p>
              </div>
              <label className="shrink-0 inline-flex cursor-pointer items-center gap-2 rounded-lg border border-dashed border-primary/50 bg-primary/10 px-4 py-2.5 text-xs font-semibold text-primary hover:bg-primary/15 transition-colors">
                <Upload className="h-4 w-4" />
                <span>{language === "bn" ? "ফাইল বাছাই করুন" : "Choose PDF / Photo"}</span>
                <input
                  type="file"
                  accept="image/*,.pdf"
                  onChange={handleUploadNotes}
                  className="hidden"
                />
              </label>
            </CardContent>
          </Card>

          <Card>
            <CardContent className="p-5 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
              <div className="space-y-1">
                <h2 className="text-base font-semibold text-foreground">
                  {language === "bn" ? "মাল্টিপ্লেয়ার রুমে যোগ দিন" : "Join multiplayer squad"}
                </h2>
                <p className="text-xs text-muted-foreground">
                  {language === "bn" ? "৬-সংখ্যার রুম কোড দিয়ে রেসে অংশ নিন।" : "Enter a 6-digit code to play with friends."}
                </p>
              </div>
              <form onSubmit={handleJoinRoom} className="flex items-center gap-2 shrink-0">
                <Input
                  value={roomCodeInput}
                  onChange={(e) => setRoomCodeInput(e.target.value)}
                  placeholder="924810"
                  className="w-32 font-mono text-xs"
                />
                <Button type="submit" size="sm">
                  {language === "bn" ? "যোগ দিন" : "Join"}
                </Button>
              </form>
            </CardContent>
          </Card>
        </div>

        {/* Working Class 1-12 Curriculum Explorer */}
        <section className="space-y-4">
          <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
            <div>
              <h2 className="type-h2 text-foreground flex items-center gap-2">
                <BookOpen className="h-5 w-5 text-primary" />
                <span>{t("dash.my_syllabus")}</span>
              </h2>
              <p className="text-xs text-muted-foreground">
                {language === "bn"
                  ? "শ্রেণি অনুযায়ী অধ্যায় বেছে নিয়ে ৩ডি অ্যারেনায় প্রবেশ করুন।"
                  : "Filter subjects by grade level and enter any 3D chapter mission."}
              </p>
            </div>
            <div className="w-full sm:w-64">
              <Select
                aria-label={t("dash.switch_class")}
                value={activeClassNum}
                onChange={(e) => setActiveClassNum(Number(e.target.value))}
              >
                {NCTB_CLASSES.map((c) => (
                  <option key={c.classNumber} value={c.classNumber}>
                    {language === "bn" ? c.nameBn : c.nameEn}
                  </option>
                ))}
              </Select>
            </div>
          </div>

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
                        <div className="flex items-center gap-2">
                          <Badge variant="secondary" className="text-[10px]">
                            Ch {chapter.chapterNumber}
                          </Badge>
                          <span className="text-xs font-medium text-primary">
                            {chapter.masteryPercent}%
                          </span>
                        </div>
                        <div className="text-sm font-semibold text-foreground truncate">
                          {language === "bn" ? chapter.titleBn : chapter.titleEn}
                        </div>
                      </div>
                      <Button asChild size="sm" variant="outline" className="shrink-0 gap-1.5">
                        <Link href={`/app/escape/${chapter.id}`}>
                          <span>{language === "bn" ? "খেলুন" : "Play"}</span>
                          <ArrowRight className="h-3.5 w-3.5" />
                        </Link>
                      </Button>
                    </div>
                  ))}
                </CardContent>
              </Card>
            ))}
          </div>
        </section>
      </div>
    </AppShell>
  );
}
