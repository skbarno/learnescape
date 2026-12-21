"use client";

import React, { useState } from "react";
import dynamic from "next/dynamic";
import { useLanguage } from "@/lib/language-context";
import { useAuth } from "@/lib/auth-context";
import {
  CHARACTERS_3D,
  Character3DConfig,
  SharedAnimationKey,
  getCharacterById,
} from "@/lib/characters";
import { AppShell } from "@/components/layout/AppShell";
import { PageHeader } from "@/components/shared/PageHeader";
import { useToast } from "@/components/shared/ToastProvider";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Progress } from "@/components/ui/progress";
import { Skeleton } from "@/components/ui/skeleton";
import { CheckCircle2, Coins, Lock, Shield, Gauge, Crosshair } from "lucide-react";

const LazyCharacterStage = dynamic(
  () => import("@/components/game3d/CharacterLobbyViewer").then((m) => m.CharacterLobbyViewer),
  { ssr: false, loading: () => <Skeleton className="h-[360px] w-full rounded-xl" /> }
);

const ANIMATIONS: { key: SharedAnimationKey; labelEn: string; labelBn: string }[] = [
  { key: "idle", labelEn: "Idle", labelBn: "স্ট্যান্ড" },
  { key: "walk", labelEn: "Walk", labelBn: "হাঁটা" },
  { key: "run", labelEn: "Run", labelBn: "দৌড়" },
  { key: "sneak", labelEn: "Combat", labelBn: "কমব্যাট" },
  { key: "victory", labelEn: "Victory", labelBn: "বিজয়" },
];

