"use client";

import React, { useEffect, useState } from "react";
import Link from "next/link";
import { useLanguage } from "@/lib/language-context";
import { useAuth } from "@/lib/auth-context";
import { SUBJECTS_CLASS_10 } from "@/lib/curriculum-data";
import {
  SEASON_1_TRACK,
  loadWellbeingState,
  saveWellbeingState,
  buildWeeklyParentReport,
  TRIGGER_BREAK_PREVIEW_EVENT,
} from "@/lib/seasons-wellbeing";
import { AppShell } from "@/components/layout/AppShell";
import { PageHeader } from "@/components/shared/PageHeader";
import { StatCard } from "@/components/shared/StatCard";
import { useToast } from "@/components/shared/ToastProvider";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Progress } from "@/components/ui/progress";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { TrendingUp, Flame, Zap, Trophy, ArrowRight, Snowflake, Clock, ShieldCheck, Download } from "lucide-react";

export function ProgressView() {
  const { language, t } = useLanguage();
  const { user } = useAuth();
  const { toast } = useToast();
  const [wellbeing, setWellbeing] = useState(() => loadWellbeingState(user?.username));

  useEffect(() => {
    setWellbeing(loadWellbeingState(user?.username));
  }, [user?.username]);

  const userXp = user?.xpPoints ?? 0;

  const handleUseFreeze = () => {
    if (wellbeing.streakFrozenToday || wellbeing.freezesRemaining <= 0) return;
    const next = {
      ...wellbeing,
      freezesRemaining: wellbeing.freezesRemaining - 1,
      streakFrozenToday: true,
    };
    setWellbeing(next);
    saveWellbeingState(user?.username, next);
    toast({
      title: language === "bn" ? "স্ট্রিক ফ্রিজ সক্রিয়!" : "Streak freeze activated!",
      description:
        language === "bn"
          ? "বিশ্রাম নেওয়াও পড়াশোনার অংশ। তোমার স্ট্রিক সম্পূর্ণ নিরাপদ।"
          : "Rest is healthy. Your learning streak stays safe with zero penalty.",
      variant: "success",
    });
  };

  const toggleParentSummary = () => {
    const next = {
      ...wellbeing,
      parentWeeklySummaryEnabled: !wellbeing.parentWeeklySummaryEnabled,
    };
    setWellbeing(next);
    saveWellbeingState(user?.username, next);
  };

  const parentReport = buildWeeklyParentReport({
    username: user?.username || "learner",
    academicLevel: user?.academicLevel || "Class 9",
    escapesCompleted: user?.escapesCompleted || 0,
    masteryPct: user?.syllabusMasteryPercentage || 0,
    streakDays: user?.streakDays || 1,
  });

  const handleExportMyData = () => {
    const payload = {
      exportedAt: new Date().toISOString(),
      username: user?.username,
      academicLevel: user?.academicLevel,
      xpPoints: user?.xpPoints,
      syllabusMasteryPercentage: user?.syllabusMasteryPercentage,
      wellbeing,
    };
    const blob = new Blob([JSON.stringify(payload, null, 2)], { type: "application/json" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = `learnescape-data-${user?.username || "learner"}.json`;
    a.click();
    URL.revokeObjectURL(url);
  };

  return (
    <AppShell
      allowedRoles={["student"]}
      breadcrumbs={[
        { label: t("sidebar.dashboard"), href: "/app" },
        { label: t("sidebar.progress") },
      ]}
    >
      <div className="mx-auto max-w-6xl px-4 py-6 sm:px-6 lg:px-8 space-y-6">
        <PageHeader
          badge={user?.rankTier || "Scholar"}
          title={language === "bn" ? "সিলেবাস ও দক্ষতার অগ্রগতি" : "Learning Progress"}
          description={
            language === "bn"
              ? "প্রতিটি বিষয়ের অধ্যায়ভিত্তিক দক্ষতা, স্ট্রিক এবং মোট এক্সপি দেখুন।"
              : "Track chapter mastery percentages, total XP, and completed escape missions."
          }
        />

        <div className="grid grid-cols-2 gap-4 lg:grid-cols-4">
          <StatCard
            label={t("dash.xp")}
            value={(user?.xpPoints ?? 0).toLocaleString()}
            icon={<Zap className="h-4 w-4" />}
            accent
          />
          <StatCard
            label={t("dash.streak")}
            value={`${user?.streakDays ?? 0}d`}
            icon={<Flame className="h-4 w-4 text-amber-500" />}
          />
          <StatCard
            label={t("dash.syllabus_mastery")}
            value={`${user?.syllabusMasteryPercentage ?? 0}%`}
            icon={<TrendingUp className="h-4 w-4" />}
          />
          <StatCard
            label={language === "bn" ? "সম্পন্ন মিশন" : "Missions Cleared"}
            value={user?.escapesCompleted ?? 0}
            icon={<Trophy className="h-4 w-4 text-amber-500" />}
          />
        </div>

        {/* Season 1 Free Track + Gentle Streak Freeze & Healthy Engagement */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
          <Card className="lg:col-span-7">
            <CardHeader>
              <div className="flex flex-wrap items-center justify-between gap-2">
                <div>
                  <CardTitle className="text-base flex items-center gap-2">
                    <Trophy className="h-4 w-4 text-primary" />
                    <span>{language === "bn" ? SEASON_1_TRACK.titleBn : SEASON_1_TRACK.titleEn}</span>
                  </CardTitle>
                  <CardDescription className="text-xs">
                    {language === "bn"
                      ? `${SEASON_1_TRACK.durationWeeks} সপ্তাহের সিজন · বাকি ${SEASON_1_TRACK.daysRemaining} দিন · কোনোরকম টাকা বা লুট-বক্স ছাড়া ১০০% ফ্রি রিওয়ার্ড`
                      : `${SEASON_1_TRACK.durationWeeks}-week season · ${SEASON_1_TRACK.daysRemaining} days left · Free earned cosmetics only`}
                  </CardDescription>
                </div>
                <Badge variant="outline">{userXp.toLocaleString()} XP</Badge>
              </div>
            </CardHeader>
            <CardContent className="space-y-3 text-xs">
              {SEASON_1_TRACK.tiers.map((tier) => {
                const unlocked = userXp >= tier.requiredXp;
                const pct = Math.min(100, Math.round((userXp / tier.requiredXp) * 100));
                return (
                  <div key={tier.tier} className="rounded-xl border border-border bg-muted/20 p-3 space-y-1.5">
                    <div className="flex items-center justify-between">
                      <span className="font-semibold text-foreground">
                        {language === "bn" ? `স্তর ${tier.tier}: ${tier.rewardBn}` : `Tier ${tier.tier}: ${tier.rewardEn}`}
                      </span>
                      <Badge variant={unlocked ? "success" : "outline"}>
                        {unlocked
                          ? language === "bn"
                            ? "অর্জিত"
                            : "Unlocked"
                          : `${tier.requiredXp.toLocaleString()} XP`}
                      </Badge>
                    </div>
                    <Progress value={pct} className="h-1.5" />
                  </div>
                );
              })}
            </CardContent>
          </Card>

          {/* Healthy Habits: Gentle Streak Freeze, 60-Min Break Reminder, Parent Summary & Data Export */}
          <Card className="lg:col-span-5">
            <CardHeader>
              <CardTitle className="text-base flex items-center gap-2">
                <ShieldCheck className="h-4 w-4 text-primary" />
                <span>{language === "bn" ? "সুস্থ ও নিরাপদ শেখার পরিবেশ" : "Healthy Study & Safety"}</span>
              </CardTitle>
            </CardHeader>
            <CardContent className="space-y-4 text-xs">
              <div className="rounded-xl border border-border p-3 space-y-2">
                <div className="flex items-center justify-between">
                  <span className="font-semibold flex items-center gap-1.5">
                    <Snowflake className="h-3.5 w-3.5 text-cyan-400" />
                    <span>{language === "bn" ? "ফ্রি স্ট্রিক ফ্রিজ" : "Free Streak Freeze"}</span>
                  </span>
                  <Badge variant="outline">{wellbeing.freezesRemaining} left</Badge>
                </div>
                <p className="text-muted-foreground">
                  {language === "bn"
                    ? "ব্যস্ত দিনে বিশ্রাম নিলেও স্ট্রিক ভাঙবে না।"
                    : "Take a healthy day off anytime with zero shaming or streak loss."}
                </p>
                <Button
                  type="button"
                  size="sm"
                  variant="outline"
                  disabled={wellbeing.streakFrozenToday || wellbeing.freezesRemaining <= 0}
                  onClick={handleUseFreeze}
                >
                  {wellbeing.streakFrozenToday
                    ? language === "bn"
                      ? "আজকের জন্য ফ্রিজ সক্রিয়"
                      : "Frozen Safely Today"
                    : language === "bn"
                    ? "ফ্রি ফ্রিজ ব্যবহার করো"
                    : "Use Free Streak Freeze"}
                </Button>
              </div>

              <div className="rounded-xl border border-border p-3 space-y-2">
                <div className="flex items-center justify-between">
                  <span className="font-semibold flex items-center gap-1.5">
                    <Clock className="h-3.5 w-3.5 text-amber-400" />
                    <span>{language === "bn" ? "৬০ মিনিটের বিরতি রিমাইন্ডার" : "60-Min Break Reminder"}</span>
                  </span>
                  <Button
                    type="button"
                    size="sm"
                    variant="ghost"
                    className="h-7 px-2 text-[11px] text-primary"
                    onClick={() => window.dispatchEvent(new Event(TRIGGER_BREAK_PREVIEW_EVENT))}
                  >
                    {language === "bn" ? "প্রিভিউ" : "Preview"}
                  </Button>
                </div>
                <p className="text-muted-foreground">
                  {language === "bn"
                    ? "একটানা ৬০ মিনিট খেলার পর চোখের বিশ্রামের জন্য মৃদু বার্তা দেখাবে।"
                    : "Shows a calm rest reminder after 60 minutes of continuous play."}
                </p>
              </div>

              <div className="rounded-xl border border-border p-3 space-y-2">
                <div className="flex items-center justify-between">
                  <span className="font-semibold">
                    {language === "bn" ? "অভিভাবকের সাপ্তাহিক সারাংশ" : "Parent Weekly Summary"}
                  </span>
                  <Button type="button" size="sm" variant="outline" className="h-7 px-2 text-[11px]" onClick={toggleParentSummary}>
                    {wellbeing.parentWeeklySummaryEnabled ? (language === "bn" ? "চালু" : "ON") : (language === "bn" ? "বন্ধ" : "OFF")}
                  </Button>
                </div>
                {wellbeing.parentWeeklySummaryEnabled && (
                  <p className="text-muted-foreground bg-muted/30 p-2 rounded-lg">
                    {language === "bn" ? parentReport.summaryBn : parentReport.summaryEn}
                  </p>
                )}
              </div>

              <Button type="button" size="sm" variant="outline" onClick={handleExportMyData} className="w-full gap-1.5">
                <Download className="h-3.5 w-3.5" />
                <span>{language === "bn" ? "আমার তথ্য ডাউনলোড করুন (Export)" : "Export My Learning Data"}</span>
              </Button>
            </CardContent>
          </Card>
        </div>

        <Card>
          <CardHeader>
            <CardTitle className="text-base">
              {language === "bn" ? "বিষয়ভিত্তিক অধ্যায়ের অগ্রগতি" : "Subject & Chapter Breakdown"}
            </CardTitle>
          </CardHeader>
          <CardContent className="space-y-4">
            {SUBJECTS_CLASS_10.map((subject) => (
              <div key={subject.id} className="space-y-3 rounded-xl border border-border p-4">
                <div className="flex items-center justify-between">
                  <div className="font-semibold text-sm text-foreground">
                    {language === "bn" ? subject.nameBn : subject.nameEn}
                  </div>
                  <span className="text-xs font-mono text-muted-foreground">{subject.code}</span>
                </div>
                <div className="space-y-3">
                  {subject.chapters.map((ch) => (
                    <div key={ch.id} className="space-y-1.5">
                      <div className="flex items-center justify-between text-xs">
                        <span className="text-foreground">
                          Ch {ch.chapterNumber}: {language === "bn" ? ch.titleBn : ch.titleEn}
                        </span>
                        <div className="flex items-center gap-3">
                          <span className="font-mono font-semibold text-primary">
                            {ch.masteryPercent}%
                          </span>
                          <Button asChild size="sm" variant="ghost" className="h-6 px-2 text-xs gap-1">
                            <Link href={`/app/escape/${ch.id}`}>
                              <span>{language === "bn" ? "খেলুন" : "Open"}</span>
                              <ArrowRight className="h-3 w-3" />
                            </Link>
                          </Button>
                        </div>
                      </div>
                      <Progress value={ch.masteryPercent} className="h-2" />
                    </div>
                  ))}
                </div>
              </div>
            ))}
          </CardContent>
        </Card>
      </div>
    </AppShell>
  );
}
