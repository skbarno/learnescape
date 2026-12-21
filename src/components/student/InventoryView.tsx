"use client";

import React from "react";
import Link from "next/link";
import { useLanguage } from "@/lib/language-context";
import { useAuth } from "@/lib/auth-context";
import { CHARACTERS_3D } from "@/lib/characters";
import { AppShell } from "@/components/layout/AppShell";
import { PageHeader } from "@/components/shared/PageHeader";
import { Card, CardContent } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Shield, Award, Coins, CheckCircle2, Lock } from "lucide-react";

export function InventoryView() {
  const { language, t } = useLanguage();
  const { user, equipCharacter } = useAuth();

  const unlockedIds = user?.unlockedCharacterIds || ["aria-vanguard"];
  const equippedId = user?.equippedCharacterId || "aria-vanguard";

  return (
    <AppShell
      allowedRoles={["student"]}
      breadcrumbs={[
        { label: t("sidebar.dashboard"), href: "/app" },
        { label: t("sidebar.inventory") },
      ]}
    >
      <div className="mx-auto max-w-6xl px-4 py-6 sm:px-6 lg:px-8 space-y-6">
        <PageHeader
          badge={language === "bn" ? "সংগ্রহ" : "Locker"}
          title={language === "bn" ? "ক্যারেক্টার ও অর্জন ইনভেন্টরি" : "Inventory & Unlocks"}
          description={
            language === "bn"
              ? "আপনার আনলক করা ক্যারেক্টার এবং অর্জিত র‍্যাংক ব্যাজসমূহ দেখুন।"
              : "Manage unlocked heroes, coin multipliers, and your active scholar rank badges."
          }
          actions={
            <Button asChild variant="outline">
              <Link href="/app/armory">
                {language === "bn" ? "নতুন ক্যারেক্টার আনলক করুন" : "Open Character Vault"}
              </Link>
            </Button>
          }
        />

        <div className="grid grid-cols-1 gap-4 md:grid-cols-3">
          {CHARACTERS_3D.map((char) => {
            const owned = unlockedIds.includes(char.id);
            const equipped = equippedId === char.id;
            return (
              <Card key={char.id} className={equipped ? "border-primary" : undefined}>
                <CardContent className="p-5 space-y-4">
                  <div className="flex items-center justify-between">
                    <Badge variant={owned ? "success" : "outline"}>
                      {owned
                        ? language === "bn"
                          ? "আনলক করা"
                          : "Owned"
                        : language === "bn"
                        ? "লক করা"
                        : "Locked"}
                    </Badge>
                    <span className="text-xs font-mono text-amber-500 flex items-center gap-1">
                      <Coins className="h-3.5 w-3.5" />+{char.bonusCoinPct}%
                    </span>
                  </div>
                  <div>
                    <h2 className="text-base font-semibold text-foreground">
                      {language === "bn" ? char.nameBn : char.nameEn}
                    </h2>
                    <p className="text-xs text-muted-foreground mt-1">
                      {language === "bn" ? char.abilityBn : char.abilityEn}
                    </p>
                  </div>
                  {owned ? (
                    <Button
                      size="sm"
                      variant={equipped ? "secondary" : "default"}
                      disabled={equipped}
                      onClick={() => equipCharacter(char.id)}
                      className="w-full gap-1.5"
                    >
                      {equipped ? (
                        <>
                          <CheckCircle2 className="h-3.5 w-3.5 text-primary" />
                          <span>{language === "bn" ? "বর্তমানে সজ্জিত" : "Equipped"}</span>
                        </>
                      ) : (
                        <>
                          <Shield className="h-3.5 w-3.5" />
                          <span>{language === "bn" ? "ইকুইপ করুন" : "Equip Hero"}</span>
                        </>
                      )}
                    </Button>
                  ) : (
                    <Button asChild size="sm" variant="outline" className="w-full gap-1.5">
                      <Link href="/app/armory">
                        <Lock className="h-3.5 w-3.5" />
                        <span>{char.price} Coins</span>
                      </Link>
                    </Button>
                  )}
                </CardContent>
              </Card>
            );
          })}
        </div>

        <Card>
          <CardContent className="p-5 flex items-center justify-between gap-4">
            <div className="flex items-center gap-3">
              <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-primary/15 text-primary">
                <Award className="h-5 w-5" />
              </div>
              <div>
                <div className="text-sm font-semibold text-foreground">
                  {language === "bn" ? "বর্তমান র‍্যাংক টিয়ার" : "Active Rank Tier"}: {user?.rankTier}
                </div>
                <div className="text-xs text-muted-foreground">
                  {(user?.xpPoints ?? 0).toLocaleString()} XP &middot; {user?.streakDays ?? 0}d streak
                </div>
              </div>
            </div>
            <Badge variant="secondary">{user?.academicLevel}</Badge>
          </CardContent>
        </Card>
      </div>
    </AppShell>
  );
}
