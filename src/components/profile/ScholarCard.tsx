"use client";

import React, { useState } from "react";
import Link from "next/link";
import { UserProfile } from "@/lib/auth-context";
import { getCharacterById } from "@/lib/characters";
import { useLanguage } from "@/lib/language-context";
import { Card, CardContent } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Progress } from "@/components/ui/progress";
import {
  Flame,
  Zap,
  Trophy,
  Award,
  Share2,
  Check,
  Coins,
} from "lucide-react";

interface ScholarCardProps {
  user: UserProfile;
  compact?: boolean;
}

export const ScholarCard: React.FC<ScholarCardProps> = ({ user, compact = false }) => {
  const { language } = useLanguage();
  const [copied, setCopied] = useState(false);
  const equippedChar = getCharacterById(user.equippedCharacterId);

  const handleShare = () => {
    const url = `${window.location.origin}/app/profile/${user.username}`;
    navigator.clipboard.writeText(url);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  return (
    <Card className="overflow-hidden">
      <CardContent className="p-6 space-y-6">
        <div className="flex flex-col sm:flex-row items-center sm:items-start gap-5">
          {/* Avatar */}
          <div className="relative shrink-0">
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img
              src={user.avatarUrl}
              alt={user.fullName}
              className="w-16 h-16 rounded-full border border-border object-cover"
            />
            <span className="absolute -bottom-1 -right-1 px-1.5 py-0.5 rounded-md bg-primary text-primary-foreground text-[10px] font-semibold">
              Lv.{Math.max(12, Math.floor(user.xpPoints / 350))}
            </span>
          </div>

          {/* Identity */}
          <div className="flex-1 text-center sm:text-left w-full space-y-1.5">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
              <div>
                <h3 className="text-lg font-semibold text-foreground">{user.fullName}</h3>
                <p className="text-xs font-mono text-muted-foreground">
                  @{user.username} &middot; {equippedChar.nameEn}
                </p>
              </div>
              <Badge variant="secondary" className="w-fit mx-auto sm:mx-0 gap-1">
                <Trophy className="w-3 h-3 text-amber-500" />
                <span>{user.rankTier}</span>
              </Badge>
            </div>

            <p className="text-xs text-muted-foreground">
              {user.institution} &middot; {user.academicLevel}
            </p>
          </div>
        </div>

        {/* Metrics Grid */}
        <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
          <div className="p-3 rounded-lg border border-border bg-secondary/40 flex items-center gap-2.5">
            <Coins className="w-4 h-4 text-amber-500 shrink-0" />
            <div>
              <div className="text-[11px] text-muted-foreground">
                {language === "bn" ? "কয়েন" : "Coins"}
              </div>
              <div className="text-sm font-semibold text-foreground">
                {user.goldCoins.toLocaleString()}
              </div>
            </div>
          </div>

          <div className="p-3 rounded-lg border border-border bg-secondary/40 flex items-center gap-2.5">
            <Flame className="w-4 h-4 text-orange-500 shrink-0" />
            <div>
              <div className="text-[11px] text-muted-foreground">
                {language === "bn" ? "স্ট্রিক" : "Streak"}
              </div>
              <div className="text-sm font-semibold text-foreground">
                {user.streakDays}d
              </div>
            </div>
          </div>

          <div className="p-3 rounded-lg border border-border bg-secondary/40 flex items-center gap-2.5">
            <Zap className="w-4 h-4 text-emerald-500 shrink-0" />
            <div>
              <div className="text-[11px] text-muted-foreground">
                {language === "bn" ? "এক্সপি" : "XP"}
              </div>
              <div className="text-sm font-semibold text-foreground">
                {user.xpPoints.toLocaleString()}
              </div>
            </div>
          </div>

          <div className="p-3 rounded-lg border border-border bg-secondary/40 flex items-center gap-2.5">
            <Award className="w-4 h-4 text-muted-foreground shrink-0" />
            <div>
              <div className="text-[11px] text-muted-foreground">
                {language === "bn" ? "জয়" : "Matches"}
              </div>
              <div className="text-sm font-semibold text-foreground">
                {user.escapesCompleted || 34}
              </div>
            </div>
          </div>
        </div>

        {/* Progress */}
        <div className="space-y-2">
          <div className="flex items-center justify-between text-xs">
            <span className="text-muted-foreground">
              {language === "bn" ? "সিলেবাস সম্পন্ন" : "Curriculum Progress"}
            </span>
            <span className="font-mono font-medium text-foreground">
              {user.syllabusMasteryPercentage}%
            </span>
          </div>
          <Progress value={user.syllabusMasteryPercentage} />
        </div>

        {!compact && (
          <div className="flex flex-wrap items-center justify-between gap-2 pt-1">
            <Button variant="outline" size="sm" asChild>
              <Link href="/app/armory" className="gap-1.5">
                <Coins className="w-3.5 h-3.5 text-amber-500" />
                <span>{language === "bn" ? "ক্যারেক্টার পরিবর্তন" : "Switch Character"}</span>
              </Link>
            </Button>

            <Button variant="ghost" size="sm" onClick={handleShare} className="gap-1.5">
              {copied ? (
                <Check className="w-3.5 h-3.5 text-emerald-500" />
              ) : (
                <Share2 className="w-3.5 h-3.5" />
              )}
              <span>{copied ? "Copied" : "Share Profile"}</span>
            </Button>
          </div>
        )}
      </CardContent>
    </Card>
  );
};
