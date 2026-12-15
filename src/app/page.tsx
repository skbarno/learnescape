"use client";

import React, { useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useLanguage } from "@/lib/language-context";
import { useAuth } from "@/lib/auth-context";
import {
  CHARACTERS_3D,
  SharedAnimationKey,
  getCharacterById,
} from "@/lib/characters";
import { CharacterLobbyViewer } from "@/components/game3d/CharacterLobbyViewer";
import { Navbar } from "@/components/layout/Navbar";
import { Footer } from "@/components/layout/Footer";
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
import { Separator } from "@/components/ui/separator";
import {
  ArrowRight,
  Coins,
  Gamepad2,
  Users,
  Shield,
  CheckCircle2,
  Circle,
  Camera,
} from "lucide-react";

const ANIMATION_CONTROLS: { key: SharedAnimationKey; labelEn: string; labelBn: string }[] = [
  { key: "idle", labelEn: "Idle", labelBn: "স্ট্যান্ড" },
  { key: "walk", labelEn: "Walk", labelBn: "হাঁটা" },
  { key: "run", labelEn: "Run", labelBn: "দৌড়" },
  { key: "sneak", labelEn: "Combat Stance", labelBn: "কমব্যাট" },
  { key: "victory", labelEn: "Victory Dance", labelBn: "ভিক্টরি" },
];

const BUILD_STEPS = [
  { step: 1, titleEn: "Character standing & animating on hero stage", titleBn: "হিরো স্টেজে ৩ডি ক্যারেক্টার ও অ্যানিমেশন", done: true },
  { step: 2, titleEn: "Movement and camera in test map", titleBn: "টেস্ট ম্যাপে মুভমেন্ট ও ক্যামেরা", done: false },
  { step: 3, titleEn: "Energy blasters, bots, and supply questions", titleBn: "এনার্জি ব্লাস্টার, বট ও প্রশ্ন ক্র্যাট", done: false },
  { step: 4, titleEn: "Full CC0 map, shrinking zone, minimap & audio", titleBn: "সম্পূর্ণ ম্যাপ, সেফ জোন, মিনিম্যাপ ও সাউন্ড", done: false },
  { step: 5, titleEn: "2-8 player multiplayer synchronization", titleBn: "২-৮ জন প্লেয়ার মাল্টিপ্লেয়ার সিঙ্ক", done: false },
];

