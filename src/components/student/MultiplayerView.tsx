"use client";

import React, { useState, Suspense } from "react";
import Link from "next/link";
import dynamic from "next/dynamic";
import { useRouter, useSearchParams } from "next/navigation";
import { useLanguage } from "@/lib/language-context";
import { useAuth } from "@/lib/auth-context";
import { getCharacterById } from "@/lib/characters";
import { ACTIVE_ROOMS, MultiplayerRoom } from "@/lib/multiplayer-store";
import { AppShell } from "@/components/layout/AppShell";
import { PageHeader } from "@/components/shared/PageHeader";
import { Avatar } from "@/components/ui/avatar";
import { useToast } from "@/components/shared/ToastProvider";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Skeleton } from "@/components/ui/skeleton";
import { Copy, Check, Play, Plus, Users } from "lucide-react";

const LazyCharacterStage = dynamic(
  () => import("@/components/game3d/CharacterLobbyViewer").then((m) => m.CharacterLobbyViewer),
  { ssr: false, loading: () => <Skeleton className="h-[300px] w-full rounded-xl" /> }
);

function MultiplayerInner() {
  const { language } = useLanguage();
  const { user } = useAuth();
  const router = useRouter();
  const searchParams = useSearchParams();
  const { toast } = useToast();

  const initialCode = searchParams.get("code") || "924810";
  const [rooms, setRooms] = useState<Record<string, MultiplayerRoom>>(ACTIVE_ROOMS);
  const [activeCode, setActiveCode] = useState<string>(
    ACTIVE_ROOMS[initialCode] ? initialCode : "924810"
  );
  const [joinInput, setJoinInput] = useState("");
  const [copied, setCopied] = useState(false);

  const currentRoom = rooms[activeCode] || rooms["924810"];
  const playerChar = getCharacterById(user?.equippedCharacterId);

  const handleCopyCode = () => {
    navigator.clipboard.writeText(currentRoom.code);
    setCopied(true);
    toast({
      title: language === "bn" ? "রুম কোড কপি হয়েছে" : "Room code copied",
      variant: "success",
    });
    setTimeout(() => setCopied(false), 1800);
  };

  const handleCreateRoom = () => {
    const newCode = String(Math.floor(100000 + Math.random() * 900000));
    const newRoom: MultiplayerRoom = {
      code: newCode,
      chapterId: "phy-c10-ch02",
      chapterTitleEn: "Motion & Kinematics (Custom Squad)",
      chapterTitleBn: "গতি ও গতিবিদ্যা (কাস্টম স্কোয়াড)",
      mode: "coop_squad",
      status: "waiting",
      createdAt: Date.now(),
      players: [
        {
          id: user?.id || "me",
          name: user?.fullName || "Tanvir Ahmed",
          handle: `@${user?.username || "tanvir_09"}`,
          avatar: "",
          tier: user?.rankTier || "Gold Tactician",
          progressPercent: 0,
          currentChamber: 1,
          escaped: false,
          timeElapsed: 0,
        },
      ],
    };
    setRooms((prev) => ({ ...prev, [newCode]: newRoom }));
    setActiveCode(newCode);
    toast({
      title: language === "bn" ? `নতুন রুম #${newCode} তৈরি হয়েছে` : `Created room #${newCode}`,
      variant: "success",
    });
  };

  const handleJoinCode = (e: React.FormEvent) => {
    e.preventDefault();
    const cleaned = joinInput.trim();
    if (rooms[cleaned]) {
      setActiveCode(cleaned);
      setJoinInput("");
      return;
    }
    toast({
      title: language === "bn" ? "রুম পাওয়া যায়নি" : "Room not found",
      description:
        language === "bn"
          ? "সক্রিয় রুম কোড ৯২৪৮১০ বা ৫৮১২০৩ ব্যবহার করে দেখুন।"
          : "Try active room codes 924810 or 581203, or create a new room.",
      variant: "error",
    });
  };

  return (
    <div className="mx-auto max-w-7xl px-4 py-6 sm:px-6 lg:px-8 space-y-6">
      <PageHeader
        badge={`${language === "bn" ? "রুম কোড" : "Room"} #${currentRoom.code}`}
        title={language === "bn" ? currentRoom.chapterTitleBn : currentRoom.chapterTitleEn}
        description={
          currentRoom.mode === "1v1_race"
            ? language === "bn"
              ? "১ বনাম ১ স্পিড রেস লবি"
              : "1v1 Speed-Scape Race Lobby"
            : language === "bn"
            ? "কো-অপ স্কোয়াড লবি"
            : "Co-Op Squad Lobby"
        }
        actions={
          <>
            <Button variant="outline" size="sm" onClick={handleCopyCode} className="gap-1.5 font-mono">
              {copied ? <Check className="h-3.5 w-3.5 text-primary" /> : <Copy className="h-3.5 w-3.5" />}
              <span>#{currentRoom.code}</span>
            </Button>
            <Button size="sm" variant="secondary" onClick={handleCreateRoom} className="gap-1.5">
              <Plus className="h-3.5 w-3.5" />
              <span>{language === "bn" ? "নতুন রুম" : "Create room"}</span>
            </Button>
          </>
        }
      />

      {/* Active Rooms + Join Bar */}
      <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <div className="flex flex-wrap items-center gap-2">
          {Object.values(rooms).map((rm) => (
            <Button
              key={rm.code}
              size="sm"
              variant={rm.code === currentRoom.code ? "default" : "outline"}
              onClick={() => setActiveCode(rm.code)}
              className="font-mono text-xs"
            >
              #{rm.code} &middot; {rm.mode === "1v1_race" ? "1v1" : "Co-Op"}
            </Button>
          ))}
        </div>

        <form onSubmit={handleJoinCode} className="flex items-center gap-2">
          <Input
            value={joinInput}
            onChange={(e) => setJoinInput(e.target.value)}
            placeholder={language === "bn" ? "রুম কোড..." : "Enter room code..."}
            className="w-40 font-mono text-xs"
          />
          <Button type="submit" size="sm" variant="outline">
            {language === "bn" ? "যোগ দিন" : "Join"}
          </Button>
        </form>
      </div>

      <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
        {/* Player 3D Hero Preview */}
        <Card className="lg:col-span-6 overflow-hidden">
          <CardHeader className="flex flex-row items-center justify-between border-b border-border py-4">
            <div>
              <CardTitle className="text-base">
                {language === "bn" ? playerChar.nameBn : playerChar.nameEn}
              </CardTitle>
              <CardDescription className="text-xs">
                {language === "bn" ? "লবির সজ্জিত ক্যারেক্টার" : "Equipped lobby hero"}
              </CardDescription>
            </div>
            <Button variant="outline" size="sm" asChild>
              <Link href="/app/armory">{language === "bn" ? "পরিবর্তন" : "Change hero"}</Link>
            </Button>
          </CardHeader>
          <CardContent className="p-0 h-[310px] bg-background/60">
            <LazyCharacterStage character={playerChar} animationState="idle" heightClass="h-full" autoRotate />
          </CardContent>
        </Card>

        {/* Squad Roster & Match Launch */}
        <Card className="lg:col-span-6 flex flex-col justify-between">
          <CardHeader>
            <CardTitle className="text-base flex items-center gap-2">
              <Users className="h-4 w-4 text-primary" />
              <span>
                {language === "bn"
                  ? `খেলোয়াড় তালিকা (${currentRoom.players.length} জন)`
                  : `Squad Roster (${currentRoom.players.length} Ready)`}
              </span>
            </CardTitle>
            <CardDescription className="text-xs">
              {language === "bn"
                ? "সবাই প্রস্তুত হলে ৩ডি অ্যারেনা ম্যাচ শুরু করুন।"
                : "Launch directly into the synced 3D Escape Arena once ready."}
            </CardDescription>
          </CardHeader>
          <CardContent className="space-y-3 flex-1">
            {currentRoom.players.map((p) => (
              <div
                key={p.id}
                className="flex items-center justify-between rounded-xl border border-border bg-muted/30 p-3"
              >
                <div className="flex items-center gap-3">
                  <Avatar name={p.name} size="md" />
                  <div>
                    <div className="text-sm font-semibold text-foreground">{p.name}</div>
                    <div className="text-xs font-mono text-muted-foreground">
                      {p.handle} &middot; {p.tier}
                    </div>
                  </div>
                </div>
                <Badge variant="success">
                  {language === "bn" ? "প্রস্তুত" : "Ready"}
                </Badge>
              </div>
            ))}
          </CardContent>
          <div className="border-t border-border p-5">
            <Button
              size="lg"
              className="w-full gap-2"
              onClick={() =>
                router.push(`/app/escape/${currentRoom.chapterId}?mode=multiplayer&code=${currentRoom.code}`)
              }
            >
              <Play className="h-4 w-4" />
              <span>{language === "bn" ? "ম্যাচ শুরু করুন" : "Launch Multiplayer Match"}</span>
            </Button>
          </div>
        </Card>
      </div>
    </div>
  );
}

export function MultiplayerView() {
  const { t } = useLanguage();
  return (
    <AppShell
      allowedRoles={["student"]}
      breadcrumbs={[
        { label: t("sidebar.dashboard"), href: "/app" },
        { label: t("sidebar.multiplayer") },
      ]}
    >
      <Suspense fallback={<div className="p-8 text-sm text-muted-foreground">Loading lobby...</div>}>
        <MultiplayerInner />
      </Suspense>
    </AppShell>
  );
}
