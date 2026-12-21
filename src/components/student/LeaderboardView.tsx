"use client";

import React from "react";
import Link from "next/link";
import { useLanguage } from "@/lib/language-context";
import { useAuth } from "@/lib/auth-context";
import { LEADERBOARD_CLASS_10 } from "@/lib/curriculum-data";
import { AppShell } from "@/components/layout/AppShell";
import { PageHeader } from "@/components/shared/PageHeader";
import { DataTable, DataColumn } from "@/components/shared/DataTable";
import { Avatar } from "@/components/ui/avatar";
import { Badge } from "@/components/ui/badge";
import { Trophy } from "lucide-react";

type LeaderboardRow = (typeof LEADERBOARD_CLASS_10)[number];

export function LeaderboardView() {
  const { language, t } = useLanguage();
  const { user } = useAuth();

  const columns: DataColumn<LeaderboardRow>[] = [
    {
      key: "rank",
      header: language === "bn" ? "অবস্থান" : "Rank",
      render: (r) => (
        <span className="font-mono font-semibold text-foreground">#{r.rank}</span>
      ),
    },
    {
      key: "student",
      header: language === "bn" ? "শিক্ষার্থী" : "Student",
      render: (r) => (
        <div className="flex items-center gap-2.5">
          <Avatar name={r.name} size="sm" />
          <div>
            <Link
              href={`/app/profile/${r.handle.replace(/^@/, "")}`}
              className="font-semibold text-foreground hover:text-primary hover:underline"
            >
              {r.name}
            </Link>
            <div className="text-[11px] font-mono text-muted-foreground">{r.handle}</div>
          </div>
        </div>
      ),
    },
    {
      key: "tier",
      header: language === "bn" ? "টিয়ার" : "Tier",
      render: (r) => <Badge variant="outline">{r.tier}</Badge>,
    },
    {
      key: "mastery",
      header: language === "bn" ? "সিলেবাস" : "Syllabus",
      align: "right",
      render: (r) => <span className="font-mono text-primary">{r.syllabusPct}%</span>,
    },
    {
      key: "xp",
      header: "XP",
      align: "right",
      render: (r) => <span className="font-mono font-semibold">{r.xp.toLocaleString()}</span>,
    },
  ];

  return (
    <AppShell
      allowedRoles={["student"]}
      breadcrumbs={[
        { label: t("sidebar.dashboard"), href: "/app" },
        { label: t("sidebar.leaderboard") },
      ]}
    >
      <div className="mx-auto max-w-5xl px-4 py-6 sm:px-6 lg:px-8 space-y-6">
        <PageHeader
          badge={language === "bn" ? "স্যাম্পল শ্রেণি র‍্যাংকিং" : "Sample Class Rankings"}
          title={t("dash.leaderboard")}
          description={
            language === "bn"
              ? `আপনার বর্তমান টিয়ার: ${user?.rankTier || "Gold Tactician"}`
              : `Active tier: ${user?.rankTier || "Gold Tactician"}. Syllabus completion and verified proofs boost your rank.`
          }
          actions={
            <div className="inline-flex items-center gap-2 rounded-lg border border-border bg-card px-3 py-2 text-xs font-semibold">
              <Trophy className="h-4 w-4 text-amber-500" />
              <span>{user?.xpPoints?.toLocaleString() ?? 0} XP</span>
            </div>
          }
        />

        <DataTable columns={columns} data={LEADERBOARD_CLASS_10} rowKey={(r) => r.handle} />
      </div>
    </AppShell>
  );
}
