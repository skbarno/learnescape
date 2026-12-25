"use client";

import React, { useState } from "react";
import Link from "next/link";
import { useLanguage } from "@/lib/language-context";
import { useAuth } from "@/lib/auth-context";
import {
  analyzeUploadAndSave,
  buildAndSaveCustomEscapeGameAsync,
  GameBuildPlan,
  loadPrivateUploads,
  PrivateUploadRecord,
  proposeGamePlanFromPrompt,
} from "@/lib/game-builder-pipeline";
import { CustomSavedGame, loadCustomSavedGames } from "@/lib/level-blueprint";
import { reportTaskProblem } from "@/lib/task-schemas";
import { AppShell } from "@/components/layout/AppShell";
import { PageHeader } from "@/components/shared/PageHeader";
import { useToast } from "@/components/shared/ToastProvider";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import {
  Sparkles,
  Upload,
  Play,
  Share2,
  ShieldCheck,
  Flag,
  Lock,
  BookOpen,
  Send,
  AlertCircle,
} from "lucide-react";

const PROMPT_SUGGESTIONS_BN = [
  "আলোর প্রতিসরণ নিয়ে একটি গেম বানাও",
  "ভৌত রাশি ও ভার্নিয়ার ক্যালিপার্স গেম",
  "গতি ও ত্বরণ সূত্র নিয়ে ৪ ধাপের গেম",
];

const PROMPT_SUGGESTIONS_EN = [
  "Make a game only on refraction of light",
  "Vernier calipers & measurement quiz game",
  "Kinematics velocity & acceleration 3D escape",
];

