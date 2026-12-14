"use client";

import React, { useState } from "react";
import Link from "next/link";
import { useLanguage } from "@/lib/language-context";
import { useAuth } from "@/lib/auth-context";
import {
  CHARACTERS_3D,
  Character3DConfig,
  SharedAnimationKey,
  getCharacterById,
} from "@/lib/characters";
import { CharacterLobbyViewer } from "@/components/game3d/CharacterLobbyViewer";
import { Navbar } from "@/components/layout/Navbar";
import { Footer } from "@/components/layout/Footer";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import {
  Card,
  CardContent,
  CardDescription,
  CardFooter,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { Progress } from "@/components/ui/progress";
import { Separator } from "@/components/ui/separator";
import {
  Coins,
  Shield,
  CheckCircle2,
  Lock,
  ArrowLeft,
  Gauge,
  Target,
  Award,
} from "lucide-react";

const ANIM_BUTTONS: { key: SharedAnimationKey; label: string }[] = [
  { key: "idle", label: "Idle" },
  { key: "walk", label: "Walk" },
  { key: "run", label: "Run" },
  { key: "sneak", label: "Combat" },
  { key: "victory", label: "Victory" },
];

export default function ArmoryPage() {
  const { language } = useLanguage();
  const { user, buyCharacter, equipCharacter } = useAuth();
  const equippedId = user?.equippedCharacterId || "aria-vanguard";
  const [selectedId, setSelectedId] = useState<string>(equippedId);
  const [animState, setAnimState] = useState<SharedAnimationKey>("idle");
  const [toastMsg, setToastMsg] = useState<string | null>(null);

  const selectedChar: Character3DConfig = getCharacterById(selectedId);
  const unlockedIds = user?.unlockedCharacterIds || ["aria-vanguard"];
  const isUnlocked = unlockedIds.includes(selectedChar.id);
  const isEquipped = equippedId === selectedChar.id;
  const userCoins = user?.goldCoins ?? 0;

  const showToast = (msg: string) => {
    setToastMsg(msg);
    setTimeout(() => setToastMsg(null), 2600);
  };

  const handleAction = () => {
    if (isEquipped) return;
    if (isUnlocked) {
      equipCharacter(selectedChar.id);
      showToast(
        language === "bn"
          ? `${selectedChar.nameBn} ক্যারেক্টার ইকুইপ করা হয়েছে!`
          : `${selectedChar.nameEn} equipped.`
      );
      return;
    }

    if (userCoins < selectedChar.price) {
      showToast(
        language === "bn"
          ? `আরও ${selectedChar.price - userCoins} গোল্ড কয়েন প্রয়োজন।`
          : `You need ${selectedChar.price - userCoins} more Gold Coins.`
      );
      return;
    }

    const ok = buyCharacter(selectedChar.id, selectedChar.price);
    if (ok) {
      showToast(
        language === "bn"
          ? `${selectedChar.nameBn} আনলক ও ইকুইপ করা হয়েছে!`
          : `Unlocked and equipped ${selectedChar.nameEn}.`
      );
    }
  };

  return (
    <div className="min-h-screen flex flex-col bg-background text-foreground">
      <Navbar />

      <main className="flex-1 max-w-7xl w-full mx-auto px-4 sm:px-6 lg:px-8 py-8 space-y-6">
        {/* Header */}
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div className="flex items-center gap-3">
            <Button variant="outline" size="icon" asChild>
              <Link href="/app">
                <ArrowLeft className="w-4 h-4" />
              </Link>
            </Button>
            <div>
              <h1 className="text-2xl font-bold tracking-tight text-foreground">
                {language === "bn" ? "ক্যারেক্টার ভল্ট" : "Character Vault"}
              </h1>
              <p className="text-xs text-muted-foreground">
                {language === "bn"
                  ? "গোল্ড কয়েন দিয়ে নতুন ৩ডি ক্যারেক্টার আনলক ও ইকুইপ করুন"
                  : "Preview rigged 3D characters, unlock with Gold Coins, and equip for matches."}
              </p>
            </div>
          </div>

          <Card className="px-4 py-2.5 flex items-center gap-2.5">
            <Coins className="w-4 h-4 text-amber-500" />
            <div>
              <div className="text-[10px] uppercase tracking-wider text-muted-foreground">
                Balance
              </div>
              <div className="text-sm font-bold font-mono text-foreground">
                {userCoins.toLocaleString()} Coins
              </div>
            </div>
          </Card>
        </div>

        {toastMsg && (
          <div className="p-3 rounded-lg border border-emerald-500/30 bg-emerald-500/10 text-emerald-500 text-xs font-medium text-center">
            {toastMsg}
          </div>
        )}

        {/* Main 3D Stage + Character Details */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-stretch">
          <Card className="lg:col-span-7 overflow-hidden flex flex-col justify-between">
            <CardHeader className="flex flex-row items-center justify-between border-b border-border py-4 px-6">
              <div>
                <CardTitle className="text-base">
                  {language === "bn" ? selectedChar.nameBn : selectedChar.nameEn}
                </CardTitle>
                <CardDescription className="text-xs mt-0.5">
                  Drag stage horizontally to inspect 360°
                </CardDescription>
              </div>
              <div className="flex items-center gap-2">
                <Badge variant="secondary">{selectedChar.rarity}</Badge>
                {isEquipped && (
                  <Badge variant="success" className="gap-1">
                    <CheckCircle2 className="w-3 h-3" />
                    Equipped
                  </Badge>
                )}
              </div>
            </CardHeader>

            <div className="bg-gradient-to-b from-zinc-900/60 to-zinc-950/90">
              <CharacterLobbyViewer
                character={selectedChar}
                animationState={animState}
                heightClass="h-[460px] sm:h-[500px]"
              />
            </div>

            <CardFooter className="border-t border-border p-4 flex flex-wrap items-center justify-between gap-2">
              <div className="flex flex-wrap gap-1.5">
                {ANIM_BUTTONS.map((b) => (
                  <Button
                    key={b.key}
                    size="sm"
                    variant={animState === b.key ? "default" : "outline"}
                    onClick={() => setAnimState(b.key)}
                  >
                    {b.label}
                  </Button>
                ))}
              </div>
              <span className="text-xs font-mono text-amber-500 font-semibold">
                +{selectedChar.bonusCoinPct}% Coin Bonus
              </span>
            </CardFooter>
          </Card>

          <Card className="lg:col-span-5 flex flex-col justify-between">
            <CardHeader>
              <Badge variant="outline" className="w-fit mb-2">
                {language === "bn" ? selectedChar.titleBn : selectedChar.titleEn}
              </Badge>
              <CardTitle className="text-2xl">
                {language === "bn" ? selectedChar.nameBn : selectedChar.nameEn}
              </CardTitle>
              <CardDescription className="leading-relaxed pt-1">
                {language === "bn" ? selectedChar.loreBn : selectedChar.loreEn}
              </CardDescription>
            </CardHeader>

            <CardContent className="space-y-6">
              <div className="p-4 rounded-lg border border-border bg-secondary/40 space-y-1">
                <div className="text-xs font-semibold text-foreground">
                  {language === "bn" ? "বিশেষ সুবিধা" : "Character Trait"}
                </div>
                <p className="text-xs text-muted-foreground leading-relaxed">
                  {language === "bn" ? selectedChar.abilityBn : selectedChar.abilityEn}
                </p>
              </div>

              <div className="space-y-4">
                <div className="space-y-1.5">
                  <div className="flex justify-between text-xs">
                    <span className="text-muted-foreground flex items-center gap-1.5">
                      <Gauge className="w-3.5 h-3.5" />
                      Mobility Rating
                    </span>
                    <span className="font-mono font-medium">{selectedChar.speedStat} / 100</span>
                  </div>
                  <Progress value={selectedChar.speedStat} />
                </div>

                <div className="space-y-1.5">
                  <div className="flex justify-between text-xs">
                    <span className="text-muted-foreground flex items-center gap-1.5">
                      <Target className="w-3.5 h-3.5" />
                      Aim Stability
                    </span>
                    <span className="font-mono font-medium">{selectedChar.focusStat} / 100</span>
                  </div>
                  <Progress value={selectedChar.focusStat} />
                </div>

                <div className="flex items-center justify-between text-xs pt-1">
                  <span className="text-muted-foreground flex items-center gap-1.5">
                    <Award className="w-3.5 h-3.5 text-amber-500" />
                    Match Coin Multiplier
                  </span>
                  <span className="font-mono font-semibold text-amber-500">
                    +{selectedChar.bonusCoinPct}%
                  </span>
                </div>
              </div>
            </CardContent>

            <Separator />

            <CardFooter className="p-6 flex-col items-stretch gap-3">
              {!isUnlocked && (
                <div className="flex items-center justify-between text-xs">
                  <span className="text-muted-foreground">Unlock Price:</span>
                  <span className="font-mono font-bold text-amber-500 flex items-center gap-1">
                    <Coins className="w-3.5 h-3.5" />
                    {selectedChar.price.toLocaleString()} Coins
                  </span>
                </div>
              )}

              <Button
                size="lg"
                onClick={handleAction}
                disabled={isEquipped}
                variant={isEquipped ? "secondary" : "default"}
                className="w-full"
              >
                {isEquipped ? (
                  <>
                    <CheckCircle2 className="w-4 h-4 text-emerald-500" />
                    <span>Currently Equipped</span>
                  </>
                ) : isUnlocked ? (
                  <>
                    <Shield className="w-4 h-4" />
                    <span>Equip Character</span>
                  </>
                ) : (
                  <>
                    <Lock className="w-4 h-4" />
                    <span>Unlock for {selectedChar.price.toLocaleString()} Gold Coins</span>
                  </>
                )}
              </Button>
            </CardFooter>
          </Card>
        </div>

        {/* Character Roster Strip */}
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
          {CHARACTERS_3D.map((c) => {
            const owned = unlockedIds.includes(c.id);
            const eq = equippedId === c.id;
            const active = selectedId === c.id;

            return (
              <button
                key={c.id}
                onClick={() => setSelectedId(c.id)}
                className={`text-left p-4 rounded-xl border transition-colors ${
                  active
                    ? "border-primary bg-secondary"
                    : "border-border bg-card hover:bg-secondary/50"
                }`}
              >
                <div className="flex items-center justify-between mb-2">
                  <span
                    className="w-3 h-3 rounded-full"
                    style={{ backgroundColor: c.accentHex }}
                  />
                  {eq ? (
                    <Badge variant="success">Equipped</Badge>
                  ) : owned ? (
                    <Badge variant="secondary">Owned</Badge>
                  ) : (
                    <Badge variant="warning" className="gap-1">
                      <Coins className="w-3 h-3" />
                      {c.price}
                    </Badge>
                  )}
                </div>
                <div className="text-sm font-semibold text-foreground">
                  {language === "bn" ? c.nameBn : c.nameEn}
                </div>
                <div className="text-xs text-muted-foreground mt-0.5">
                  {c.rarity} &middot; +{c.bonusCoinPct}% Coin Bonus
                </div>
              </button>
            );
          })}
        </div>
      </main>

      <Footer />
    </div>
  );
}
