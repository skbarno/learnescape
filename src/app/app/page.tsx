"use client";

import React, { useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useLanguage } from "@/lib/language-context";
import { useAuth } from "@/lib/auth-context";
import { getCharacterById } from "@/lib/characters";
import { CharacterLobbyViewer } from "@/components/game3d/CharacterLobbyViewer";
import { Navbar } from "@/components/layout/Navbar";
import { Footer } from "@/components/layout/Footer";
import { ScholarCard } from "@/components/profile/ScholarCard";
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
import {
  SUBJECTS_CLASS_10,
  WEAK_SPOTS_TANVIR,
  LEADERBOARD_CLASS_10,
} from "@/lib/curriculum-data";
import {
  ArrowRight,
  Upload,
  Users,
  Target,
  Trophy,
  Shield,
  BookOpen,
} from "lucide-react";

export default function StudentDashboard() {
  const { language } = useLanguage();
  const { user } = useAuth();
  const router = useRouter();

  const [activeClassNum, setActiveClassNum] = useState<number>(10);
  const [roomCodeInput, setRoomCodeInput] = useState("");
  const [isUploading, setIsUploading] = useState(false);
  const [uploadFileName, setUploadFileName] = useState("");

  const equippedChar = getCharacterById(user?.equippedCharacterId);

  const handleJoinRoom = (e: React.FormEvent) => {
    e.preventDefault();
    if (roomCodeInput.trim().length >= 4) {
      router.push(`/app/multiplayer?code=${roomCodeInput.trim()}`);
    }
  };

  const handleCustomFileUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      setUploadFileName(file.name);
      setIsUploading(true);
      setTimeout(() => {
        setIsUploading(false);
        router.push(
          `/app/escape/phy-c10-ch02?custom=true&source=${encodeURIComponent(file.name)}`
        );
      }, 1000);
    }
  };

  return (
    <div className="min-h-screen flex flex-col bg-background text-foreground">
      <Navbar />

      <main className="flex-1 max-w-7xl w-full mx-auto px-4 sm:px-6 lg:px-8 py-8 space-y-8">
        {/* Top Lobby Row */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-stretch">
          {/* Equipped Character Stage */}
          <Card className="lg:col-span-5 overflow-hidden flex flex-col justify-between">
            <CardHeader className="flex flex-row items-center justify-between border-b border-border py-4 px-5">
              <div>
                <CardTitle className="text-sm font-semibold">
                  {language === "bn" ? equippedChar.nameBn : equippedChar.nameEn}
                </CardTitle>
                <CardDescription className="text-xs">
                  {language === "bn" ? "সক্রিয় ৩ডি ক্যারেক্টার" : "Equipped Hero"}
                </CardDescription>
              </div>
              <Button variant="outline" size="sm" asChild>
                <Link href="/app/armory" className="gap-1.5">
                  <Shield className="w-3.5 h-3.5" />
                  <span>{language === "bn" ? "বদলান" : "Change"}</span>
                </Link>
              </Button>
            </CardHeader>

            <div className="bg-gradient-to-b from-zinc-900/60 to-zinc-950/90">
              <CharacterLobbyViewer character={equippedChar} heightClass="h-[380px]" />
            </div>

            <CardFooter className="border-t border-border p-4 grid grid-cols-2 gap-3">
              <Button asChild className="w-full gap-1.5">
                <Link href="/app/tutor">
                  <BookOpen className="w-4 h-4" />
                  <span>AI Tutor Studio</span>
                </Link>
              </Button>
              <Button variant="outline" asChild className="w-full gap-1.5">
                <Link href="/app/multiplayer">
                  <Users className="w-4 h-4" />
                  <span>Multiplayer</span>
                </Link>
              </Button>
            </CardFooter>
          </Card>

          {/* Identity Card + Quick Upload / Join */}
          <div className="lg:col-span-7 flex flex-col justify-between gap-6">
            {user && <ScholarCard user={user} />}

            <Card>
              <CardContent className="p-6 flex flex-col sm:flex-row items-center justify-between gap-6">
                <div className="space-y-2 flex-1 w-full">
                  <Badge variant="secondary">Custom Study Input</Badge>
                  <h3 className="text-base font-semibold text-foreground">
                    {language === "bn"
                      ? "বইয়ের ছবি বা পিডিএফ আপলোড করুন"
                      : "Upload Textbook Page or PDF"}
                  </h3>
                  <p className="text-xs text-muted-foreground leading-relaxed">
                    {language === "bn"
                      ? "যেকোনো অধ্যায়ের ছবি বা নোট থেকে প্রশ্ন ও অনুশীলন সেশন তৈরি করুন।"
                      : "Generate chapter questions from your textbook photo or join a squad code."}
                  </p>

                  <form onSubmit={handleJoinRoom} className="flex gap-2 pt-2 max-w-sm">
                    <input
                      type="text"
                      value={roomCodeInput}
                      onChange={(e) => setRoomCodeInput(e.target.value)}
                      placeholder={language === "bn" ? "রুম কোড..." : "6-digit room code..."}
                      className="flex-1 h-9 px-3 rounded-lg border border-input bg-background text-xs font-mono focus:outline-none focus:ring-2 focus:ring-ring"
                    />
                    <Button type="submit" size="sm">
                      {language === "bn" ? "জয়েন" : "Join"}
                    </Button>
                  </form>
                </div>

                <label className="w-full sm:w-48 cursor-pointer border-2 border-dashed border-border rounded-xl p-5 text-center hover:bg-secondary/50 transition-colors shrink-0">
                  <Upload className="w-5 h-5 text-muted-foreground mx-auto mb-1.5" />
                  <span className="text-xs font-medium text-foreground block truncate">
                    {uploadFileName || (language === "bn" ? "ফাইল বেছে নিন" : "Choose Photo / PDF")}
                  </span>
                  {isUploading && (
                    <span className="text-[11px] text-emerald-500 block mt-1">
                      Preparing...
                    </span>
                  )}
                  <input
                    type="file"
                    accept=".jpg,.jpeg,.png,.pdf"
                    onChange={handleCustomFileUpload}
                    className="hidden"
                  />
                </label>
              </CardContent>
            </Card>
          </div>
        </div>

        {/* Syllabus Chapters + Sidebar */}
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
          <div className="lg:col-span-2 space-y-5">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
              <div>
                <h2 className="text-xl font-bold text-foreground">
                  {language === "bn"
                    ? "১০ম শ্রেণি এনসিটিবি পাঠ্যক্রম"
                    : `Class ${activeClassNum} NCTB Curriculum`}
                </h2>
                <p className="text-xs text-muted-foreground">
                  {language === "bn"
                    ? "বিষয় ও অধ্যায় অনুযায়ী অনুশীলন মিশন নির্বাচন করুন"
                    : "Curriculum chapters prepared for upcoming arena missions."}
                </p>
              </div>

              <select
                value={activeClassNum}
                onChange={(e) => setActiveClassNum(Number(e.target.value))}
                className="h-9 px-3 rounded-lg border border-input bg-card text-xs font-medium text-foreground"
              >
                <option value={9}>Class 9</option>
                <option value={10}>Class 10</option>
                <option value={11}>Class 11</option>
                <option value={12}>Class 12</option>
              </select>
            </div>

            <div className="space-y-4">
              {SUBJECTS_CLASS_10.map((subject) => (
                <Card key={subject.id}>
                  <CardHeader className="pb-3">
                    <div className="flex items-center gap-3">
                      <Badge variant="secondary" className="font-mono">
                        {subject.code.slice(0, 3)}
                      </Badge>
                      <div>
                        <CardTitle className="text-base">
                          {language === "bn" ? subject.nameBn : subject.nameEn}
                        </CardTitle>
                        <CardDescription className="text-xs">
                          {subject.chapters.length} Chapters
                        </CardDescription>
                      </div>
                    </div>
                  </CardHeader>

                  <CardContent className="space-y-3">
                    {subject.chapters.map((chapter) => (
                      <div
                        key={chapter.id}
                        className="p-4 rounded-lg border border-border bg-secondary/20 flex flex-col sm:flex-row sm:items-center justify-between gap-4"
                      >
                        <div className="space-y-1">
                          <div className="flex items-center gap-2">
                            <Badge variant="outline">Ch {chapter.chapterNumber}</Badge>
                            <span className="text-xs font-medium text-emerald-500">
                              {chapter.masteryPercent}% Mastery
                            </span>
                          </div>
                          <h4 className="text-sm font-semibold text-foreground">
                            {language === "bn" ? chapter.titleBn : chapter.titleEn}
                          </h4>
                          <p className="text-xs text-muted-foreground line-clamp-1 max-w-lg">
                            {language === "bn" ? chapter.summaryBn : chapter.summaryEn}
                          </p>
                        </div>

                        <div className="flex items-center gap-3 shrink-0">
                          <span className="text-xs font-mono text-amber-500 font-semibold">
                            +{chapter.xpReward} XP
                          </span>
                          <Button size="sm" variant="outline" asChild>
                            <Link href={`/app/escape/${chapter.id}`} className="gap-1.5">
                              <span>Open</span>
                              <ArrowRight className="w-3.5 h-3.5" />
                            </Link>
                          </Button>
                        </div>
                      </div>
                    ))}
                  </CardContent>
                </Card>
              ))}
            </div>
          </div>

          {/* Right Sidebar */}
          <div className="space-y-6">
            <Card>
              <CardHeader>
                <CardTitle className="text-base flex items-center gap-2">
                  <Target className="w-4 h-4 text-amber-500" />
                  <span>{language === "bn" ? "দুর্বল অধ্যায়সমূহ" : "Recommended Practice"}</span>
                </CardTitle>
              </CardHeader>
              <CardContent className="space-y-3">
                {WEAK_SPOTS_TANVIR.map((spot, idx) => (
                  <div
                    key={idx}
                    className="p-3.5 rounded-lg border border-border bg-secondary/30 space-y-1.5"
                  >
                    <div className="flex items-center justify-between text-xs font-medium">
                      <span>{language === "bn" ? spot.subjectBn : spot.subject}</span>
                      <span className="font-mono text-amber-500">{spot.accuracy}%</span>
                    </div>
                    <div className="text-xs text-muted-foreground">
                      {language === "bn" ? spot.chapterBn : spot.chapter}
                    </div>
                    <Link
                      href={spot.actionLink}
                      className="inline-flex items-center gap-1 text-xs font-semibold text-foreground hover:underline pt-1"
                    >
                      <span>{spot.suggestedAction}</span>
                      <ArrowRight className="w-3 h-3" />
                    </Link>
                  </div>
                ))}
              </CardContent>
            </Card>

            <Card>
              <CardHeader className="flex flex-row items-center justify-between">
                <CardTitle className="text-base flex items-center gap-2">
                  <Trophy className="w-4 h-4 text-amber-500" />
                  <span>{language === "bn" ? "স্কোরবোর্ড (ডেমো)" : "Leaderboard (Demo)"}</span>
                </CardTitle>
              </CardHeader>
              <CardContent className="space-y-2.5">
                {LEADERBOARD_CLASS_10.map((item) => (
                  <div
                    key={item.handle}
                    className={`p-2.5 rounded-lg border flex items-center justify-between gap-3 text-xs ${
                      item.handle === "@tanvir_09"
                        ? "border-primary/40 bg-secondary"
                        : "border-border bg-card"
                    }`}
                  >
                    <div className="flex items-center gap-2.5">
                      <span className="w-5 text-center font-mono text-muted-foreground">
                        #{item.rank}
                      </span>
                      {/* eslint-disable-next-line @next/next/no-img-element */}
                      <img
                        src={item.avatar}
                        alt={item.name}
                        className="w-7 h-7 rounded-full border border-border object-cover"
                      />
                      <div>
                        <div className="font-semibold text-foreground">{item.name}</div>
                        <div className="text-[11px] font-mono text-muted-foreground">
                          {item.handle}
                        </div>
                      </div>
                    </div>

                    <div className="text-right font-mono">
                      <div className="font-semibold text-foreground">{item.xp} XP</div>
                      <div className="text-[10px] text-muted-foreground">
                        {item.syllabusPct}%
                      </div>
                    </div>
                  </div>
                ))}
              </CardContent>
            </Card>
          </div>
        </div>
      </main>

      <Footer />
    </div>
  );
}
