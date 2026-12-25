"use client";

import React, { useState } from "react";
import Link from "next/link";
import dynamic from "next/dynamic";
import { useLanguage } from "@/lib/language-context";
import { useAuth } from "@/lib/auth-context";
import { getCharacterById } from "@/lib/characters";
import { AppShell } from "@/components/layout/AppShell";
import { PageHeader } from "@/components/shared/PageHeader";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Card, CardContent } from "@/components/ui/card";
import { Skeleton } from "@/components/ui/skeleton";
import {
  Play,
  Coins,
  FlaskConical,
  BookOpen,
  Shirt,
  TrendingUp,
  MonitorSmartphone,
  Sparkles,
  Users,
} from "lucide-react";

const LazyCharacterStage = dynamic(
  () => import("@/components/game3d/CharacterLobbyViewer").then((m) => m.CharacterLobbyViewer),
  { ssr: false, loading: () => <Skeleton className="h-[280px] w-full rounded-xl" /> }
);

export function ArenaHubView() {
  const { language, t } = useLanguage();
  const { user } = useAuth();
  const equippedChar = getCharacterById(user?.equippedCharacterId);
  const [lowPower2D, setLowPower2D] = useState(false);

  return (
    <AppShell
      allowedRoles={["student"]}
      breadcrumbs={[
        { label: t("sidebar.dashboard"), href: "/app" },
        { label: t("sidebar.arena") },
      ]}
    >
      <div className="mx-auto max-w-7xl px-4 py-6 sm:px-6 lg:px-8 space-y-6">
        <PageHeader
          badge={language === "bn" ? "৩-কক্ষ বিজ্ঞান ল্যাব" : "3-Room Science Lab"}
          title={
            language === "bn"
              ? "বিজ্ঞান ল্যাব এস্কেপ (পদার্থবিজ্ঞান অধ্যায় ১)"
              : "Escape the Science Lab (Physics Ch. 1)"
          }
          description={
            language === "bn"
              ? "স্কুল বন্ধ হওয়ার পর পদার্থবিজ্ঞান ল্যাবে তালা পড়েছে! ৭টি বাস্তব যন্ত্রের ধাঁধা সমাধান করে কোড জোগাড় করো এবং দরজা খুলে বের হও।"
              : "You are locked inside the school Science Lab! Solve 7 interactive stations across 3 connected rooms to unlock the exit door."
          }
          actions={
            <Button
              type="button"
              variant={lowPower2D ? "default" : "outline"}
              size="sm"
              onClick={() => setLowPower2D((v) => !v)}
              className="gap-1.5"
            >
              <MonitorSmartphone className="h-4 w-4" />
              <span>
                {lowPower2D
                  ? language === "bn"
                    ? "হালকা ২ডি প্রিভিউ: চালু"
                    : "Light 2D Mode: ON"
                  : language === "bn"
                  ? "কম্পিউটার/ফোন সাশ্রয়ী মোড"
                  : "Low-Power Preview"}
              </span>
            </Button>
          }
        />

        {/* Quick Portals */}
        <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
          {[
            { href: "/app/escape/phy-c9-ch01", icon: Play, labelBn: "বিজ্ঞান ল্যাবে প্রবেশ", labelEn: "Enter Science Lab" },
            { href: "/app", icon: BookOpen, labelBn: "সব অধ্যায়", labelEn: "Chapters" },
            { href: "/app/armory", icon: Shirt, labelBn: "ড্রেসিং রুম", labelEn: "Wardrobe" },
            { href: "/app/progress", icon: TrendingUp, labelBn: "অগ্রগতি", labelEn: "Progress" },
          ].map((portal) => (
            <Link
              key={portal.labelEn}
              href={portal.href}
              className="rounded-xl border border-border bg-card hover:border-primary/50 hover:bg-primary/5 p-3.5 flex items-center gap-3 transition-colors"
            >
              <div className="h-9 w-9 rounded-lg bg-primary/15 text-primary flex items-center justify-center shrink-0">
                <portal.icon className="h-4 w-4" />
              </div>
              <span className="text-xs sm:text-sm font-semibold text-foreground">
                {language === "bn" ? portal.labelBn : portal.labelEn}
              </span>
            </Link>
          ))}
        </div>

        <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
          {/* Character Stage OR Low-Power Card */}
          <Card className="lg:col-span-5 overflow-hidden">
            <CardContent className="p-5 space-y-4">
              <div className="flex items-center justify-between">
                <div>
                  <div className="text-xs text-muted-foreground">
                    {language === "bn" ? "সক্রিয় শিক্ষার্থী চরিত্র" : "Active Explorer"}
                  </div>
                  <div className="text-base font-semibold text-foreground">
                    @{user?.username || "learner"} · {language === "bn" ? equippedChar.nameBn : equippedChar.nameEn}
                  </div>
                </div>
                <Button asChild size="sm" variant="outline">
                  <Link href="/app/armory">
                    {language === "bn" ? "পোশাক বদলাও" : "Wardrobe"}
                  </Link>
                </Button>
              </div>

              {lowPower2D ? (
                <div className="h-[280px] rounded-xl border border-dashed border-primary/40 bg-primary/5 p-6 flex flex-col items-center justify-center text-center space-y-3">
                  <Sparkles className="h-8 w-8 text-primary" />
                  <div className="text-sm font-bold text-foreground">
                    {language === "bn" ? "হালকা ২ডি সাশ্রয়ী মোড সক্রিয়" : "Low-Power 2D Preview Active"}
                  </div>
                </div>
              ) : (
                <div className="h-[280px] rounded-xl border border-border bg-background/60 overflow-hidden">
                  <LazyCharacterStage
                    character={equippedChar}
                    animationState="idle"
                    heightClass="h-full"
                    autoRotate
                  />
                </div>
              )}
            </CardContent>
          </Card>

          {/* Featured Enclosed Science Lab Card (Replaces Legacy Plaza Worlds) */}
          <div className="lg:col-span-7 flex flex-col gap-4">
            <Card className="border-emerald-500/40 bg-emerald-500/5">
              <CardContent className="p-6 space-y-4">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <Badge variant="outline" className="gap-1.5 border-emerald-500/40 text-emerald-400">
                    <FlaskConical className="h-3.5 w-3.5" />
                    <span>{language === "bn" ? "৯ম-১০ম পদার্থবিজ্ঞান · অধ্যায় ১" : "Physics Class 9-10 · Ch. 1"}</span>
                  </Badge>
                  <span className="inline-flex items-center gap-1 text-xs font-mono font-bold text-amber-400">
                    <Coins className="h-3.5 w-3.5" />
                    +815 Coins
                  </span>
                </div>

                <div>
                  <h2 className="text-xl font-bold text-foreground">
                    {language === "bn"
                      ? "বিজ্ঞান ল্যাব এস্কেপ: ভৌত রাশি এবং তাদের পরিমাপ"
                      : "Escape the Science Lab: Physical Quantities & Measurement"}
                  </h2>
                  <p className="text-xs sm:text-sm text-muted-foreground mt-1.5 leading-relaxed">
                    {language === "bn"
                      ? "প্রধান ল্যাব, সূক্ষ্ম যন্ত্রপাতি কক্ষ ও প্রফেসরের নিয়ন্ত্রণ কক্ষ জুড়ে ৭টি বাস্তব যন্ত্র: হোয়াইটবোর্ড, ভার্নিয়ার ক্যালিপার্স, স্ক্রু গজ (শূন্য ত্রুটি), কম্পিউটার MCQ, সৃজনশীল প্রশ্ন, খাতা যাচাই ও বহির্গমন দরজা।"
                      : "Explore 3 connected lab rooms with 7 hands-on stations: Whiteboard SI match, Vernier Caliper, Screw Gauge zero-error, Terminal MCQs, Creative Q (a-d), Notebook Vision Check, and Security Exit Door."}
                  </p>
                </div>

                <div className="grid grid-cols-2 sm:grid-cols-4 gap-2 text-[11px]">
                  {[
                    language === "bn" ? "১. হোয়াইটবোর্ড (SI)" : "1. Whiteboard SI",
                    language === "bn" ? "২. ভার্নিয়ার ক্যালিপার্স" : "2. Vernier Caliper",
                    language === "bn" ? "৩. স্ক্রু গজ ও ত্রুটি" : "3. Screw Gauge",
                    language === "bn" ? "৪-৭. টার্মিনাল, CQ, খাতা" : "4-7. MCQ, CQ, Exit",
                  ].map((tag) => (
                    <div key={tag} className="rounded-lg border border-border bg-card/70 px-2.5 py-1.5 font-medium text-foreground truncate">
                      {tag}
                    </div>
                  ))}
                </div>

                <div className="flex flex-wrap gap-3 pt-1">
                  <Button asChild size="lg" className="gap-2">
                    <Link href="/app/escape/phy-c9-ch01">
                      <Play className="h-4 w-4" />
                      <span>{language === "bn" ? "একক খেলো (ল্যাবে প্রবেশ)" : "Play Solo Lab"}</span>
                    </Link>
                  </Button>
                  <Button asChild size="lg" variant="outline" className="gap-2">
                    <Link href="/app/escape/phy-c9-ch01?mode=race">
                      <Users className="h-4 w-4" />
                      <span>{language === "bn" ? "সহপাঠী রেস মোড" : "Multiplayer Race"}</span>
                    </Link>
                  </Button>
                </div>
              </CardContent>
            </Card>
          </div>
        </div>
      </div>
    </AppShell>
  );
}
