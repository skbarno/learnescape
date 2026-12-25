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
import {
  WARDROBE_CATALOG,
  WardrobeSlot,
  loadWardrobeState,
  saveWardrobeState,
} from "@/lib/wardrobe";
import { AppShell } from "@/components/layout/AppShell";
import { PageHeader } from "@/components/shared/PageHeader";
import { useToast } from "@/components/shared/ToastProvider";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Progress } from "@/components/ui/progress";
import { Skeleton } from "@/components/ui/skeleton";
import { CheckCircle2, Shield, Gauge, Crosshair, Coins, Sparkles, Lock } from "lucide-react";

const LazyCharacterStage = dynamic(
  () => import("@/components/game3d/CharacterLobbyViewer").then((m) => m.CharacterLobbyViewer),
  { ssr: false, loading: () => <Skeleton className="h-[360px] w-full rounded-xl" /> }
);

const ANIMATIONS: { key: SharedAnimationKey; labelEn: string; labelBn: string }[] = [
  { key: "idle", labelEn: "Idle", labelBn: "দাঁড়ানো" },
  { key: "walk", labelEn: "Walk", labelBn: "হাঁটা" },
  { key: "run", labelEn: "Run", labelBn: "দৌড়" },
  { key: "sneak", labelEn: "Combat", labelBn: "প্রস্তুত" },
  { key: "victory", labelEn: "Victory", labelBn: "বিজয়" },
];

const SLOTS: { key: WardrobeSlot; labelBn: string; labelEn: string }[] = [
  { key: "top", labelBn: "উপরের পোশাক", labelEn: "Top" },
  { key: "bottom", labelBn: "নিচের পোশাক", labelEn: "Bottom" },
  { key: "shoes", labelBn: "জুতা", labelEn: "Shoes" },
  { key: "headwear", labelBn: "হেডওয়্যার", labelEn: "Headwear" },
  { key: "backpack", labelBn: "ব্যাগপ্যাক", labelEn: "Backpack" },
  { key: "trail", labelBn: "ট্রেইল আভা", labelEn: "Trail Glow" },
];

