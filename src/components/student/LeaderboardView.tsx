"use client";

import React, { useState } from "react";
import Link from "next/link";
import { useLanguage } from "@/lib/language-context";
import { useAuth } from "@/lib/auth-context";
import { buildClassLeaderboard, loadFriendsState } from "@/lib/multiplayer-engine";
import { AppShell } from "@/components/layout/AppShell";
import { PageHeader } from "@/components/shared/PageHeader";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Trophy, Users, Sparkles } from "lucide-react";

type ScopeTab = "all_time" | "season" | "weekly" | "friends";

export function LeaderboardView() {
  const { language, t } = useLanguage();
  const { user } = useAuth();
  const [scope, setScope] = useState<ScopeTab>("all_time");

  const friendsState = loadFriendsState(user?.username);
  const rows = buildClassLeaderboard(
    scope,
    {
      username: user?.username || "learner",
      academicLevel: user?.academicLevel || "Class 9",
      xpPoints: user?.xpPoints || 0,
      syllabusMasteryPercentage: user?.syllabusMasteryPercentage || 0,
      escapesCompleted: user?.escapesCompleted || 0,
    },
    friendsState.friends
  );

  const tabs: { id: ScopeTab; bn: string; en: string }[] = [
    { id: "all_time", bn: "সবসময়", en: "All-Time" },
    { id: "season", bn: "সিজন ১", en: "Season 1" },
    { id: "weekly", bn: "সাপ্তাহিক", en: "Weekly" },
    { id: "friends", bn: "শুধু বন্ধুরা", en: "Friends Only" },
  ];

  return (
    <AppShell
      allowedRoles={["student"]}
      breadcrumbs={[
        { label: t("sidebar.dashboard"), href: "/app" },
        { label: language === "bn" ? "লিডারবোর্ড" : "Leaderboard" },
      ]}
    >
      <div className="mx-auto max-w-5xl px-4 py-6 sm:px-6 lg:px-8 space-y-6">
        <PageHeader
          badge={language === "bn" ? "দেশব্যাপী শ্রেণি র‍্যাংকিং" : "Bangladesh Class Rankings"}
          title={language === "bn" ? "শ্রেণি লিডারবোর্ড" : "Class Leaderboard"}
          description={
            language === "bn"
              ? "শিশুদের গোপনীয়তা রক্ষায় এখানে কখনো আসল নাম দেখানো হয় না: শুধু ইউজারনেম ও সিলেবাস দক্ষতা দেখানো হয়।"
              : "To protect student privacy, real names are never displayed: only @handles, mastery %, and earned XP."
          }
          actions={
            <Button asChild size="sm" variant="outline" className="gap-1.5">
              <Link href="/app/friends">
                <Users className="h-4 w-4" />
                <span>{language === "bn" ? "বন্ধুদের আমন্ত্রণ" : "Invite Friends"}</span>
              </Link>
            </Button>
          }
        />

        <div className="flex flex-wrap gap-2">
          {tabs.map((tab) => (
            <button
              key={tab.id}
              type="button"
              onClick={() => setScope(tab.id)}
              className={`px-4 py-2 rounded-xl border text-xs font-semibold transition-colors ${
                scope === tab.id
                  ? "border-primary bg-primary text-primary-foreground"
                  : "border-border bg-card text-muted-foreground hover:text-foreground"
              }`}
            >
              {language === "bn" ? tab.bn : tab.en}
            </button>
          ))}
        </div>

        <Card>
          <CardHeader className="pb-3 flex flex-row items-center justify-between">
            <div>
              <CardTitle className="text-base flex items-center gap-2">
                <Trophy className="h-4 w-4 text-amber-400" />
                <span>{user?.academicLevel || "Class 9"} Rankings</span>
              </CardTitle>
              <CardDescription className="text-xs">
                {language === "bn"
                  ? "সিলেবাস সম্পন্ন ও এস্কেপ জয়ের ওপর ভিত্তি করে র‍্যাংক নির্ধারিত।"
                  : "Ranked by syllabus completion and escape XP. Sample classmates labeled as Synthetic demo data."}
              </CardDescription>
            </div>
            <Badge variant="outline">Only @username public</Badge>
          </CardHeader>
          <CardContent className="space-y-2.5">
            {rows.map((row) => (
              <div
                key={`${row.username}-${row.rank}`}
                className={`flex flex-wrap items-center justify-between gap-3 rounded-xl border p-3.5 text-xs ${
                  row.isCurrentUser
                    ? "border-primary bg-primary/10"
                    : "border-border bg-card"
                }`}
              >
                <div className="flex items-center gap-3">
                  <div
                    className={`h-8 w-8 rounded-lg flex items-center justify-center font-mono font-bold ${
                      row.rank === 1
                        ? "bg-amber-500/20 text-amber-400"
                        : "bg-muted text-muted-foreground"
                    }`}
                  >
                    #{row.rank}
                  </div>
                  <div>
                    <div className="font-mono font-bold text-foreground flex items-center gap-2">
                      <span>@{row.username}</span>
                      {row.isCurrentUser && (
                        <Badge variant="success" className="text-[10px]">
                          {language === "bn" ? "তুমি" : "You"}
                        </Badge>
                      )}
                      {row.isSyntheticDemo && (
                        <Badge variant="outline" className="text-[10px]">
                          Synthetic demo data
                        </Badge>
                      )}
                    </div>
                    <div className="text-muted-foreground">
                      {row.classLabel} · {language === "bn" ? `সিলেবাস দক্ষতা ${row.masteryPct}%` : `Mastery ${row.masteryPct}%`}
                    </div>
                  </div>
                </div>

                <div className="flex items-center gap-4 font-mono">
                  <div className="text-right">
                    <div className="text-foreground font-bold">{row.xp.toLocaleString()} XP</div>
                    <div className="text-[11px] text-muted-foreground">
                      {row.escapes} {language === "bn" ? "এস্কেপ" : "escapes"}
                    </div>
                  </div>
                  <Link
                    href={`/app/profile/${row.username}`}
                    className="text-primary hover:underline font-sans font-semibold flex items-center gap-1"
                  >
                    <Sparkles className="h-3.5 w-3.5" />
                    <span>{language === "bn" ? "প্রোফাইল" : "View"}</span>
                  </Link>
                </div>
              </div>
            ))}
          </CardContent>
        </Card>
      </div>
    </AppShell>
  );
}