export function MyGamesView() {
  const { language, t } = useLanguage();
  const { user } = useAuth();
  const { toast } = useToast();

  const [promptInput, setPromptInput] = useState("");
  const [selectedUploadId, setSelectedUploadId] = useState<string>("");
  const [plan, setPlan] = useState<GameBuildPlan | null>(null);
  const [savedGames, setSavedGames] = useState<CustomSavedGame[]>(() => loadCustomSavedGames());
  const [uploads, setUploads] = useState<PrivateUploadRecord[]>(() =>
    loadPrivateUploads(user?.username)
  );
  const [uploadTextNotes, setUploadTextNotes] = useState("");
  const [lastBuildStatus, setLastBuildStatus] = useState<string | null>(null);
  const [isAnalyzingUpload, setIsAnalyzingUpload] = useState(false);
  const [isBuildingGame, setIsBuildingGame] = useState(false);

  const selectedUpload = uploads.find((u) => u.id === selectedUploadId) || null;

  const handleGeneratePlan = (e: React.FormEvent) => {
    e.preventDefault();
    const query = promptInput.trim() || selectedUpload?.detectedConcepts[0] || "";
    if (!query) return;
    const p = proposeGamePlanFromPrompt(query, selectedUpload);
    setPlan(p);
    setLastBuildStatus(null);
  };

  const handleCompileGame = async () => {
    if (!plan || isBuildingGame) return;
    setIsBuildingGame(true);
    try {
      const { savedGame, verification, usedServerAi } = await buildAndSaveCustomEscapeGameAsync(
        plan,
        selectedUpload,
        language
      );
      setSavedGames(loadCustomSavedGames());
      setLastBuildStatus(
        `${language === "bn" ? verification.summaryBn : verification.summaryEn}${
          usedServerAi ? (language === "bn" ? " · AI দিয়ে সম্পূর্ণ নতুন প্রশ্ন তৈরি হয়েছে!" : " · Generated fresh via AI!") : ""
        }`
      );
      toast({
        title: language === "bn" ? "নতুন ৩ডি গেম তৈরি সম্পন্ন!" : "New Custom 3D Escape Game Ready!",
        description: language === "bn" ? savedGame.titleBn : savedGame.titleEn,
        variant: "success",
      });
    } finally {
      setIsBuildingGame(false);
    }
  };

  const handleUploadFile = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    setIsAnalyzingUpload(true);
    try {
      const res = await analyzeUploadAndSave(file, uploadTextNotes, user?.username, language);
      if (!res.ok || !res.record) {
        toast({
          title: language === "bn" ? "আপলোড বাতিল" : "Upload rejected",
          description: language === "bn" ? res.errorBn : res.errorEn,
        });
        return;
      }

      setUploads(loadPrivateUploads(user?.username));
      setSelectedUploadId(res.record.id);
      const firstTopic = res.record.detectedConcepts[0] || res.record.fileName;
      setPromptInput(firstTopic);
      setPlan(proposeGamePlanFromPrompt(firstTopic, res.record));
      setLastBuildStatus(null);
      toast({
        title: res.usedAi
          ? language === "bn"
            ? "পিডিএফ/ছবি পড়া সম্পন্ন! টপিক শনাক্ত হয়েছে"
            : "Document Analyzed via AI!"
          : language === "bn"
          ? "ব্যক্তিগত নোট সংরক্ষিত"
          : "Private material saved",
        description: res.record.fileName,
        variant: "success",
      });
    } finally {
      setIsAnalyzingUpload(false);
      e.target.value = "";
    }
  };

  const handleShareGame = (game: CustomSavedGame) => {
    const url =
      typeof window !== "undefined"
        ? `${window.location.origin}/app/escape/phy-c9-ch01?customId=${encodeURIComponent(game.id)}`
        : `/app/escape/phy-c9-ch01?customId=${encodeURIComponent(game.id)}`;
    navigator.clipboard?.writeText(url).catch(() => {});
    toast({
      title: language === "bn" ? "গেম লিংক কপি হয়েছে" : "Share link copied",
      description: language === "bn" ? "বন্ধুদের সাথে লিংকটি শেয়ার করতে পারো।" : "Send this link to classmates.",
      variant: "success",
    });
  };

  return (
    <AppShell
      allowedRoles={["student"]}
      breadcrumbs={[
        { label: t("sidebar.dashboard"), href: "/app" },
        { label: language === "bn" ? "আমার গেম ও আপলোড" : "My Games & Uploads" },
      ]}
    >
      <div className="mx-auto max-w-7xl px-4 py-6 sm:px-6 lg:px-8 space-y-6">
        <PageHeader
          badge={language === "bn" ? "গেম বিল্ডার চ্যাটবট" : "Game Builder Chatbot"}
          title={language === "bn" ? "নিজের পছন্দমতো ৩ডি গেম বানাও" : "Create a Game & Private Uploads"}
          description={
            language === "bn"
              ? "যেকোনো টপিক লিখে বলো অথবা তোমার নিজের বই/পিডিএফ আপলোড করো: সিস্টেম পাঠ্যবইয়ের পৃষ্ঠা যাচাই করে খেলার উপযোগী ৩ডি গেম তৈরি করে দেবে।"
              : "Ask the builder chatbot for any concept or upload private study material to compile a validated 3D escape room."
          }
        />

        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
          {/* Left: Chatbot Builder */}
          <Card className="lg:col-span-7">
            <CardHeader>
              <CardTitle className="text-base flex items-center gap-2">
                <Sparkles className="h-4 w-4 text-primary" />
                <span>{language === "bn" ? "নতুন গেম তৈরি করো (চ্যাটবট)" : "Create a Game Chatbot"}</span>
              </CardTitle>
              <CardDescription className="text-xs">
                {language === "bn"
                  ? "তথ্য খোঁজা -> পরিকল্পনা ও পৃষ্ঠা উল্লেখ -> জড-ভ্যালিডেটেড ব্লুপ্রিন্ট -> দ্বিতীয় ধাপে উত্তর যাচাই।"
                  : "Retrieve -> Plan with citations -> Zod Level Blueprint -> Second-pass answer verification."}
              </CardDescription>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="flex flex-wrap gap-1.5">
                {(language === "bn" ? PROMPT_SUGGESTIONS_BN : PROMPT_SUGGESTIONS_EN).map((s) => (
                  <button
                    key={s}
                    type="button"
                    onClick={() => setPromptInput(s)}
                    className="px-2.5 py-1 rounded-full border border-border bg-muted/40 text-[11px] hover:border-primary text-muted-foreground hover:text-foreground transition-colors"
                  >
                    {s}
                  </button>
                ))}
              </div>

              <form onSubmit={handleGeneratePlan} className="flex gap-2">
                <Input
                  value={promptInput}
                  onChange={(e) => setPromptInput(e.target.value)}
                  placeholder={
                    language === "bn"
                      ? "যেমন: আলোর প্রতিসরণ নিয়ে একটি গেম বানাও..."
                      : "e.g. Make a game only on refraction of light..."
                  }
                />
                <Button type="submit" className="gap-1.5 shrink-0">
                  <Send className="h-3.5 w-3.5" />
                  <span>{language === "bn" ? "পরিকল্পনা দেখো" : "Plan"}</span>
                </Button>
              </form>

              {plan && (
                <div className="rounded-xl border border-primary/40 bg-primary/5 p-4 space-y-3 text-xs">
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <div className="font-bold text-sm text-foreground">
                      {language === "bn" ? plan.conceptBn : plan.conceptEn}
                    </div>
                    <Badge variant="outline">{plan.difficulty} · {plan.stationCount} Stations</Badge>
                  </div>

                  <div className="space-y-1 text-muted-foreground">
                    <div>
                      <strong className="text-foreground">{language === "bn" ? "টাস্ক মিক্স:" : "Tasks:"}</strong>{" "}
                      {language === "bn" ? plan.taskMixBn : plan.taskMixEn}
                    </div>
                    <div>
                      <strong className="text-foreground">{language === "bn" ? "উৎস ও পৃষ্ঠা:" : "Citations:"}</strong>{" "}
                      {(language === "bn" ? plan.citationsBn : plan.citationsEn).join(" | ")}
                    </div>
                  </div>

                  {lastBuildStatus && (
                    <div className="flex items-center gap-1.5 rounded-lg bg-emerald-500/15 border border-emerald-500/30 px-3 py-2 text-emerald-300 font-semibold">
                      <ShieldCheck className="h-4 w-4 shrink-0" />
                      <span>{lastBuildStatus}</span>
                    </div>
                  )}

                  <div className="flex flex-wrap gap-2 pt-1">
                    <Button type="button" size="sm" disabled={isBuildingGame} onClick={handleCompileGame} className="gap-1.5">
                      <Sparkles className={`h-3.5 w-3.5 ${isBuildingGame ? "animate-spin" : ""}`} />
                      <span>
                        {isBuildingGame
                          ? language === "bn"
                            ? "এআই দিয়ে নতুন ৩ডি গেম ও প্রশ্ন তৈরি হচ্ছে..."
                            : "Generating Custom 3D Game..."
                          : language === "bn"
                          ? "গেম তৈরি ও সেভ করো"
                          : "Verify & Build 3D Game"}
                      </span>
                    </Button>
                  </div>
                </div>
              )}
            </CardContent>
          </Card>

          {/* Right: "Others" Private Upload Panel */}
          <Card className="lg:col-span-5">
            <CardHeader>
              <CardTitle className="text-base flex items-center gap-2">
                <Upload className="h-4 w-4 text-primary" />
                <span>{language === "bn" ? "নিজস্ব পিডিএফ / ছবি আপলোড (অন্যান্য)" : "Upload Study Material (Others)"}</span>
              </CardTitle>
              <CardDescription className="text-xs flex items-center gap-1.5">
                <Lock className="h-3.5 w-3.5 text-emerald-500 shrink-0" />
                <span>
                  {language === "bn"
                    ? "আপলোড ডিফল্টভাবে একান্ত ব্যক্তিগত। শুধু অনুমোদিত বই বা নোট আপলোড করুন (সর্বোচ্চ ১০ মেগাবাইট)।"
                    : "Private to you by default. Upload only material you have the right to use (max 10 MB / 25 pages)."}
                </span>
              </CardDescription>
            </CardHeader>
            <CardContent className="space-y-3 text-xs">
              <Input
                value={uploadTextNotes}
                onChange={(e) => setUploadTextNotes(e.target.value)}
                placeholder={language === "bn" ? "ঐচ্ছিক: পাতার বিষয় বা সংক্ষিপ্ত নোট লিখুন" : "Optional topic note for OCR check"}
              />
              <label className="flex cursor-pointer flex-col items-center justify-center rounded-xl border-2 border-dashed border-primary/40 bg-primary/5 p-5 text-center hover:bg-primary/10 transition-colors">
                <Upload className={`h-6 w-6 text-primary mb-1.5 ${isAnalyzingUpload ? "animate-bounce" : ""}`} />
                <span className="font-semibold text-foreground">
                  {isAnalyzingUpload
                    ? language === "bn"
                      ? "পিডিএফ বা ছবি পড়ে টপিক শনাক্ত করা হচ্ছে..."
                      : "Reading document & detecting topics..."
                    : language === "bn"
                    ? "PDF বা বইয়ের পাতার ছবি বেছে নিন"
                    : "Select PDF or Book Page Image"}
                </span>
                <span className="text-[11px] text-muted-foreground mt-0.5">
                  PDF, PNG, JPG · Max 10 MB
                </span>
                <input
                  type="file"
                  accept=".pdf,image/png,image/jpeg,image/webp,.txt"
                  disabled={isAnalyzingUpload}
                  onChange={handleUploadFile}
                  className="hidden"
                />
              </label>

              {uploads.length > 0 && (
                <div className="space-y-2 pt-2">
                  <div className="font-semibold text-muted-foreground">
                    {language === "bn" ? "আমার ব্যক্তিগত আপলোড:" : "Your Private Uploads:"}
                  </div>
                  {uploads.slice(0, 3).map((u) => (
                    <div
                      key={u.id}
                      className="rounded-lg border border-border bg-card p-2.5 space-y-1.5"
                    >
                      <div className="flex items-center justify-between gap-2">
                        <span className="font-semibold truncate">{u.fileName}</span>
                        <Badge variant="outline" className="text-[10px]">
                          Private
                        </Badge>
                      </div>
                      <div className="flex flex-wrap gap-1">
                        {u.detectedConcepts.map((c) => (
                          <button
                            key={c}
                            type="button"
                            onClick={() => {
                              setSelectedUploadId(u.id);
                              setPromptInput(c);
                              setPlan(proposeGamePlanFromPrompt(c, u));
                            }}
                            className="px-2 py-0.5 rounded bg-primary/10 text-primary text-[10px] font-semibold hover:bg-primary/20"
                          >
                            + {c}
                          </button>
                        ))}
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </CardContent>
          </Card>
        </div>

        {/* Saved Custom Games List ("My Games") */}
        <Card>
          <CardHeader>
            <CardTitle className="text-base flex items-center gap-2">
              <BookOpen className="h-4 w-4 text-primary" />
              <span>{language === "bn" ? `আমার তৈরি গেমসমূহ (${savedGames.length})` : `My Saved Games (${savedGames.length})`}</span>
            </CardTitle>
          </CardHeader>
          <CardContent className="space-y-3">
            {savedGames.length === 0 ? (
              <div className="rounded-xl border border-dashed border-border p-6 text-center text-xs text-muted-foreground flex flex-col items-center gap-2">
                <AlertCircle className="h-5 w-5 text-muted-foreground" />
                <span>
                  {language === "bn"
                    ? "এখনো কোনো কাস্টম গেম তৈরি হয়নি। উপরের চ্যাটবট থেকে তোমার প্রথম গেম তৈরি করো!"
                    : "No custom games yet. Use the Game Builder Chatbot above to create your first 3D chapter game."}
                </span>
              </div>
            ) : (
              savedGames.map((g) => (
                <div
                  key={g.id}
                  className="flex flex-wrap items-center justify-between gap-3 rounded-xl border border-border bg-card p-4 text-xs"
                >
                  <div className="space-y-1 min-w-0">
                    <div className="flex flex-wrap items-center gap-2">
                      <span className="text-sm font-bold text-foreground">
                        {language === "bn" ? g.titleBn : g.titleEn}
                      </span>
                      <Badge variant="outline" className="text-[10px]">
                        AI-generated from {g.sourceLabel}
                      </Badge>
                    </div>
                    <div className="text-muted-foreground">
                      Blueprint ID: {g.blueprint.id} · Theme: {g.blueprint.worldTheme}
                    </div>
                  </div>

                  <div className="flex flex-wrap items-center gap-2">
                    <Button asChild size="sm" className="gap-1.5">
                      <Link href={`/app/escape/phy-c9-ch01?customId=${encodeURIComponent(g.id)}`}>
                        <Play className="h-3.5 w-3.5" />
                        <span>{language === "bn" ? "এখনই খেলো" : "Play Now"}</span>
                      </Link>
                    </Button>
                    <Button
                      size="sm"
                      variant="outline"
                      onClick={() => handleShareGame(g)}
                      className="gap-1.5"
                    >
                      <Share2 className="h-3.5 w-3.5" />
                      <span>{language === "bn" ? "শেয়ার" : "Share"}</span>
                    </Button>
                    <Button
                      size="sm"
                      variant="ghost"
                      onClick={() => {
                        reportTaskProblem({
                          taskId: g.id,
                          chapterId: g.blueprint.chapterId,
                          reason: "User reported generated game blueprint",
                          reportedBy: user?.username || "student",
                        });
                        toast({
                          title: language === "bn" ? "রিপোর্ট পাঠানো হয়েছে" : "Reported to admin",
                          variant: "success",
                        });
                      }}
                      className="gap-1 text-muted-foreground"
                    >
                      <Flag className="h-3.5 w-3.5" />
                      <span>{language === "bn" ? "রিপোর্ট" : "Report"}</span>
                    </Button>
                  </div>
                </div>
              ))
            )}
          </CardContent>
        </Card>
      </div>
    </AppShell>
  );
}
