"use client";

import React, { useEffect, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useLanguage } from "@/lib/language-context";
import { useAuth } from "@/lib/auth-context";
import {
  DIRECTORY_CLASSMATES,
  EscapePlayMode,
  FriendsLocalState,
  buildPartyRoomCode,
  loadFriendsState,
  saveFriendsState,
} from "@/lib/multiplayer-engine";
import {
  createFirestoreInvite,
  createOrJoinFirestoreRoom,
  getFirestoreInvite,
  respondFirestoreInvite,
  RemoteFriendInvite,
} from "@/lib/firebase-client";
import { SUBJECTS_CLASS_10 } from "@/lib/curriculum-data";
import { AppShell } from "@/components/layout/AppShell";
import { PageHeader } from "@/components/shared/PageHeader";
import { useToast } from "@/components/shared/ToastProvider";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Select } from "@/components/ui/select";
import {
  Users,
  UserPlus,
  Check,
  ShieldAlert,
  Ban,
  Play,
  Copy,
  Clock,
  Sparkles,
} from "lucide-react";

export function FriendsView() {
  const { language, t } = useLanguage();
  const { user } = useAuth();
  const router = useRouter();
  const { toast } = useToast();

  const [friendsState, setFriendsState] = useState<FriendsLocalState>(() =>
    loadFriendsState(user?.username)
  );
  const [searchQuery, setSearchQuery] = useState("");
  const [selectedChapterId, setSelectedChapterId] = useState("phy-c9-ch01");
  const [playMode, setPlayMode] = useState<EscapePlayMode>("race");
  const [roomCode, setRoomCode] = useState<string>(() => buildPartyRoomCode());
  const [readyChecked, setReadyChecked] = useState(false);
  const [activeInviteId, setActiveInviteId] = useState<string | null>(null);
  const [incomingInvite, setIncomingInvite] = useState<RemoteFriendInvite | null>(null);
  const [inviteStatusText, setInviteStatusText] = useState<string | null>(null);

  // Matchmaking 20-second class queue
  const [queueing, setQueueing] = useState(false);
  const [queueCountdown, setQueueCountdown] = useState(20);

  useEffect(() => {
    if (typeof window === "undefined") return;
    const inv = new URLSearchParams(window.location.search).get("invite");
    if (inv) {
      getFirestoreInvite(inv).then((res) => {
        if (res) setIncomingInvite(res);
      });
    }
  }, []);

  const allChapters = SUBJECTS_CLASS_10.flatMap((s) =>
    s.chapters.map((c) => ({
      id: c.id,
      label: `${language === "bn" ? s.nameBn : s.nameEn}: ${language === "bn" ? c.titleBn : c.titleEn}`,
    }))
  );

  useEffect(() => {
    if (!queueing) return;
    if (queueCountdown <= 0) {
      setQueueing(false);
      router.push(
        `/app/escape/${selectedChapterId}?mode=${playMode}&code=${roomCode}`
      );
      return;
    }
    const id = setTimeout(() => setQueueCountdown((c) => c - 1), 1000);
    return () => clearTimeout(id);
  }, [queueing, queueCountdown, playMode, roomCode, selectedChapterId, router]);

  const persistState = (next: FriendsLocalState) => {
    setFriendsState(next);
    saveFriendsState(user?.username, next);
  };

  const handleAcceptRequest = (handle: string) => {
    const next: FriendsLocalState = {
      ...friendsState,
      pendingRequests: friendsState.pendingRequests.filter((h) => h !== handle),
      friends: Array.from(new Set([...friendsState.friends, handle])),
    };
    persistState(next);
    toast({
      title: language === "bn" ? `@${handle} এখন তোমার বন্ধু` : `@${handle} added to friends`,
      variant: "success",
    });
  };

  const handleAddFriend = (handle: string) => {
    const clean = handle.trim().replace(/^@/, "").toLowerCase();
    if (!clean || clean === user?.username) return;
    if (friendsState.friends.includes(clean)) return;
    const next: FriendsLocalState = {
      ...friendsState,
      friends: [...friendsState.friends, clean],
    };
    persistState(next);
    toast({
      title: language === "bn" ? "বন্ধুর অনুরোধ যুক্ত হয়েছে" : "Friend added",
      description: `@${clean}`,
      variant: "success",
    });
  };

  const handleBlock = (handle: string) => {
    const next: FriendsLocalState = {
      ...friendsState,
      friends: friendsState.friends.filter((h) => h !== handle),
      pendingRequests: friendsState.pendingRequests.filter((h) => h !== handle),
      blocked: Array.from(new Set([...friendsState.blocked, handle])),
    };
    persistState(next);
    toast({
      title: language === "bn" ? `@${handle} ব্লক করা হয়েছে` : `Blocked @${handle}`,
    });
  };

  const handleReportUser = (handle: string) => {
    const next: FriendsLocalState = {
      ...friendsState,
      reports: [
        ...friendsState.reports,
        { target: handle, reason: "Player moderation check", at: new Date().toISOString() },
      ],
    };
    persistState(next);
    toast({
      title: language === "bn" ? "নিরাপত্তা রিপোর্ট পাঠানো হয়েছে" : "Safety report logged",
      variant: "success",
    });
  };

  const filteredDirectory = DIRECTORY_CLASSMATES.filter(
    (item) =>
      !friendsState.blocked.includes(item.username) &&
      item.username.toLowerCase().includes(searchQuery.trim().replace(/^@/, "").toLowerCase())
  );

  const inviteUrl =
    typeof window !== "undefined"
      ? activeInviteId
        ? `${window.location.origin}/app/friends?invite=${encodeURIComponent(activeInviteId)}`
        : `${window.location.origin}/app/escape/${selectedChapterId}?mode=${playMode}&code=${roomCode}`
      : `/app/escape/${selectedChapterId}?mode=${playMode}&code=${roomCode}`;

  const handlePublishFirestoreInvite = async (targetHandle = "classmate") => {
    const modeToUse: "race" | "coop" = playMode === "coop" ? "coop" : "race";
    const invId = `inv_${roomCode}_${Math.random().toString(36).slice(2, 8)}`;
    const senderHandle = user?.username || "tanvir_09";
    await createOrJoinFirestoreRoom({
      roomCode,
      chapterId: selectedChapterId,
      mode: modeToUse,
      handle: senderHandle,
      characterId: user?.equippedCharacterId || "aria-vanguard",
    });
    const res = await createFirestoreInvite({
      inviteId: invId,
      fromHandle: senderHandle,
      toHandle: targetHandle,
      chapterId: selectedChapterId,
      mode: modeToUse,
      roomCode,
    });
    if (res.ok) {
      setActiveInviteId(invId);
      const url = `${window.location.origin}/app/friends?invite=${encodeURIComponent(invId)}`;
      navigator.clipboard?.writeText(url).catch(() => {});
      setInviteStatusText(
        language === "bn"
          ? `লাইভ আমন্ত্রণ তৈরি হয়েছে (${invId}): বন্ধু খুললেই রুম ${roomCode}-এ যোগ দিতে পারবে।`
          : `Live Firestore invite ready (${invId}): share link to join Room ${roomCode}.`
      );
      toast({
        title: language === "bn" ? "লাইভ আমন্ত্রণ লিংক কপি হয়েছে" : "Live Firestore invite copied",
        description: `Room ${roomCode}`,
        variant: "success",
      });
    } else {
      setInviteStatusText(res.error || "Firestore invite error");
    }
  };

  return (
    <AppShell
      allowedRoles={["student"]}
      breadcrumbs={[
        { label: t("sidebar.dashboard"), href: "/app" },
        { label: language === "bn" ? "বন্ধু ও মাল্টিপ্লেয়ার" : "Friends & Co-Op" },
      ]}
    >
      <div className="mx-auto max-w-7xl px-4 py-6 sm:px-6 lg:px-8 space-y-6">
        <PageHeader
          badge={language === "bn" ? "মাল্টিপ্লেয়ার রেস ও কো-অপ" : "Multiplayer Race & Co-Op"}
          title={language === "bn" ? "সহপাঠী ও বন্ধুদের সাথে খেলো" : "Play with Friends & Classmates"}
          description={
            language === "bn"
              ? "একই শ্রেণির সহপাঠীদের সাথে রেস করো অথবা দলগত কো-অপ মোডে একসাথে চেম্বার সমাধান করো। নিরাপদ প্রিসেট মেসেজ ও এআই সহপাঠী সুবিধা চালু আছে।"
              : "Queue with classmates for a Race or Co-Op Escape. Preset quick messages keep minors safe; AI classmates fill open seats in 20 seconds."
          }
          actions={
            <Button asChild size="sm" variant="outline">
              <Link href="/app/leaderboard">
                {language === "bn" ? "লিডারবোর্ড দেখো" : "View Leaderboard"}
              </Link>
            </Button>
          }
        />

        {/* Incoming Cross-Device Firestore Invite Banner */}
        {incomingInvite && (
          <Card className="border-primary/50 bg-primary/10">
            <CardContent className="p-4 flex flex-wrap items-center justify-between gap-3 text-xs">
              <div>
                <div className="font-bold text-foreground">
                  {language === "bn"
                    ? `@${incomingInvite.fromHandle} তোমাকে ${incomingInvite.mode === "coop" ? "কো-অপ" : "রেস"} রুমে আমন্ত্রণ জানিয়েছেন!`
                    : `@${incomingInvite.fromHandle} invited you to a ${incomingInvite.mode} Escape Room!`}
                </div>
                <div className="text-muted-foreground font-mono">
                  Room {incomingInvite.roomCode} · {incomingInvite.chapterId} · Status: {incomingInvite.status}
                </div>
              </div>
              <div className="flex gap-2">
                <Button
                  size="sm"
                  onClick={async () => {
                    await respondFirestoreInvite(incomingInvite.inviteId, "accepted");
                    await createOrJoinFirestoreRoom({
                      roomCode: incomingInvite.roomCode,
                      chapterId: incomingInvite.chapterId,
                      mode: incomingInvite.mode,
                      handle: user?.username || incomingInvite.toHandle || "guest_peer",
                      characterId: user?.equippedCharacterId || "char-xbot",
                    });
                    router.push(
                      `/app/escape/${incomingInvite.chapterId}?mode=${incomingInvite.mode}&code=${incomingInvite.roomCode}`
                    );
                  }}
                >
                  {language === "bn" ? "আমন্ত্রণ গ্রহণ ও যোগ দাও" : "Accept & Join Room"}
                </Button>
                <Button
                  size="sm"
                  variant="outline"
                  onClick={async () => {
                    await respondFirestoreInvite(incomingInvite.inviteId, "declined");
                    setIncomingInvite({ ...incomingInvite, status: "declined" });
                  }}
                >
                  {language === "bn" ? "বাতিল" : "Decline"}
                </Button>
              </div>
            </CardContent>
          </Card>
        )}

        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
          {/* Left: Matchmaking & Party Room */}
          <Card className="lg:col-span-7">
            <CardHeader>
              <CardTitle className="text-base flex items-center gap-2">
                <Users className="h-4 w-4 text-primary" />
                <span>
                  {language === "bn"
                    ? "মাল্টিপ্লেয়ার রুম ও ম্যাচমেকিং (২-৪ জন)"
                    : "Multiplayer Room & Matchmaking (2-4 Players)"}
                </span>
              </CardTitle>
              <CardDescription className="text-xs">
                {language === "bn"
                  ? "২০ সেকেন্ডের মধ্যে মানব সহপাঠী না পাওয়া গেলে 'এআই সহপাঠী' স্বয়ংক্রিয়ভাবে যোগ দেবে।"
                  : "If no live classmate joins within 20 seconds, labeled AI classmates fill the room cleanly."}
              </CardDescription>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 text-xs">
                <div className="space-y-1.5">
                  <label className="font-semibold text-foreground block">
                    {language === "bn" ? "অধ্যায় নির্বাচন" : "Chapter"}
                  </label>
                  <Select
                    aria-label="Choose chapter"
                    value={selectedChapterId}
                    onChange={(e) => setSelectedChapterId(e.target.value)}
                  >
                    {allChapters.map((c) => (
                      <option key={c.id} value={c.id}>
                        {c.label}
                      </option>
                    ))}
                  </Select>
                </div>

                <div className="space-y-1.5">
                  <label className="font-semibold text-foreground block">
                    {language === "bn" ? "খেলার ধরন" : "Game Mode"}
                  </label>
                  <div className="grid grid-cols-3 gap-1.5">
                    {(
                      [
                        { id: "solo", bn: "একক", en: "Solo" },
                        { id: "race", bn: "রেস", en: "Race" },
                        { id: "coop", bn: "কো-অপ", en: "Co-Op" },
                      ] as const
                    ).map((m) => (
                      <button
                        key={m.id}
                        type="button"
                        onClick={() => setPlayMode(m.id)}
                        className={`py-2 px-2 rounded-lg border text-xs font-semibold transition-colors ${
                          playMode === m.id
                            ? "border-primary bg-primary/15 text-primary"
                            : "border-border text-muted-foreground hover:text-foreground"
                        }`}
                      >
                        {language === "bn" ? m.bn : m.en}
                      </button>
                    ))}
                  </div>
                </div>
              </div>

              {/* Party Code & Invite Link */}
              <div className="rounded-xl border border-border bg-muted/25 p-4 space-y-3 text-xs">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <div>
                    <div className="text-muted-foreground">
                      {language === "bn" ? "পার্টি রুম কোড" : "Party Room Code"}
                    </div>
                    <div className="text-lg font-mono font-bold text-primary tracking-widest">
                      {roomCode}
                    </div>
                  </div>
                  <div className="flex flex-wrap gap-2">
                    <Button
                      type="button"
                      size="sm"
                      variant="default"
                      onClick={() => handlePublishFirestoreInvite("classmate")}
                      className="gap-1.5"
                    >
                      <Copy className="h-3.5 w-3.5" />
                      <span>{language === "bn" ? "লাইভ আমন্ত্রণ তৈরি" : "Create Live Invite"}</span>
                    </Button>
                    <Button
                      type="button"
                      size="sm"
                      variant="outline"
                      onClick={() => {
                        navigator.clipboard?.writeText(inviteUrl).catch(() => {});
                        toast({
                          title: language === "bn" ? "আমন্ত্রণ লিংক কপি হয়েছে" : "Invite link copied",
                          variant: "success",
                        });
                      }}
                      className="gap-1.5"
                    >
                      <Copy className="h-3.5 w-3.5" />
                      <span>{language === "bn" ? "লিংক কপি" : "Copy Link"}</span>
                    </Button>
                    <Button
                      type="button"
                      size="sm"
                      variant={readyChecked ? "secondary" : "outline"}
                      onClick={() => setReadyChecked((r) => !r)}
                      className="gap-1.5"
                    >
                      <Check className="h-3.5 w-3.5" />
                      <span>
                        {readyChecked
                          ? language === "bn"
                            ? "প্রস্তুত (Ready)"
                            : "Ready!"
                          : language === "bn"
                          ? "রেডি চেক"
                          : "Ready Check"}
                      </span>
                    </Button>
                    <Button
                      type="button"
                      size="sm"
                      variant="ghost"
                      onClick={() => setRoomCode(buildPartyRoomCode())}
                    >
                      {language === "bn" ? "নতুন কোড" : "New Code"}
                    </Button>
                  </div>
                </div>
                {inviteStatusText && (
                  <div className="rounded-lg border border-primary/30 bg-primary/10 px-3 py-2 text-[11px] font-mono text-primary break-all">
                    {inviteStatusText} : {inviteUrl}
                  </div>
                )}
              </div>

              {/* Matchmaking Launch */}
              {queueing ? (
                <div className="rounded-xl border border-primary/40 bg-primary/10 p-4 flex flex-wrap items-center justify-between gap-3">
                  <div className="flex items-center gap-2.5 text-xs">
                    <Clock className="h-4 w-4 text-primary animate-spin" />
                    <div>
                      <div className="font-bold text-foreground">
                        {language === "bn"
                          ? `একই শ্রেণির সহপাঠী খোঁজা হচ্ছে... (${queueCountdown} সেকেন্ড)`
                          : `Matching classmates... (${queueCountdown}s)`}
                      </div>
                      <div className="text-muted-foreground">
                        {language === "bn"
                          ? "সময় শেষ হলে এআই সহপাঠী যোগ দিয়ে গেম শুরু করবে।"
                          : "AI classmates will auto-fill when timer reaches zero."}
                      </div>
                    </div>
                  </div>
                  <div className="flex gap-2">
                    <Button
                      size="sm"
                      onClick={() => {
                        setQueueing(false);
                        router.push(
                          `/app/escape/${selectedChapterId}?mode=${playMode}&code=${roomCode}`
                        );
                      }}
                    >
                      {language === "bn" ? "এখনই এআই সহপাঠীসহ খেলো" : "Start Now with AI Classmates"}
                    </Button>
                    <Button
                      size="sm"
                      variant="outline"
                      onClick={() => setQueueing(false)}
                    >
                      {language === "bn" ? "বাতিল" : "Cancel"}
                    </Button>
                  </div>
                </div>
              ) : (
                <div className="flex flex-wrap gap-2">
                  <Button
                    size="lg"
                    className="gap-2"
                    onClick={() => {
                      if (playMode === "solo") {
                        router.push(`/app/escape/${selectedChapterId}?mode=solo`);
                        return;
                      }
                      setQueueCountdown(20);
                      setQueueing(true);
                    }}
                  >
                    <Play className="h-4 w-4" />
                    <span>
                      {playMode === "solo"
                        ? language === "bn"
                          ? "একক এস্কেপ শুরু"
                          : "Start Solo Escape"
                        : playMode === "race"
                        ? language === "bn"
                          ? "সহপাঠী রেস ম্যাচমেকিং শুরু"
                          : "Find Race Match"
                        : language === "bn"
                        ? "কো-অপ দলগত ম্যাচ শুরু"
                        : "Start Co-Op Escape"}
                    </span>
                  </Button>

                  <Button
                    size="lg"
                    variant="outline"
                    className="gap-2"
                    onClick={() =>
                      router.push(
                        `/app/escape/${selectedChapterId}?mode=${playMode === "solo" ? "race" : playMode}&code=${roomCode}`
                      )
                    }
                  >
                    <Sparkles className="h-4 w-4 text-primary" />
                    <span>{language === "bn" ? "সরাসরি খেলো (এআই সহপাঠী)" : "Instant AI Classmate Match"}</span>
                  </Button>
                </div>
              )}
            </CardContent>
          </Card>

          {/* Right: Friends Search, Invites, Block/Report (Safe Preset Only) */}
          <Card className="lg:col-span-5">
            <CardHeader>
              <CardTitle className="text-base">
                {language === "bn" ? "বন্ধু তালিকা ও খোঁজ (@username)" : "Friends & Classmate Search"}
              </CardTitle>
              <CardDescription className="text-xs">
                {language === "bn"
                  ? "শুধুমাত্র ইউজারনেম প্রদর্শিত হয়; অপরিচিতদের সাথে ফ্রি-টেক্সট চ্যাট বন্ধ।"
                  : "Public handles only. Free-text chat with strangers is blocked for minor safety."}
              </CardDescription>
            </CardHeader>
            <CardContent className="space-y-4 text-xs">
              <div className="flex gap-2">
                <Input
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  placeholder={language === "bn" ? "@username লিখে খুঁজুন..." : "Search @username..."}
                />
                {searchQuery.trim() && (
                  <Button size="sm" onClick={() => handleAddFriend(searchQuery)}>
                    <UserPlus className="h-3.5 w-3.5 mr-1" />
                    {language === "bn" ? "যুক্ত" : "Add"}
                  </Button>
                )}
              </div>

              {/* Pending Requests */}
              {friendsState.pendingRequests.length > 0 && (
                <div className="space-y-1.5">
                  <div className="font-semibold text-primary">
                    {language === "bn" ? "বন্ধুত্বের অনুরোধ" : "Pending Requests"}
                  </div>
                  {friendsState.pendingRequests.map((reqHandle) => (
                    <div
                      key={reqHandle}
                      className="flex items-center justify-between rounded-lg border border-primary/30 bg-primary/5 px-3 py-2"
                    >
                      <span className="font-mono font-semibold">@{reqHandle}</span>
                      <div className="flex gap-1.5">
                        <Button size="sm" className="h-7 px-2" onClick={() => handleAcceptRequest(reqHandle)}>
                          {language === "bn" ? "গ্রহণ" : "Accept"}
                        </Button>
                        <Button size="sm" variant="ghost" className="h-7 px-2" onClick={() => handleBlock(reqHandle)}>
                          <Ban className="h-3 w-3" />
                        </Button>
                      </div>
                    </div>
                  ))}
                </div>
              )}

              {/* Accepted Friends */}
              <div className="space-y-1.5">
                <div className="font-semibold text-muted-foreground">
                  {language === "bn" ? `তোমার বন্ধুরা (${friendsState.friends.length})` : `Friends (${friendsState.friends.length})`}
                </div>
                {friendsState.friends.map((handle) => (
                  <div
                    key={handle}
                    className="flex items-center justify-between rounded-lg border border-border bg-card px-3 py-2"
                  >
                    <div className="flex items-center gap-2">
                      <span className="h-2 w-2 rounded-full bg-emerald-500" />
                      <span className="font-mono font-semibold">@{handle}</span>
                    </div>
                    <div className="flex items-center gap-1">
                      <Button
                        size="sm"
                        variant="outline"
                        className="h-7 px-2"
                        onClick={() => handlePublishFirestoreInvite(handle)}
                      >
                        {language === "bn" ? "আমন্ত্রণ" : "Invite"}
                      </Button>
                      <Button
                        size="sm"
                        variant="ghost"
                        className="h-7 px-1.5 text-muted-foreground"
                        title="Report"
                        onClick={() => handleReportUser(handle)}
                      >
                        <ShieldAlert className="h-3.5 w-3.5" />
                      </Button>
                      <Button
                        size="sm"
                        variant="ghost"
                        className="h-7 px-1.5 text-rose-400"
                        title="Block"
                        onClick={() => handleBlock(handle)}
                      >
                        <Ban className="h-3.5 w-3.5" />
                      </Button>
                    </div>
                  </div>
                ))}
              </div>

              {/* Directory suggestions (labeled synthetic sample) */}
              <div className="space-y-1.5 pt-2 border-t border-border/60">
                <div className="flex items-center justify-between text-muted-foreground">
                  <span>{language === "bn" ? "সহপাঠী তালিকা" : "Classmate Suggestions"}</span>
                  <Badge variant="outline" className="text-[10px]">
                    Synthetic demo data
                  </Badge>
                </div>
                {filteredDirectory.map((c) => {
                  const alreadyFriend = friendsState.friends.includes(c.username);
                  return (
                    <div
                      key={c.username}
                      className="flex items-center justify-between rounded-lg border border-border/70 px-3 py-2"
                    >
                      <div>
                        <div className="font-mono font-semibold">@{c.username}</div>
                        <div className="text-[11px] text-muted-foreground">
                          {c.rankTier} · {c.masteryPct}%
                        </div>
                      </div>
                      {alreadyFriend ? (
                        <Badge variant="success">{language === "bn" ? "বন্ধু" : "Friend"}</Badge>
                      ) : (
                        <Button size="sm" variant="outline" className="h-7 px-2" onClick={() => handleAddFriend(c.username)}>
                          <UserPlus className="h-3 w-3 mr-1" />
                          {language === "bn" ? "যোগ করো" : "Add"}
                        </Button>
                      )}
                    </div>
                  );
                })}
              </div>
            </CardContent>
          </Card>
        </div>
      </div>
    </AppShell>
  );
}