export function ArmoryView() {
  const { language, t } = useLanguage();
  const { user, buyCharacter, equipCharacter } = useAuth();
  const { toast } = useToast();

  const equippedId = user?.equippedCharacterId || "aria-vanguard";
  const [selectedId, setSelectedId] = useState<string>(equippedId);
  const [animState, setAnimState] = useState<SharedAnimationKey>("idle");

  const selectedChar: Character3DConfig = getCharacterById(selectedId);
  const unlockedIds = user?.unlockedCharacterIds || ["aria-vanguard"];
  const isUnlocked = unlockedIds.includes(selectedChar.id);
  const isEquipped = equippedId === selectedChar.id;
  const userCoins = user?.goldCoins ?? 0;

  const handleAction = () => {
    if (isEquipped) return;
    if (isUnlocked) {
      equipCharacter(selectedChar.id);
      toast({
        title:
          language === "bn"
            ? `${selectedChar.nameBn} ইকুইপ করা হয়েছে`
            : `${selectedChar.nameEn} equipped`,
        variant: "success",
      });
      return;
    }

    if (userCoins < selectedChar.price) {
      toast({
        title:
          language === "bn"
            ? `আরও ${selectedChar.price - userCoins} কয়েন প্রয়োজন`
            : `Need ${selectedChar.price - userCoins} more Coins`,
        description:
          language === "bn"
            ? "ম্যাচ খেলে কয়েন সংগ্রহ করুন।"
            : "Complete 3D chapter missions to earn more coins.",
        variant: "error",
      });
      return;
    }

    const ok = buyCharacter(selectedChar.id, selectedChar.price);
    if (ok) {
      toast({
        title:
          language === "bn"
            ? `${selectedChar.nameBn} আনলক ও ইকুইপ সম্পন্ন`
            : `Unlocked and equipped ${selectedChar.nameEn}`,
        variant: "success",
      });
    }
  };

  return (
    <AppShell
      allowedRoles={["student"]}
      breadcrumbs={[
        { label: t("sidebar.dashboard"), href: "/app" },
        { label: t("sidebar.characters") },
      ]}
    >
      <div className="mx-auto max-w-7xl px-4 py-6 sm:px-6 lg:px-8 space-y-6">
        <PageHeader
          badge={language === "bn" ? "৩ডি ক্যারেক্টার ভল্ট" : "Character Vault"}
          title={language === "bn" ? "ক্যারেক্টার সংগ্রহ ও প্রিভিউ" : "Character Vault"}
          description={
            language === "bn"
              ? "কয়েন দিয়ে ৩ডি ক্যারেক্টার আনলক ও ইকুইপ করুন।"
              : "Inspect rigged 3D heroes, unlock with coins, and equip for matches."
          }
          actions={
            <Card className="px-4 py-2 flex items-center gap-2">
              <Coins className="h-4 w-4 text-amber-500" />
              <span className="text-sm font-mono font-semibold text-foreground">
                {userCoins.toLocaleString()} {t("ui.coins")}
              </span>
            </Card>
          }
        />

        <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
          {/* 3D Stage */}
          <Card className="lg:col-span-7 overflow-hidden">
            <CardHeader className="flex flex-row items-center justify-between border-b border-border py-4">
              <div>
                <CardTitle className="text-base">
                  {language === "bn" ? selectedChar.nameBn : selectedChar.nameEn}
                </CardTitle>
                <CardDescription className="text-xs">
                  {language === "bn"
                    ? "৩৬০° দেখতে ড্র্যাগ করুন"
                    : "Drag stage to inspect 360 degrees"}
                </CardDescription>
              </div>
              <div className="flex items-center gap-2">
                <Badge variant="outline">{selectedChar.rarity}</Badge>
                {isEquipped && (
                  <Badge variant="success">
                    {language === "bn" ? "সজ্জিত" : "Equipped"}
                  </Badge>
                )}
              </div>
            </CardHeader>
            <CardContent className="p-0 h-[360px] bg-background/60">
              <LazyCharacterStage character={selectedChar} animationState={animState} heightClass="h-full" autoRotate />
            </CardContent>
            <div className="border-t border-border bg-muted/25 px-4 py-3 flex flex-wrap items-center justify-between gap-2">
              <div className="flex flex-wrap gap-1.5">
                {ANIMATIONS.map((a) => (
                  <Button
                    key={a.key}
                    size="sm"
                    variant={animState === a.key ? "default" : "outline"}
                    onClick={() => setAnimState(a.key)}
                    className="h-7 px-2.5 text-xs"
                  >
                    {language === "bn" ? a.labelBn : a.labelEn}
                  </Button>
                ))}
              </div>
              <span className="text-xs font-mono text-amber-500">
                +{selectedChar.bonusCoinPct}% {language === "bn" ? "কয়েন বোনাস" : "Coin Bonus"}
              </span>
            </div>
          </Card>

          {/* Details & Action */}
          <Card className="lg:col-span-5 flex flex-col justify-between">
            <CardContent className="p-6 space-y-5">
              <div>
                <Badge variant="secondary" className="mb-2">
                  {language === "bn" ? selectedChar.titleBn : selectedChar.titleEn}
                </Badge>
                <h2 className="type-h2 text-foreground">
                  {language === "bn" ? selectedChar.nameBn : selectedChar.nameEn}
                </h2>
                <p className="text-sm text-muted-foreground mt-1.5 leading-relaxed">
                  {language === "bn" ? selectedChar.loreBn : selectedChar.loreEn}
                </p>
              </div>

              <div className="rounded-xl border border-border bg-muted/30 p-3.5 space-y-1">
                <div className="text-xs font-semibold text-foreground">
                  {language === "bn" ? "বিশেষ ক্ষমতা" : "Character Trait"}
                </div>
                <p className="text-xs text-muted-foreground">
                  {language === "bn" ? selectedChar.abilityBn : selectedChar.abilityEn}
                </p>
              </div>

              <div className="space-y-3 text-xs">
                <div>
                  <div className="flex items-center justify-between mb-1">
                    <span className="flex items-center gap-1.5 text-muted-foreground">
                      <Gauge className="h-3.5 w-3.5" />
                      {language === "bn" ? "গতি" : "Mobility Rating"}
                    </span>
                    <span className="font-mono font-semibold">{selectedChar.speedStat} / 100</span>
                  </div>
                  <Progress value={selectedChar.speedStat} className="h-2" />
                </div>

                <div>
                  <div className="flex items-center justify-between mb-1">
                    <span className="flex items-center gap-1.5 text-muted-foreground">
                      <Crosshair className="h-3.5 w-3.5" />
                      {language === "bn" ? "লক্ষ্যস্থিরতা" : "Focus Stability"}
                    </span>
                    <span className="font-mono font-semibold">{selectedChar.focusStat} / 100</span>
                  </div>
                  <Progress value={selectedChar.focusStat} className="h-2" />
                </div>
              </div>
            </CardContent>

            <div className="border-t border-border p-6">
              <Button
                size="lg"
                onClick={handleAction}
                disabled={isEquipped}
                variant={isEquipped ? "secondary" : "default"}
                className="w-full gap-2"
              >
                {isEquipped ? (
                  <>
                    <CheckCircle2 className="h-4 w-4 text-primary" />
                    <span>{language === "bn" ? "বর্তমানে সজ্জিত" : "Currently Equipped"}</span>
                  </>
                ) : isUnlocked ? (
                  <>
                    <Shield className="h-4 w-4" />
                    <span>{language === "bn" ? "ইকুইপ করুন" : "Equip Character"}</span>
                  </>
                ) : (
                  <>
                    <Lock className="h-4 w-4" />
                    <span>
                      {language === "bn"
                        ? `আনলক করুন (${selectedChar.price} কয়েন)`
                        : `Unlock (${selectedChar.price} Coins)`}
                    </span>
                  </>
                )}
              </Button>
            </div>
          </Card>
        </div>

        {/* Selector Grid */}
        <div className="grid grid-cols-1 gap-3 sm:grid-cols-3">
          {CHARACTERS_3D.map((c) => {
            const active = c.id === selectedChar.id;
            const owned = unlockedIds.includes(c.id);
            const isCur = equippedId === c.id;
            return (
              <button
                key={c.id}
                type="button"
                onClick={() => setSelectedId(c.id)}
                className={`rounded-xl border p-4 text-left transition-colors ${
                  active
                    ? "border-primary bg-primary/10"
                    : "border-border bg-card hover:bg-muted/50"
                }`}
              >
                <div className="flex items-center justify-between mb-1">
                  <span className="text-sm font-semibold text-foreground">
                    {language === "bn" ? c.nameBn : c.nameEn}
                  </span>
                  {isCur ? (
                    <Badge variant="success">
                      {language === "bn" ? "সজ্জিত" : "Equipped"}
                    </Badge>
                  ) : owned ? (
                    <Badge variant="secondary">
                      {language === "bn" ? "সংগ্রহে" : "Owned"}
                    </Badge>
                  ) : (
                    <Badge variant="outline" className="font-mono text-amber-500">
                      {c.price}
                    </Badge>
                  )}
                </div>
                <div className="text-xs text-muted-foreground">
                  {c.rarity} &middot; +{c.bonusCoinPct}% {language === "bn" ? "বোনাস" : "Coin Bonus"}
                </div>
              </button>
            );
          })}
        </div>
      </div>
    </AppShell>
  );
}