export default function LandingPage() {
  const { language } = useLanguage();
  const { user, loginAsDemoStudent } = useAuth();
  const router = useRouter();

  const [previewCharId, setPreviewCharId] = useState<string>(
    user?.equippedCharacterId || "aria-vanguard"
  );
  const [animState, setAnimState] = useState<SharedAnimationKey>("idle");
  const previewChar = getCharacterById(previewCharId);

  const handleOpenDashboard = () => {
    loginAsDemoStudent();
    router.push("/app");
  };

  return (
    <div className="min-h-screen flex flex-col bg-background text-foreground">
      <Navbar />

      <main className="flex-1">
        {/* Hero Section */}
        <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10 lg:py-16">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-12 items-center">
            {/* Left Copy & Controls */}
            <div className="lg:col-span-5 space-y-6">
              <div className="flex items-center gap-2">
                <Badge variant="success">Step 1 Active</Badge>
                <Badge variant="secondary">3D Hero Stage</Badge>
              </div>

              <div className="space-y-4">
                <h1 className="text-3xl sm:text-5xl font-bold tracking-tight text-foreground leading-[1.12]">
                  {language === "bn"
                    ? "৩ডি অ্যারেনায় খেলে ও সমাধান করে পড়াশোনা জয় করুন।"
                    : "Learn through playable 3D arenas, not passive memorization."}
                </h1>
                <p className="text-base text-muted-foreground leading-relaxed">
                  {language === "bn"
                    ? "রিয়েল মিক্সামো রিগড ৩ডি ক্যারেক্টার, এইচডিআরআই লাইটিং এবং মসৃণ অ্যানিমেশন ব্লেন্ডিং সহ হিরো স্টেজ। গেম খেলে গোল্ড কয়েন অর্জন করুন এবং নতুন ক্যারেক্টার আনলক করুন।"
                    : "Rigged humanoid Mixamo characters lit with studio HDRI reflections, soft shadows, and shared locomotion blending. Answer questions, win matches, and earn coins to unlock new heroes."}
                </p>
              </div>

              <div className="flex flex-wrap gap-3 pt-1">
                <Button size="lg" asChild>
                  <Link href="/app/tutor" className="gap-2">
                    <span>{language === "bn" ? "এআই শিক্ষক স্টুডিও" : "Open AI Teacher Studio"}</span>
                    <ArrowRight className="w-4 h-4" />
                  </Link>
                </Button>

                <Button variant="secondary" size="lg" asChild>
                  <Link href="/app/armory" className="gap-2">
                    <Coins className="w-4 h-4 text-amber-500" />
                    <span>
                      {language === "bn" ? "ক্যারেক্টার ভল্ট" : "Character Vault"}
                    </span>
                  </Link>
                </Button>

                <Button variant="outline" size="lg" onClick={handleOpenDashboard}>
                  <span>{language === "bn" ? "ড্যাশবোর্ড" : "Dashboard"}</span>
                </Button>
              </div>

              {/* Clean Build Progress Card */}
              <Card>
                <CardHeader className="pb-3 pt-5 px-5">
                  <CardTitle className="text-sm font-semibold">
                    {language === "bn" ? "ডেভেলপমেন্ট ধাপসমূহ" : "Development Roadmap"}
                  </CardTitle>
                  <CardDescription className="text-xs">
                    {language === "bn"
                      ? "প্রতিটি ধাপ লাইভ পরীক্ষা করে অনুমোদনের পর পরবর্তী ধাপ শুরু হবে।"
                      : "Built step-by-step with live verification at every milestone."}
                  </CardDescription>
                </CardHeader>
                <CardContent className="px-5 pb-5 space-y-2.5">
                  {BUILD_STEPS.map((item) => (
                    <div
                      key={item.step}
                      className="flex items-center gap-2.5 text-xs"
                    >
                      {item.done ? (
                        <CheckCircle2 className="w-4 h-4 text-emerald-500 shrink-0" />
                      ) : (
                        <Circle className="w-4 h-4 text-muted-foreground/50 shrink-0" />
                      )}
                      <span
                        className={
                          item.done
                            ? "font-medium text-foreground"
                            : "text-muted-foreground"
                        }
                      >
                        {item.step}. {language === "bn" ? item.titleBn : item.titleEn}
                      </span>
                    </div>
                  ))}
                </CardContent>
              </Card>
            </div>

            {/* Right Interactive 3D Hero Stage */}
            <div className="lg:col-span-7">
              <Card className="overflow-hidden">
                <CardHeader className="flex flex-row items-center justify-between border-b border-border py-4 px-6">
                  <div>
                    <CardTitle className="text-base">
                      {language === "bn" ? previewChar.nameBn : previewChar.nameEn}
                    </CardTitle>
                    <CardDescription className="text-xs mt-0.5">
                      {language === "bn" ? previewChar.titleBn : previewChar.titleEn} &middot; Drag 3D stage to rotate
                    </CardDescription>
                  </div>
                  <div className="flex items-center gap-2">
                    <Badge variant="secondary">{previewChar.rarity}</Badge>
                    <Badge variant="warning" className="gap-1">
                      <Coins className="w-3 h-3" />
                      {previewChar.price === 0 ? "Free" : `${previewChar.price} Coins`}
                    </Badge>
                  </div>
                </CardHeader>

                {/* Unobstructed 3D Canvas */}
                <div className="bg-gradient-to-b from-zinc-900/60 to-zinc-950/90 dark:from-zinc-900/70 dark:to-zinc-950">
                  <CharacterLobbyViewer
                    character={previewChar}
                    animationState={animState}
                    heightClass="h-[440px] sm:h-[500px]"
                  />
                </div>

                <Separator />

                {/* Clean Controls Below Canvas */}
                <CardFooter className="flex-col items-stretch gap-4 p-5 bg-card">
                  {/* Animation Switcher */}
                  <div className="flex flex-wrap items-center gap-1.5">
                    <span className="text-xs font-medium text-muted-foreground mr-2">
                      Animation:
                    </span>
                    {ANIMATION_CONTROLS.map((anim) => (
                      <Button
                        key={anim.key}
                        size="sm"
                        variant={animState === anim.key ? "default" : "outline"}
                        onClick={() => setAnimState(anim.key)}
                      >
                        {language === "bn" ? anim.labelBn : anim.labelEn}
                      </Button>
                    ))}
                  </div>

                  {/* Character Selector */}
                  <div className="grid grid-cols-1 sm:grid-cols-3 gap-2.5">
                    {CHARACTERS_3D.map((c) => {
                      const active = previewCharId === c.id;
                      return (
                        <button
                          key={c.id}
                          onClick={() => setPreviewCharId(c.id)}
                          className={`p-3 rounded-lg border text-left transition-colors flex items-center gap-2.5 ${
                            active
                              ? "border-primary bg-secondary"
                              : "border-border bg-background hover:bg-secondary/50"
                          }`}
                        >
                          <span
                            className="w-2.5 h-2.5 rounded-full shrink-0"
                            style={{ backgroundColor: c.accentHex }}
                          />
                          <div className="min-w-0">
                            <div className="text-xs font-semibold text-foreground truncate">
                              {language === "bn" ? c.nameBn : c.nameEn}
                            </div>
                            <div className="text-[11px] text-muted-foreground truncate">
                              {c.rarity} &middot; {c.price === 0 ? "Free" : `${c.price} Coins`}
                            </div>
                          </div>
                        </button>
                      );
                    })}
                  </div>
                </CardFooter>
              </Card>
            </div>
          </div>
        </section>

        <Separator />

        {/* Overview Pillars (Clean shadcn 4-column cards) */}
        <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-14 space-y-8">
          <div className="max-w-2xl space-y-2">
            <h2 className="text-2xl font-bold tracking-tight text-foreground">
              {language === "bn" ? "মূল গেমিং আর্কিটেকচার" : "Core Arena Design"}
            </h2>
            <p className="text-sm text-muted-foreground">
              {language === "bn"
                ? "শিক্ষার্থীদের জন্য তৈরি থার্ড-পারসন এনার্জি অ্যারেনা, যেখানে সঠিক উত্তর ও খাতায় সমাধানই জয়ের চাবিকাঠি।"
                : "Design specification for the non-lethal battle arena currently under step-by-step construction."}
            </p>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5">
            {[
              {
                icon: Shield,
                title: language === "bn" ? "রিগড ৩ডি ক্যারেক্টার" : "Rigged Humanoid Models",
                desc: language === "bn"
                  ? "মিক্সামো জিএলবি মডেল, HDRI রিফ্লেকশন এবং শেয়ার্ড অ্যানিমেশন ব্লেন্ডিং।"
                  : "Mixamo GLB models with PBR materials, HDRI environment lighting, and smooth cross-fade blending.",
              },
              {
                icon: Gamepad2,
                title: language === "bn" ? "সাপ্লাই ক্র্যাট প্রশ্ন" : "Supply Crate Challenges",
                desc: language === "bn"
                  ? "ম্যাপের সাপ্লাই ক্র্যাটে পাঠ্যবইয়ের প্রশ্ন সঠিক উত্তর দিয়ে এনার্জি ও শিল্ড সংগ্রহ।"
                  : "Non-lethal energy blaster matches where solving curriculum questions unlocks shields and power-ups.",
              },
              {
                icon: Coins,
                title: language === "bn" ? "গোল্ড কয়েন ইকোনমি" : "Gold Coin Progression",
                desc: language === "bn"
                  ? "ম্যাচ খেলে কয়েন জমিয়ে ভল্ট থেকে নতুন ৩ডি ক্যারেক্টার আনলক করুন।"
                  : "Earn Gold Coins from completed objectives and spend them in the Character Vault to unlock heroes.",
              },
              {
                icon: Users,
                title: language === "bn" ? "২ থেকে ৮ জন মাল্টিপ্লেয়ার" : "2-8 Player Matches",
                desc: language === "bn"
                  ? "৩ থেকে ৫ মিনিটের দ্রুত ম্যাচ, বট সাপোর্ট, শ্রিঙ্কিং জোন এবং মোবাইল কন্ট্রোল।"
                  : "3 to 5 minute target matches with shrinking safe zone, minimap, aim assist, and bot backfill.",
              },
            ].map((item) => {
              const Icon = item.icon;
              return (
                <Card key={item.title}>
                  <CardHeader className="pb-2">
                    <div className="w-9 h-9 rounded-lg bg-secondary flex items-center justify-center mb-2">
                      <Icon className="w-4 h-4 text-foreground" />
                    </div>
                    <CardTitle className="text-base">{item.title}</CardTitle>
                  </CardHeader>
                  <CardContent>
                    <p className="text-xs text-muted-foreground leading-relaxed">
                      {item.desc}
                    </p>
                  </CardContent>
                </Card>
              );
            })}
          </div>
        </section>

        {/* System Status Note */}
        <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pb-14">
          <Card className="bg-secondary/30">
            <CardContent className="p-6 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
              <div className="flex items-start gap-3">
                <Camera className="w-5 h-5 text-muted-foreground shrink-0 mt-0.5" />
                <div className="space-y-1">
                  <div className="text-sm font-semibold text-foreground">
                    {language === "bn"
                      ? "খাতা ভেরিফিকেশন ও এনসিটিবি কারিকুলাম ইন্টিগ্রেশন"
                      : "Curriculum & Khata Verification Built In"}
                  </div>
                  <p className="text-xs text-muted-foreground">
                    {language === "bn"
                      ? "ভবিষ্যৎ ধাপে প্রশ্ন ও খাতার প্রমাণ যুক্ত করা হবে। বর্তমানে প্রদর্শিত ম্যাচ সংখ্যাগুলো (২-৮ প্লেয়ার, ৩-৫ মিনিট) ডিজাইন টার্গেট।"
                      : "Verified assets currently loaded: 3 Mixamo GLB models and 1 CC0 studio HDRI. Match specs (2-8 players, 3-5 min) reflect design targets for Steps 3-5."}
                  </p>
                </div>
              </div>
              <Button variant="outline" size="sm" asChild className="shrink-0">
                <Link href="/docs">Read Technical Docs</Link>
              </Button>
            </CardContent>
          </Card>
        </section>
      </main>

      <Footer />
    </div>
  );
}
