"use client";

import React from "react";
import Link from "next/link";
import { useLanguage } from "@/lib/language-context";
import { WEAK_SPOTS_TANVIR, SUBJECTS_CLASS_10 } from "@/lib/curriculum-data";
import { AppShell } from "@/components/layout/AppShell";
import { PageHeader } from "@/components/shared/PageHeader";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Target, ArrowRight, Sparkles, BookOpen } from "lucide-react";

export function PracticeView() {
  const { language, t } = useLanguage();

  return (
    <AppShell
      allowedRoles={["student"]}
      breadcrumbs={[
        { label: t("sidebar.dashboard"), href: "/app" },
        { label: t("sidebar.practice") },
      ]}
    >
      <div className="mx-auto max-w-6xl px-4 py-6 sm:px-6 lg:px-8 space-y-6">
        <PageHeader
          badge={language === "bn" ? "স্মার্ট অনুশীলন" : "Targeted Drills"}
          title={language === "bn" ? "দুর্বল অধ্যায় ও খাতা অনুশীলন" : "Adaptive Practice Queue"}
          description={
            language === "bn"
              ? "আপনার সাম্প্রতিক পারফরম্যান্স অনুযায়ী প্রস্তাবিত অধ্যায়গুলোতে অনুশীলন করুন।"
              : "Focus on chapters needing higher accuracy or practice concepts with the AI Tutor."
          }
          actions={
            <Button asChild variant="outline" className="gap-1.5">
              <Link href="/app/tutor">
                <Sparkles className="h-4 w-4 text-primary" />
                <span>{language === "bn" ? "এআই টিউটর খুলুন" : "Open AI Tutor"}</span>
              </Link>
            </Button>
          }
        />

        <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
          {WEAK_SPOTS_TANVIR.map((spot) => (
            <Card key={spot.actionLink} className="border-primary/25">
              <CardHeader className="pb-2">
                <div className="flex items-center justify-between">
                  <Badge variant="outline" className="gap-1">
                    <Target className="h-3 w-3 text-primary" />
                    <span>{language === "bn" ? spot.subjectBn : spot.subject}</span>
                  </Badge>
                  <span className="font-mono text-xs font-semibold text-amber-500">
                    {spot.accuracy}% {language === "bn" ? "নির্ভুলতা" : "Accuracy"}
                  </span>
                </div>
                <CardTitle className="text-base pt-2">
                  {language === "bn" ? spot.chapterBn : spot.chapter}
                </CardTitle>
              </CardHeader>
              <CardContent className="space-y-4">
                <p className="text-xs text-muted-foreground">{spot.failureType}</p>
                <Button asChild size="sm" className="gap-1.5">
                  <Link href={spot.actionLink}>
                    <span>{spot.suggestedAction}</span>
                    <ArrowRight className="h-3.5 w-3.5" />
                  </Link>
                </Button>
              </CardContent>
            </Card>
          ))}
        </div>

        <section className="space-y-3">
          <h2 className="type-h2 text-foreground flex items-center gap-2">
            <BookOpen className="h-5 w-5 text-primary" />
            <span>{language === "bn" ? "সকল অধ্যায়ের দ্রুত অনুশীলন" : "All Chapter Quick Starts"}</span>
          </h2>
          <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-3">
            {SUBJECTS_CLASS_10.flatMap((s) =>
              s.chapters.map((ch) => (
                <Card key={ch.id}>
                  <CardContent className="p-4 space-y-3">
                    <div className="flex items-center justify-between text-xs text-muted-foreground">
                      <span>{language === "bn" ? s.nameBn : s.nameEn}</span>
                      <span className="font-mono">{ch.totalTimeMinutes} min</span>
                    </div>
                    <div className="text-sm font-semibold text-foreground">
                      {language === "bn" ? ch.titleBn : ch.titleEn}
                    </div>
                    <Button asChild size="sm" variant="secondary" className="w-full">
                      <Link href={`/app/escape/${ch.id}`}>
                        {language === "bn" ? "অনুশীলন শুরু" : "Start practice"}
                      </Link>
                    </Button>
                  </CardContent>
                </Card>
              ))
            )}
          </div>
        </section>
      </div>
    </AppShell>
  );
}
