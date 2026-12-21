"use client";

import React from "react";
import Link from "next/link";
import { useLanguage } from "@/lib/language-context";
import { useAuth } from "@/lib/auth-context";
import { SUBJECTS_CLASS_10 } from "@/lib/curriculum-data";
import { AppShell } from "@/components/layout/AppShell";
import { PageHeader } from "@/components/shared/PageHeader";
import { StatCard } from "@/components/shared/StatCard";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Progress } from "@/components/ui/progress";
import { Button } from "@/components/ui/button";
import { TrendingUp, Flame, Zap, Trophy, ArrowRight } from "lucide-react";

export function ProgressView() {
  const { language, t } = useLanguage();
  const { user } = useAuth();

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