export function ArmoryView() {
  const { language, t } = useLanguage();
  const { user, equipCharacter, buyCharacter, updateUser } = useAuth();
  const { toast } = useToast();

  const equippedId = user?.equippedCharacterId || "aria-vanguard";
  const unlockedIds = user?.unlockedCharacterIds || ["aria-vanguard"];
  const [selectedId, setSelectedId] = useState<string>(equippedId);
  const [animState, setAnimState] = useState<SharedAnimationKey>("idle");
  const [activeSlot, setActiveSlot] = useState<WardrobeSlot>("top");
  const [wardrobe, setWardrobe] = useState(() => loadWardrobeState(user?.username));

  const selectedChar: Character3DConfig = getCharacterById(selectedId);
  const isUnlocked = unlockedIds.includes(selectedChar.id) || selectedChar.price === 0;
  const isEquipped = equippedId === selectedChar.id;

  const handleEquipOrUnlockHero = () => {
    if (isEquipped) return;
    if (isUnlocked) {
      equipCharacter(selectedChar.id);
      toast({
        title:
          language === "bn"
            ? `${selectedChar.nameBn} নির্বাচন করা হয়েছে`
            : `${selectedChar.nameEn} equipped`,
        variant: "success",
      });
      return;
    }
    if ((user?.goldCoins ?? 0) < selectedChar.price) {
      toast({
        title: language === "bn" ? "পর্যাপ্ত কয়েন নেই" : "Not enough learning coins",
        description:
          language === "bn"
            ? `এই পোশাকের জন্য আরও ${selectedChar.price - (user?.goldCoins ?? 0)} কয়েন দরকার। অধ্যায় খেলে কয়েন সংগ্রহ করো!`
            : `Earn ${selectedChar.price - (user?.goldCoins ?? 0)} more coins by clearing escape chapters.`,
      });
      return;
    }
    const ok = buyCharacter(selectedChar.id, selectedChar.price);
    if (ok) {
      toast({
        title: language === "bn" ? "নতুন ক্যারেক্টার আনলক হয়েছে!" : "Character unlocked & equipped!",
        description: language === "bn" ? selectedChar.nameBn : selectedChar.nameEn,
        variant: "success",
      });
    }
  };

  const handleCosmeticAction = (itemId: string, price: number, slot: WardrobeSlot) => {
    const owned = wardrobe.unlockedIds.includes(itemId) || price === 0;
    if (owned) {
      const nextLoadout = { ...wardrobe.loadout, [slot]: itemId };
      const next = { ...wardrobe, loadout: nextLoadout };
      setWardrobe(next);
      saveWardrobeState(user?.username, nextLoadout, next.unlockedIds);
      toast({
        title: language === "bn" ? "পোশাক পরানো হয়েছে" : "Cosmetic equipped",
        variant: "success",
      });
      return;
    }
    if ((user?.goldCoins ?? 0) < price) {
      toast({
        title: language === "bn" ? "কয়েন প্রয়োজন" : "Need more coins",
        description:
          language === "bn"
            ? "গেম ও কুইজ খেলে বিনামূল্যে কয়েন অর্জন করো।"
            : "Coins are earned strictly by learning chapters.",
      });
      return;
    }
    updateUser({ goldCoins: Math.max(0, (user?.goldCoins ?? 0) - price) });
    const nextUnlocked = [...wardrobe.unlockedIds, itemId];
    const nextLoadout = { ...wardrobe.loadout, [slot]: itemId };
    setWardrobe({ unlockedIds: nextUnlocked, loadout: nextLoadout });
    saveWardrobeState(user?.username, nextLoadout, nextUnlocked);
    toast({
      title: language === "bn" ? "নতুন স্টাইল আনলক হয়েছে!" : "Wardrobe item unlocked!",
      variant: "success",
    });
  };

  const slotItems = WARDROBE_CATALOG.filter((item) => item.slot === activeSlot);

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
          badge={language === "bn" ? "ড্রেসিং রুম ও ৬ ক্যারেক্টার" : "Wardrobe & 6 Heroes"}
          title={language === "bn" ? "ক্যারেক্টার ও পোশাক সাজাও" : "Characters & Wardrobe"}
          description={
            language === "bn"
              ? "অধ্যায় জয় করে অর্জিত কয়েন দিয়ে নতুন ক্যারেক্টার, পাঞ্জাবি, সালোয়ার-কামিজ ও ব্যাগপ্যাক আনলক করো।"
              : "Unlock heroes and cosmetic slots strictly with coins earned through learning chapters."
          }
          actions={
            <div className="inline-flex items-center gap-2 rounded-xl border border-amber-500/40 bg-amber-500/10 px-3.5 py-2 text-sm font-mono font-bold text-amber-400">
              <Coins className="h-4 w-4" />
              <span>{(user?.goldCoins ?? 0).toLocaleString()}</span>
            </div>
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
                    ? "৩৬০° দেখতে মাউস/আঙুলে ড্র্যাগ করুন"
                    : "Drag stage to inspect 360 degrees"}
                </CardDescription>
              </div>
              <div className="flex items-center gap-2">
                <Badge variant="outline">{selectedChar.rarity}</Badge>
                {isEquipped && (
                  <Badge variant="success">
                    {language === "bn" ? "সক্রিয়" : "Equipped"}
                  </Badge>
                )}
              </div>
            </CardHeader>
            <CardContent className="p-0 h-[360px] bg-background/60">
              <LazyCharacterStage
                character={selectedChar}
                animationState={animState}
                heightClass="h-full"
                autoRotate
              />
            </CardContent>
            <div className="border-t border-border bg-muted/25 px-4 py-3 flex flex-wrap gap-1.5">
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
          </Card>

          {/* Details & Wardrobe Slots */}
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

              {/* Wardrobe Quick Slot Bar */}
              <div className="space-y-2.5 pt-2 border-t border-border/60">
                <div className="text-xs font-semibold flex items-center gap-1.5">
                  <Sparkles className="h-3.5 w-3.5 text-primary" />
                  <span>{language === "bn" ? "কসমেটিক স্লট (পোশাক ও ট্রেইল)" : "Wardrobe Cosmetic Slots"}</span>
                </div>
                <div className="flex flex-wrap gap-1.5">
                  {SLOTS.map((s) => (
                    <button
                      key={s.key}
                      type="button"
                      onClick={() => setActiveSlot(s.key)}
                      className={`px-2.5 py-1 rounded-lg text-[11px] font-medium border transition-colors ${
                        activeSlot === s.key
                          ? "border-primary bg-primary/15 text-primary"
                          : "border-border text-muted-foreground hover:text-foreground"
                      }`}
                    >
                      {language === "bn" ? s.labelBn : s.labelEn}
                    </button>
                  ))}
                </div>
                <div className="space-y-1.5">
                  {slotItems.map((item) => {
                    const owned = wardrobe.unlockedIds.includes(item.id) || item.priceCoins === 0;
                    const eq = wardrobe.loadout[item.slot] === item.id;
                    return (
                      <div
                        key={item.id}
                        className="flex items-center justify-between gap-2 rounded-lg border border-border bg-muted/20 px-3 py-2 text-xs"
                      >
                        <div className="flex items-center gap-2 min-w-0">
                          <span
                            className="h-3.5 w-3.5 rounded-full border border-white/30 shrink-0"
                            style={{ backgroundColor: item.swatchHex }}
                          />
                          <span className="truncate font-medium">
                            {language === "bn" ? item.nameBn : item.nameEn}
                          </span>
                        </div>
                        <Button
                          type="button"
                          size="sm"
                          variant={eq ? "secondary" : "outline"}
                          className="h-7 px-2.5 text-[11px]"
                          disabled={eq}
                          onClick={() => handleCosmeticAction(item.id, item.priceCoins, item.slot)}
                        >
                          {eq
                            ? language === "bn"
                              ? "সক্রিয়"
                              : "Equipped"
                            : owned
                            ? language === "bn"
                              ? "পরুন"
                              : "Wear"
                            : `${item.priceCoins} কয়েন`}
                        </Button>
                      </div>
                    );
                  })}
                </div>
              </div>
            </CardContent>

            <div className="border-t border-border p-6">
              <Button
                size="lg"
                onClick={handleEquipOrUnlockHero}
                disabled={isEquipped}
                variant={isEquipped ? "secondary" : "default"}
                className="w-full gap-2"
              >
                {isEquipped ? (
                  <>
                    <CheckCircle2 className="h-4 w-4 text-primary" />
                    <span>{language === "bn" ? "বর্তমানে সক্রিয়" : "Currently Equipped"}</span>
                  </>
                ) : isUnlocked ? (
                  <>
                    <Shield className="h-4 w-4" />
                    <span>{language === "bn" ? "ক্যারেক্টার ব্যবহার করুন" : "Equip Hero"}</span>
                  </>
                ) : (
                  <>
                    <Coins className="h-4 w-4" />
                    <span>
                      {language === "bn"
                        ? `${selectedChar.price} কয়েনে আনলক করুন`
                        : `Unlock for ${selectedChar.price} Coins`}
                    </span>
                  </>
                )}
              </Button>
            </div>
          </Card>
        </div>

        {/* 6 Characters Selector Grid */}
        <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-3">
          {CHARACTERS_3D.map((c) => {
            const active = c.id === selectedChar.id;
            const isCur = equippedId === c.id;
            const unlocked = unlockedIds.includes(c.id) || c.price === 0;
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
                  <span className="text-sm font-semibold text-foreground flex items-center gap-1.5">
                    <span
                      className="h-2.5 w-2.5 rounded-full"
                      style={{ backgroundColor: c.accentHex }}
                    />
                    <span>{language === "bn" ? c.nameBn : c.nameEn}</span>
                  </span>
                  {isCur ? (
                    <Badge variant="success">{language === "bn" ? "সক্রিয়" : "Equipped"}</Badge>
                  ) : !unlocked ? (
                    <Badge variant="outline" className="gap-1 text-[10px]">
                      <Lock className="h-2.5 w-2.5" />
                      {c.price}
                    </Badge>
                  ) : null}
                </div>
                <div className="text-xs text-muted-foreground">
                  {language === "bn" ? c.titleBn : c.titleEn}
                </div>
              </button>
            );
          })}
        </div>
      </div>
    </AppShell>
  );
}
