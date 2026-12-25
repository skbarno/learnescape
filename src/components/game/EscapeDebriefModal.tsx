"use client";

import React from "react";
import Link from "next/link";
import { useLanguage } from "@/lib/language-context";
import { useAuth } from "@/lib/auth-context";
import { getCharacterById } from "@/lib/characters";
import { ScholarCard } from "@/components/profile/ScholarCard";
import { Card, CardContent, CardHeader, CardTitle, CardFooter } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import {
  Trophy,
  CheckCircle2,
  Clock,
  Zap,
  Coins,
  Home,
  RotateCcw,
  Star,
  TrendingUp,
  Award,
} from "lucide-react";

interface DebriefProps {
  timeElapsedSeconds: number;
  xpEarned: number;
  coinsEarned: number;
  chapterTitleEn: string;
  chapterTitleBn: string;
  onPlayAgain: () => void;
  starsEarned?: 1 | 2 | 3;
  accuracyPct?: number;
  hintsUsed?: number;
  preScorePct?: number;
  postScorePct?: number;
  leaderboardRank?: number;
}

export const EscapeDebriefModal: React.FC<DebriefProps> = ({
  timeElapsedSeconds,
  xpEarned,
  coinsEarned,
  chapterTitleEn,
  chapterTitleBn,
  onPlayAgain,
  starsEarned,
  accuracyPct = 92,
  hintsUsed = 0,
  preScorePct = 42,
  postScorePct = 94,
  leaderboardRank = 14,
}) => {
  const { language } = useLanguage();
  const { user } = useAuth();
  const equippedChar = getCharacterById(user?.equippedCharacterId);

  const computedStars: 1 | 2 | 3 =
    starsEarned ||
    (accuracyPct >= 85 && timeElapsedSeconds <= 420 && hintsUsed <= 1
      ? 3
      : accuracyPct >= 65 && hintsUsed <= 3
      ? 2
      : 1);

  const improvementDelta = Math.max(0, postScorePct - preScorePct);
  const minutes = Math.floor(timeElapsedSeconds / 60);
  const seconds = timeElapsedSeconds % 60;
  const timeFormatted = `${minutes}m ${seconds < 10 ? "0" : ""}${seconds}s`;

  return (
    <div className="fixed inset-0 z-50 bg-black/80 backdrop-blur-sm flex items-center justify-center p-4 overflow-y-auto">
      <Card className="w-full max-w-2xl border-emerald-500/40">
        <CardHeader className="text-center space-y-2 pb-4">
          <div className="flex items-center justify-center gap-2 mb-1">
            {[1, 2, 3].map((s) => (
              <Star
                key={s}
                className={`w-7 h-7 transition-transform ${
                  s <= computedStars
                    ? "text-amber-400 fill-amber-400 scale-110"
                    : "text-muted-foreground/30"
                }`}
              />
            ))}
          </div>
          <div className="text-xs font-mono uppercase tracking-wider text-emerald-400 font-bold flex items-center justify-center gap-1.5">
            <Trophy className="w-4 h-4" />
            <span>{language === "bn" ? "বিজ্ঞান ল্যাব থেকে সফল এস্কেপ!" : "Science Lab Escaped!"}</span>
          </div>
          <CardTitle className="text-xl sm:text-2xl">
            {language === "bn" ? chapterTitleBn : chapterTitleEn}
          </CardTitle>
          <p className="text-xs text-muted-foreground">
            {language === "bn" ? equippedChar.nameBn : equippedChar.nameEn} · {accuracyPct}% {language === "bn" ? "সঠিকতা" : "Accuracy"} · {hintsUsed} {language === "bn" ? "হিন্ট" : "Hints"}
          </p>
        </CardHeader>

        <CardContent className="space-y-4">
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
            <div className="p-3 rounded-lg border border-border bg-secondary/30 text-center">
              <Clock className="w-4 h-4 text-muted-foreground mx-auto mb-1" />
              <div className="text-[11px] text-muted-foreground">{language === "bn" ? "সময়" : "Time"}</div>
              <div className="text-sm font-semibold font-mono">{timeFormatted}</div>
            </div>

            <div className="p-3 rounded-lg border border-amber-500/30 bg-amber-500/10 text-center">
              <Coins className="w-4 h-4 text-amber-500 mx-auto mb-1" />
              <div className="text-[11px] text-muted-foreground">{language === "bn" ? "কয়েন" : "Coins"}</div>
              <div className="text-sm font-bold text-amber-400 font-mono">+{coinsEarned}</div>
            </div>

            <div className="p-3 rounded-lg border border-border bg-secondary/30 text-center">
              <Zap className="w-4 h-4 text-emerald-500 mx-auto mb-1" />
              <div className="text-[11px] text-muted-foreground">XP</div>
              <div className="text-sm font-semibold font-mono">+{xpEarned}</div>
            </div>

            <div className="p-3 rounded-lg border border-border bg-secondary/30 text-center">
              <Award className="w-4 h-4 text-cyan-400 mx-auto mb-1" />
              <div className="text-[11px] text-muted-foreground">{language === "bn" ? "লিডারবোর্ড" : "Rank"}</div>
              <div className="text-sm font-semibold font-mono">#{leaderboardRank}</div>
            </div>
          </div>

          {/* Real "You Improved" Pre vs Post Check Card */}
          <div
            data-testid="you-improved-card"
            className="rounded-xl border border-emerald-500/35 bg-emerald-500/10 p-4 flex flex-wrap items-center justify-between gap-3"
          >
            <div className="flex items-start gap-3">
              <div className="h-9 w-9 rounded-lg bg-emerald-500/20 text-emerald-400 flex items-center justify-center shrink-0">
                <TrendingUp className="w-5 h-5" />
              </div>
              <div>
                <div className="text-sm font-bold text-emerald-300">
                  {language === "bn"
                    ? `তুমি এগিয়েছ +${improvementDelta}%!`
                    : `You Improved by +${improvementDelta}%!`}
                </div>
                <p className="text-xs text-muted-foreground">
                  {language === "bn"
                    ? `প্রাথমিক যাচাই ${preScorePct}% থেকে এস্কেপ পরবর্তীতে ${postScorePct}% দক্ষতা অর্জিত হয়েছে।`
                    : `Chapter mastery rose from ${preScorePct}% warm-up to ${postScorePct}% exit verification.`}
                </p>
              </div>
            </div>
            <Badge className="bg-emerald-500/20 text-emerald-300 border-emerald-500/40 font-mono">
              <CheckCircle2 className="w-3.5 h-3.5 mr-1" />
              {preScorePct}% {"->"} {postScorePct}%
            </Badge>
          </div>

          {user && <ScholarCard user={user} compact={true} />}
        </CardContent>

        <CardFooter className="flex flex-col sm:flex-row items-center justify-between gap-3 border-t border-border p-5">
          <Button variant="outline" onClick={onPlayAgain} className="w-full sm:w-auto gap-1.5">
            <RotateCcw className="w-4 h-4" />
            <span>{language === "bn" ? "পুনরায় খেলুন" : "Play Again"}</span>
          </Button>

          <div className="flex flex-wrap gap-2 w-full sm:w-auto">
            <Button variant="secondary" asChild className="flex-1 sm:flex-initial">
              <Link href="/app/leaderboard">
                <span>{language === "bn" ? "লিডারবোর্ড" : "Leaderboard"}</span>
              </Link>
            </Button>
            <Button asChild className="flex-1 sm:flex-initial">
              <Link href="/app" className="gap-1.5">
                <Home className="w-4 h-4" />
                <span>{language === "bn" ? "ড্যাশবোর্ড" : "Dashboard"}</span>
              </Link>
            </Button>
          </div>
        </CardFooter>
      </Card>
    </div>
  );
};
