"use client";

import React, { useState } from "react";
import Link from "next/link";
import dynamic from "next/dynamic";
import { useLanguage } from "@/lib/language-context";
import { useAuth } from "@/lib/auth-context";
import { ARENA_3D_MODES, getCharacterById } from "@/lib/characters";
import { SUBJECTS_CLASS_10 } from "@/lib/curriculum-data";
import { AppShell } from "@/components/layout/AppShell";
import { PageHeader } from "@/components/shared/PageHeader";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Card, CardContent } from "@/components/ui/card";
import { Select } from "@/components/ui/select";
import { Skeleton } from "@/components/ui/skeleton";
import { Play, Coins, Gamepad2 } from "lucide-react";

const LazyCharacterStage = dynamic(
  () => import("@/components/game3d/CharacterLobbyViewer").then((m) => m.CharacterLobbyViewer),
  { ssr: false, loading: () => <Skeleton className="h-[280px] w-full rounded-xl" /> }
);

export function ArenaHubView() {
  const { language, t } = useLanguage();
  const { user } = useAuth();
  const equippedChar = getCharacterById(user?.equippedCharacterId);

  const allChapters = SUBJECTS_CLASS_10.flatMap((s) =>
    s.chapters.map((c) => ({
      id: c.id,
      label: `${language === "bn" ? s.nameBn : s.nameEn}: ${language === "bn" ? c.titleBn : c.titleEn}`,
    }))
  );

  const [selectedChapterId, setSelectedChapterId] = useState(allChapters[0]?.id || "phy-c10-ch02");

  return (
    <AppShell
      allowedRoles={["student"]}
      breadcrumbs={[
        { label: t("sidebar.dashboard"), href: "/app" },
        { label: t("sidebar.arena") },
      ]}
    >
      <div className="mx-auto max-w-7xl px-4 py-6 sm:px-6 lg:px-8 space-y-6">
        <PageHeader
          badge={language === "bn" ? "৩ডি অ্যারেনা হাব" : "3D Arena Hub"}
          title={language === "bn" ? "৩ডি মিশন বেছে নিন" : "Launch a 3D Escape Mission"}
          description={
            language === "bn"
              ? "অধ্যায় ও পরিবেশ নির্বাচন করে আপনার সজ্জিত ক্যারেক্টার নিয়ে অ্যারেনায় প্রবেশ করুন।"
              : "Pick any curriculum chapter and arena theme to deploy with your equipped character."
          }
          actions={
            <div className="w-full sm:w-72">
              <Select
                aria-label="Select chapter"
                value={selectedChapterId}
                onChange={(e) => setSelectedChapterId(e.target.value)}
              >
                {allChapters.map((ch) => (
                  <option key={ch.id} value={ch.id}>
                    {ch.label}
                  </option>
                ))}
              </Select>
            </div>
          }
        />

        <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
          <Card className="lg:col-span-5 overflow-hidden">
            <CardContent className="p-5 space-y-4">
              <div className="flex items-center justify-between">
                <div>
                  <div className="text-xs text-muted-foreground">
                    {language === "bn" ? "সক্রিয় ক্যারেক্টার" : "Ready Hero"}
                  </div>
                  <div className="text-base font-semibold text-foreground">
                    {language === "bn" ? equippedChar.nameBn : equippedChar.nameEn}
                  </div>
                </div>
                <Button asChild size="sm" variant="outline">
                  <Link href="/app/armory">
                    {language === "bn" ? "পরিবর্তন" : "Change"}
                  </Link>
                </Button>
              </div>
              <div className="h-[280px] rounded-xl border border-border bg-background/60 overflow-hidden">
                <LazyCharacterStage character={equippedChar} animationState="idle" heightClass="h-full" autoRotate />
              </div>
            </CardContent>
          </Card>

          <div className="lg:col-span-7 grid grid-cols-1 sm:grid-cols-2 gap-4">
            {ARENA_3D_MODES.map((mode) => (
              <Card key={mode.id} className="flex flex-col justify-between">
                <CardContent className="p-5 space-y-3">
                  <div className="flex items-center justify-between">
                    <Badge variant="outline" className="gap-1">
                      <Gamepad2 className="h-3 w-3 text-primary" />
                      <span>{mode.difficulty}</span>
                    </Badge>
                    <span className="inline-flex items-center gap-1 text-xs font-mono font-semibold text-amber-500">
                      <Coins className="h-3.5 w-3.5" />+{mode.coinReward}
                    </span>
                  </div>
                  <div>
                    <h2 className="text-base font-semibold text-foreground">
                      {language === "bn" ? mode.nameBn : mode.nameEn}
                    </h2>
                    <p className="text-xs text-muted-foreground mt-1 leading-relaxed">
                      {language === "bn" ? mode.descBn : mode.descEn}
                    </p>
                  </div>
                  <Button asChild size="sm" className="w-full gap-1.5">
                    <Link href={`/app/escape/${selectedChapterId}?arena=${mode.arenaType}`}>
                      <Play className="h-3.5 w-3.5" />
                      <span>{language === "bn" ? "অ্যারেনায় প্রবেশ করুন" : "Enter Arena"}</span>
                    </Link>
                  </Button>
                </CardContent>
              </Card>
            ))}
          </div>
        </div>
      </div>
    </AppShell>
  );
}
