"use client";

import React, { useState, Suspense } from "react";
import Link from "next/link";
import { useSearchParams } from "next/navigation";
import { useLanguage } from "@/lib/language-context";
import { useAuth } from "@/lib/auth-context";
import { getCharacterById } from "@/lib/characters";
import { CharacterLobbyViewer } from "@/components/game3d/CharacterLobbyViewer";
import { Navbar } from "@/components/layout/Navbar";
import { Footer } from "@/components/layout/Footer";
import { ACTIVE_ROOMS, MultiplayerRoom } from "@/lib/multiplayer-store";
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
import { Users, Copy, Check, Shield } from "lucide-react";

function MultiplayerContent() {
  const { language } = useLanguage();
  const { user } = useAuth();
  const searchParams = useSearchParams();
  const codeParam = searchParams.get("code") || "924810";

  const [currentRoom] = useState<MultiplayerRoom>(
    ACTIVE_ROOMS[codeParam] || ACTIVE_ROOMS["924810"]
  );
  const [copied, setCopied] = useState(false);

  const playerChar = getCharacterById(user?.equippedCharacterId);

  const handleCopyCode = () => {
    navigator.clipboard.writeText(currentRoom.code);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  return (
    <div className="max-w-7xl w-full mx-auto px-4 sm:px-6 lg:px-8 py-8 space-y-6">
      {/* Header */}
      <Card>
        <CardContent className="p-6 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div className="flex items-center gap-4">
            <div className="w-11 h-11 rounded-lg bg-secondary flex items-center justify-center">
              <Users className="w-5 h-5 text-foreground" />
            </div>
            <div>
              <div className="flex items-center gap-2">
                <Badge variant="secondary">Step 5 Target: Multiplayer Lobby</Badge>
                <span className="text-xs font-mono text-muted-foreground">
                  Room #{currentRoom.code}
                </span>
              </div>
              <h1 className="text-xl font-bold text-foreground mt-1">
                {language === "bn" ? currentRoom.chapterTitleBn : currentRoom.chapterTitleEn}
              </h1>
            </div>
          </div>

          <Button variant="outline" size="sm" onClick={handleCopyCode} className="gap-1.5 w-fit">
            {copied ? (
              <Check className="w-3.5 h-3.5 text-emerald-500" />
            ) : (
              <Copy className="w-3.5 h-3.5" />
            )}
            <span>{copied ? "Copied" : `Copy Code (${currentRoom.code})`}</span>
          </Button>
        </CardContent>
      </Card>

      {/* Stage & Lobby Status */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-stretch">
        <Card className="lg:col-span-7 overflow-hidden flex flex-col justify-between">
          <CardHeader className="flex flex-row items-center justify-between border-b border-border py-4 px-6">
            <div>
              <CardTitle className="text-base">
                {language === "bn" ? playerChar.nameBn : playerChar.nameEn}
              </CardTitle>
              <CardDescription className="text-xs">
                Equipped Lobby Hero
              </CardDescription>
            </div>
            <Button variant="outline" size="sm" asChild>
              <Link href="/app/armory" className="gap-1.5">
                <Shield className="w-3.5 h-3.5" />
                <span>Change Hero</span>
              </Link>
            </Button>
          </CardHeader>

          <div className="bg-gradient-to-b from-zinc-900/60 to-zinc-950/90">
            <CharacterLobbyViewer character={playerChar} heightClass="h-[440px]" />
          </div>

          <CardFooter className="border-t border-border p-4 text-xs text-muted-foreground">
            Multiplayer combat sync (2-8 players with bots) unlocks in Step 5 after combat and map steps are approved.
          </CardFooter>
        </Card>

        <Card className="lg:col-span-5 flex flex-col justify-between">
          <CardHeader>
            <CardTitle className="text-base">Match Setup (2 to 8 Players)</CardTitle>
            <CardDescription className="text-xs">
              3 to 5 minute match design with automatic bot backfill when fewer than 8 players join.
            </CardDescription>
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="p-4 rounded-lg border border-border bg-secondary/30 flex items-center justify-between text-xs">
              <div>
                <div className="font-semibold text-foreground">
                  {user?.fullName || "Tanvir Ahmed"} (You)
                </div>
                <div className="font-mono text-muted-foreground">
                  @{user?.username || "tanvir_09"} &middot; {playerChar.nameEn}
                </div>
              </div>
              <Badge variant="success">Ready</Badge>
            </div>

            <div className="p-4 rounded-lg border border-border bg-secondary/20 flex items-center justify-between text-xs">
              <div>
                <div className="font-semibold text-foreground">Bot Backfill Slot (7 slots)</div>
                <div className="text-muted-foreground">Queued for Step 3 &amp; Step 5</div>
              </div>
              <Badge variant="outline">Pending</Badge>
            </div>
          </CardContent>
          <CardFooter className="border-t border-border p-5">
            <Button variant="outline" asChild className="w-full">
              <Link href="/">Return to Step 1 Showcase</Link>
            </Button>
          </CardFooter>
        </Card>
      </div>
    </div>
  );
}

export default function MultiplayerLobbyPage() {
  return (
    <div className="min-h-screen flex flex-col bg-background text-foreground">
      <Navbar />
      <main className="flex-1">
        <Suspense
          fallback={
            <div className="p-12 text-center text-sm text-muted-foreground">
              Loading multiplayer lobby...
            </div>
          }
        >
          <MultiplayerContent />
        </Suspense>
      </main>
      <Footer />
    </div>
  );
}
