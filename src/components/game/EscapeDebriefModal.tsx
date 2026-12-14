"use client";

import React from "react";
import Link from "next/link";
import { useLanguage } from "@/lib/language-context";
import { useAuth } from "@/lib/auth-context";
import { getCharacterById } from "@/lib/characters";
import { ScholarCard } from "@/components/profile/ScholarCard";
import { Card, CardContent, CardHeader, CardTitle, CardFooter } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import {
  Trophy,
  CheckCircle2,
  Clock,
  Zap,
  Coins,
  Home,
  RotateCcw,
  Shield,
} from "lucide-react";

interface DebriefProps {
  timeElapsedSeconds: number;
  xpEarned: number;
  coinsEarned: number;
  chapterTitleEn: string;
  chapterTitleBn: string;
  onPlayAgain: () => void;
}

export const EscapeDebriefModal: React.FC<DebriefProps> = ({
  timeElapsedSeconds,
  xpEarned,
  coinsEarned,
  chapterTitleEn,
  chapterTitleBn,
  onPlayAgain,
}) => {
  const { language } = useLanguage();
  const { user } = useAuth();
  const equippedChar = getCharacterById(user?.equippedCharacterId);

  const minutes = Math.floor(timeElapsedSeconds / 60);
  const seconds = timeElapsedSeconds % 60;
  const timeFormatted = `${minutes}m ${seconds < 10 ? "0" : ""}${seconds}s`;

  return (
    <div className="fixed inset-0 z-50 bg-black/75 backdrop-blur-sm flex items-center justify-center p-4 overflow-y-auto">
      <Card className="w-full max-w-2xl">
        <CardHeader className="text-center space-y-2 pb-4">
          <div className="w-12 h-12 rounded-xl bg-secondary text-amber-500 mx-auto flex items-center justify-center">
            <Trophy className="w-6 h-6" />
          </div>
          <div className="text-xs font-mono uppercase tracking-wider text-emerald-500 font-semibold">
            {language === "bn" ? "মিশন সম্পন্ন!" : "Match Completed"}
          </div>
          <CardTitle className="text-2xl">
            {language === "bn" ? chapterTitleBn : chapterTitleEn}
          </CardTitle>
          <p className="text-xs text-muted-foreground">
            {equippedChar.nameEn} (+{equippedChar.bonusCoinPct}% Coin Bonus)
          </p>
        </CardHeader>

        <CardContent className="space-y-6">
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
            <div className="p-3 rounded-lg border border-border bg-secondary/30 text-center">
              <Clock className="w-4 h-4 text-muted-foreground mx-auto mb-1" />
              <div className="text-[11px] text-muted-foreground">Time</div>
              <div className="text-sm font-semibold font-mono">{timeFormatted}</div>
            </div>

            <div className="p-3 rounded-lg border border-amber-500/30 bg-amber-500/10 text-center">
              <Coins className="w-4 h-4 text-amber-500 mx-auto mb-1" />
              <div className="text-[11px] text-muted-foreground">Coins</div>
              <div className="text-sm font-bold text-amber-500 font-mono">+{coinsEarned}</div>
            </div>

            <div className="p-3 rounded-lg border border-border bg-secondary/30 text-center">
              <Zap className="w-4 h-4 text-emerald-500 mx-auto mb-1" />
              <div className="text-[11px] text-muted-foreground">XP</div>
              <div className="text-sm font-semibold font-mono">+{xpEarned}</div>
            </div>

            <div className="p-3 rounded-lg border border-border bg-secondary/30 text-center">
              <CheckCircle2 className="w-4 h-4 text-emerald-500 mx-auto mb-1" />
              <div className="text-[11px] text-muted-foreground">Mastery</div>
              <div className="text-sm font-semibold font-mono">100%</div>
            </div>
          </div>

          {user && <ScholarCard user={user} compact={true} />}
        </CardContent>

        <CardFooter className="flex flex-col sm:flex-row items-center justify-between gap-3 border-t border-border p-6">
          <Button variant="outline" onClick={onPlayAgain} className="w-full sm:w-auto gap-1.5">
            <RotateCcw className="w-4 h-4" />
            <span>{language === "bn" ? "পুনরায় খেলুন" : "Play Again"}</span>
          </Button>

          <div className="flex flex-wrap gap-2 w-full sm:w-auto">
            <Button variant="secondary" asChild className="flex-1 sm:flex-initial">
              <Link href="/app/armory" className="gap-1.5">
                <Shield className="w-4 h-4" />
                <span>Character Vault</span>
              </Link>
            </Button>
            <Button asChild className="flex-1 sm:flex-initial">
              <Link href="/app" className="gap-1.5">
                <Home className="w-4 h-4" />
                <span>Dashboard</span>
              </Link>
            </Button>
          </div>
        </CardFooter>
      </Card>
    </div>
  );
};
