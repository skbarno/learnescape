"use client";

import React, { useState } from "react";
import Link from "next/link";
import dynamic from "next/dynamic";
import { useLanguage } from "@/lib/language-context";
import { useAuth } from "@/lib/auth-context";
import { ARENA_3D_MODES, CHARACTERS_3D, SharedAnimationKey } from "@/lib/characters";
import { PublicLayout } from "@/components/layout/PublicLayout";
import { Card, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Skeleton } from "@/components/ui/skeleton";
import { Play, ArrowRight, Coins, Gamepad2 } from "lucide-react";

const LazyCharacterStage = dynamic(
  () => import("@/components/game3d/CharacterLobbyViewer").then((m) => m.CharacterLobbyViewer),
  { ssr: false, loading: () => <Skeleton className="h-[340px] w-full rounded-xl" /> }
);

export function GamesView() {
  const { language } = useLanguage();
  const { user } = useAuth();
  const [charIdx, setCharIdx] = useState(0);
  const [anim, setAnim] = useState<SharedAnimationKey>("idle");
  const activeChar = CHARACTERS_3D[charIdx] || CHARACTERS_3D[0];

  return (
    <PublicLayout>
      <section className="mx-auto max-w-7xl px-4 py-12 sm:px-6 lg:px-8 space-y-12">
        <div className="max-w-2xl space-y-3">
          <Badge variant="outline" className="text-primary border-primary/30 bg-primary/10 gap-1.5">
            <Gamepad2 className="h-3.5 w-3.5" />
            <span>{language === "bn" ? "৩ডি অ্যারেনা কালেকশন" : "3D Escape Arenas"}</span>
          </Badge>
          <h1 className="type-display text-foreground">
            {language === "bn" ? "বিষয়ভিত্তিক ৩ডি গেম অ্যারেনা" : "Playable 3D curriculum arenas"}
          </h1>
          <p className="type-body text-muted-foreground">
            {language === "bn"
              ? "প্রতিটি অ্যারেনায় ৪টি লার্নিং চেম্বার রয়েছে। সাপ্লাই চ্যালেঞ্জ সমাধান করে কয়েন জিতুন।"
              : "Every arena pairs 3D navigation with 4 sequential mastery chambers and non-lethal supply challenges."}
          </p>
        </div>

        <div className="grid grid-cols-1 gap-6 md:grid-cols-2">
          {ARENA_3D_MODES.map((mode) => (
            <Card key={mode.id} className="flex flex-col justify-between">
              <CardContent className="p-6 space-y-4">
                <div className="flex items-center justify-between gap-2">
                  <Badge variant="secondary">{mode.difficulty}</Badge>
                  <span className="inline-flex items-center gap-1 text-xs font-mono font-semibold text-amber-500">
                    <Coins className="h-3.5 w-3.5" />+{mode.coinReward} Coins &middot; +{mode.xpReward} XP
                  </span>
                </div>
                <div>
                  <h2 className="type-h2 text-foreground">
                    {language === "bn" ? mode.nameBn : mode.nameEn}
                  </h2>
                  <p className="text-sm font-medium text-primary mt-0.5">
                    {language === "bn" ? mode.subjectBn : mode.subjectEn}
                  </p>
                </div>
                <p className="text-sm text-muted-foreground leading-relaxed">
                  {language === "bn" ? mode.descBn : mode.descEn}
                </p>
                <div className="pt-2">
                  <Button asChild className="gap-2">
                    <Link
                      href={
                        user
                          ? `/app/escape/${mode.roomId}?arena=${mode.arenaType}`
                          : "/demo?preset=student"
                      }
                    >
                      <Play className="h-4 w-4" />
                      <span>
                        {user
                          ? language === "bn"
                            ? "অ্যারেনা শুরু করুন"
                            : "Launch arena"
                          : language === "bn"
                          ? "ডেমো হিসেবে খেলুন"
                          : "Launch in Student Demo"}
                      </span>
                    </Link>
                  </Button>
                </div>
              </CardContent>
            </Card>
          ))}
        </div>

        <Card className="overflow-hidden">
          <CardContent className="p-6 grid grid-cols-1 lg:grid-cols-12 gap-6 items-center">
            <div className="lg:col-span-5 space-y-4">
              <h2 className="type-h2 text-foreground">
                {language === "bn" ? "রিগড ৩ডি ক্যারেক্টার প্রিভিউ" : "Inspect playable 3D characters"}
              </h2>
              <p className="text-sm text-muted-foreground">
                {language === "bn"
                  ? activeChar.loreBn
                  : activeChar.loreEn}
              </p>
              <div className="flex flex-wrap gap-2">
                {(["idle", "walk", "run", "victory"] as SharedAnimationKey[]).map((k) => (
                  <Button
                    key={k}
                    size="sm"
                    variant={anim === k ? "default" : "outline"}
                    onClick={() => setAnim(k)}
                  >
                    {k}
                  </Button>
                ))}
              </div>
              <div className="flex flex-wrap gap-2 pt-2">
                {CHARACTERS_3D.map((c, idx) => (
                  <Button
                    key={c.id}
                    size="sm"
                    variant={charIdx === idx ? "secondary" : "ghost"}
                    onClick={() => setCharIdx(idx)}
                  >
                    {language === "bn" ? c.nameBn : c.nameEn}
                  </Button>
                ))}
              </div>
              <Button asChild variant="link" className="px-0 gap-1.5">
                <Link href="/signup">
                  <span>{language === "bn" ? "অ্যাকাউন্ট খুলে খেলুন" : "Create account to unlock roster"}</span>
                  <ArrowRight className="h-4 w-4" />
                </Link>
              </Button>
            </div>
            <div className="lg:col-span-7 h-[340px] rounded-xl border border-border bg-background/60">
              <LazyCharacterStage character={activeChar} animationState={anim} heightClass="h-full" autoRotate />
            </div>
          </CardContent>
        </Card>
      </section>
    </PublicLayout>
  );
}
