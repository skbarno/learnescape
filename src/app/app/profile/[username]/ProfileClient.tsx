"use client";

import React from "react";
import Link from "next/link";
import { useLanguage } from "@/lib/language-context";
import { useAuth, DEMO_STUDENT } from "@/lib/auth-context";
import { LEADERBOARD_CLASS_10 } from "@/lib/curriculum-data";
import { ScholarCard } from "@/components/profile/ScholarCard";
import { AppShell } from "@/components/layout/AppShell";
import { PageHeader } from "@/components/shared/PageHeader";
import { Card, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { ArrowLeft, Shield, Trophy } from "lucide-react";

export function ProfileClient({ username }: { username: string }) {
  const { language, t } = useLanguage();
  const { user } = useAuth();

  const normalizedHandle = username.toLowerCase();
  const matchedLeader = LEADERBOARD_CLASS_10.find(
    (entry) => entry.handle.replace(/^@/, "").toLowerCase() === normalizedHandle
  );

  const profile =
    user && user.username.toLowerCase() === normalizedHandle
      ? user
      : matchedLeader
      ? {
          ...DEMO_STUDENT,
          fullName: matchedLeader.name.replace(" (You)", ""),
          username: normalizedHandle,
          xpPoints: matchedLeader.xp,
          streakDays: matchedLeader.streak,
          rankTier: matchedLeader.tier,
          syllabusMasteryPercentage: matchedLeader.syllabusPct,
        }
      : {
          ...DEMO_STUDENT,
          fullName: username.replace(/[_-]+/g, " "),
          username: normalizedHandle,
        };

  return (
    <AppShell
      allowedRoles={["student", "admin"]}
      breadcrumbs={[
        { label: t("sidebar.dashboard"), href: "/app" },
        { label: `@${profile.username}` },
      ]}
    >
      <div className="mx-auto max-w-4xl px-4 py-6 sm:px-6 lg:px-8 space-y-6">
        <PageHeader
          badge={language === "bn" ? "স্কলার প্রোফাইল" : "Scholar Profile"}
          title={`@${profile.username}`}
          description={
            user && user.username.toLowerCase() === normalizedHandle
              ? `${profile.academicLevel} · ${profile.rankTier}`
              : language === "bn"
              ? "পাবলিক প্রোফাইল (নিরাপত্তার জন্য শুধু ইউজারনেম দেখানো হচ্ছে)"
              : "Public profile (@username only for student privacy)"
          }
          actions={
            <Button asChild variant="outline" size="sm" className="gap-1.5">
              <Link href="/app">
                <ArrowLeft className="h-3.5 w-3.5" />
                <span>{language === "bn" ? "ড্যাশবোর্ডে ফিরুন" : "Back to dashboard"}</span>
              </Link>
            </Button>
          }
        />

        <ScholarCard user={profile} />

        <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
          <Card>
            <CardContent className="p-5 space-y-2">
              <div className="flex items-center gap-2 text-primary font-semibold text-sm">
                <Trophy className="h-4 w-4" />
                <span>{language === "bn" ? "এক্সপি ও স্তর" : "Academic Milestones"}</span>
              </div>
              <p className="text-xs text-muted-foreground leading-relaxed">
                {language === "bn"
                  ? `সিলেবাস অগ্রগতি: ${profile.syllabusMasteryPercentage}% | মোট এক্সপি: ${profile.xpPoints.toLocaleString()}`
                  : `Syllabus Mastery: ${profile.syllabusMasteryPercentage}% | Total XP: ${profile.xpPoints.toLocaleString()}`}
              </p>
            </CardContent>
          </Card>

          <Card>
            <CardContent className="p-5 space-y-2">
              <div className="flex items-center gap-2 text-primary font-semibold text-sm">
                <Shield className="h-4 w-4" />
                <span>{language === "bn" ? "ধারাবাহিকতা ও ব্যাজ" : "Streak & Tier"}</span>
              </div>
              <p className="text-xs text-muted-foreground leading-relaxed">
                {language === "bn"
                  ? `র‍্যাংক টিয়ার: ${profile.rankTier} | স্ট্রিক: ${profile.streakDays} দিন`
                  : `Rank Tier: ${profile.rankTier} | Active Streak: ${profile.streakDays} days`}
              </p>
            </CardContent>
          </Card>
        </div>
      </div>
    </AppShell>
  );
}
