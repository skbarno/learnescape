"use client";

import React, { useState, Suspense } from "react";
import dynamic from "next/dynamic";
import { useRouter } from "next/navigation";
import { useAuth } from "@/lib/auth-context";
import { useLanguage } from "@/lib/language-context";
import { CHARACTERS_3D, getCharacterById } from "@/lib/characters";
import { NCTB_CLASSES } from "@/lib/curriculum-data";
import { PublicLayout } from "@/components/layout/PublicLayout";
import { useToast } from "@/components/shared/ToastProvider";
import { FormField } from "@/components/shared/FormField";
import { Input } from "@/components/ui/input";
import { Select } from "@/components/ui/select";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { Progress } from "@/components/ui/progress";
import { Skeleton } from "@/components/ui/skeleton";
import { ArrowLeft, ArrowRight, CheckCircle2, Globe } from "lucide-react";

const LazyCharacterStage = dynamic(
  () => import("@/components/game3d/CharacterLobbyViewer").then((m) => m.CharacterLobbyViewer),
  { ssr: false, loading: () => <Skeleton className="h-[240px] w-full rounded-xl" /> }
);

const BANNED_HANDLE_WORDS = ["admin", "moderator", "fuck", "shit", "porn", "sex", "bitch", "system"];

function OnboardingInner() {
  const router = useRouter();
  const { user, loginAsCustom, updateUser } = useAuth();
  const { language, setLanguage } = useLanguage();
  const { toast } = useToast();

  const [step, setStep] = useState<1 | 2 | 3>(1);
  const [fullName, setFullName] = useState(user?.fullName || "");
  const [username, setUsername] = useState(user?.username || "");
  const [institution, setInstitution] = useState(
    user?.institution === "স্ব-শিক্ষার্থী" ? "" : user?.institution || ""
  );
  const [academicLevel, setAcademicLevel] = useState("Class 9 (SSC)");
  const [curriculumType, setCurriculumType] = useState("NCTB Bangla Version");
  const [starterId, setStarterId] = useState("aria-vanguard");
  const [error, setError] = useState<string | null>(null);

  const selectedHero = getCharacterById(starterId);

  const handleNextStep2 = () => {
    setError(null);
    if (!fullName.trim()) {
      setError(language === "bn" ? "তোমার নাম লিখো।" : "Please enter your name.");
      return;
    }
    const cleanHandle = username.trim().replace(/^@/, "").toLowerCase();
    if (cleanHandle.length < 3) {
      setError(
        language === "bn"
          ? "কমপক্ষে ৩ অক্ষরের একটি ইউজারনেম দাও।"
          : "Choose a unique username of at least 3 characters."
      );
      return;
    }
    if (!/^[a-z0-9_]+$/i.test(cleanHandle)) {
      setError(
        language === "bn"
          ? "ইউজারনেমে কেবল ইংরেজি অক্ষর, সংখ্যা ও _ ব্যবহার করো।"
          : "Use only letters, numbers, and underscores in your username."
      );
      return;
    }
    if (BANNED_HANDLE_WORDS.some((w) => cleanHandle.includes(w))) {
      setError(
        language === "bn"
          ? "এই ইউজারনেমটি গ্রহণযোগ্য নয়, অন্য নাম চেষ্টা করো।"
          : "This username is reserved or moderated. Please pick another."
      );
      return;
    }

    // Check uniqueness across local accounts
    try {
      const storeRaw = localStorage.getItem("l2s_registered_accounts");
      if (storeRaw) {
        const accounts = JSON.parse(storeRaw) as Record<string, { profile?: { username?: string; email?: string } }>;
        const taken = Object.values(accounts).some(
          (acc) => acc.profile?.username === cleanHandle && acc.profile?.email !== user?.email
        );
        if (taken) {
          setError(
            language === "bn"
              ? "এই ইউজারনেমটি আগে থেকেই ব্যবহৃত হচ্ছে।"
              : "This username is already taken."
          );
          return;
        }
      }
    } catch {}

    setStep(3);
  };

  const handleFinish = () => {
    const cleanHandle =
      username.trim().replace(/^@/, "").replace(/[^a-z0-9_]/gi, "_").toLowerCase() || "scholar";

    const payload = {
      role: "student" as const,
      fullName: fullName.trim() || "শিক্ষার্থী",
      username: cleanHandle,
      institution: institution.trim() || "স্ব-শিক্ষার্থী",
      academicLevel,
      curriculumType,
      equippedCharacterId: starterId,
      unlockedCharacterIds: Array.from(new Set(["aria-vanguard", starterId])),
      preferredLanguage: language,
      hasCompletedOnboarding: true,
    };

    if (user) {
      updateUser(payload);
    } else {
      loginAsCustom(payload);
    }

    toast({
      title: language === "bn" ? "প্রোফাইল প্রস্তুত!" : "Setup complete",
      description:
        language === "bn" ? "ড্যাশবোর্ডে নিয়ে যাওয়া হচ্ছে।" : "Welcome to your dashboard.",
      variant: "success",
    });

    router.push("/app");
  };

  return (
    <Card className="w-full max-w-xl">
      <CardContent className="p-6 sm:p-8 space-y-6">
        <div className="space-y-2">
          <div className="flex items-center justify-between text-xs text-muted-foreground">
            <span>{language === "bn" ? `ধাপ ${step} / ৩` : `Step ${step} of 3`}</span>
            <span className="font-mono">{Math.round((step / 3) * 100)}%</span>
          </div>
          <Progress value={(step / 3) * 100} />
        </div>

        {/* STEP 1: LANGUAGE */}
        {step === 1 && (
          <div className="space-y-5">
            <div className="space-y-1">
              <h1 className="type-h1 text-foreground">
                {language === "bn" ? "তোমার পছন্দের ভাষা বেছে নাও" : "Choose your language"}
              </h1>
              <p className="text-sm text-muted-foreground">
                {language === "bn"
                  ? "যেকোনো সময় উপরের বার থেকে বাংলা বা ইংরেজি বদলানো যাবে।"
                  : "You can switch between Bangla and English anytime from the top bar."}
              </p>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              {[
                { code: "bn" as const, title: "বাংলা", sub: "সহজ বাংলা ইউআই ও গাইড" },
                { code: "en" as const, title: "English", sub: "English UI & Content" },
              ].map((opt) => (
                <button
                  key={opt.code}
                  type="button"
                  onClick={() => setLanguage(opt.code)}
                  className={`rounded-xl border p-4 text-left transition-all flex items-start gap-3 ${
                    language === opt.code
                      ? "border-primary bg-primary/10"
                      : "border-border bg-card hover:bg-muted/50"
                  }`}
                >
                  <Globe className="h-5 w-5 text-primary shrink-0 mt-0.5" />
                  <div>
                    <div className="text-base font-semibold text-foreground">{opt.title}</div>
                    <div className="text-xs text-muted-foreground">{opt.sub}</div>
                  </div>
                </button>
              ))}
            </div>

            <Button size="lg" onClick={() => setStep(2)} className="w-full gap-2">
              <span>{language === "bn" ? "পরবর্তী ধাপ" : "Continue"}</span>
              <ArrowRight className="h-4 w-4" />
            </Button>
          </div>
        )}

        {/* STEP 2: CLASS 1-12 OR OTHERS + UNIQUE MODERATED USERNAME */}
        {step === 2 && (
          <div className="space-y-4">
            <div className="space-y-1">
              <h1 className="type-h1 text-foreground">
                {language === "bn" ? "শ্রেণি ও প্রোফাইল তথ্য" : "Class & profile details"}
              </h1>
              <p className="text-sm text-muted-foreground">
                {language === "bn"
                  ? "তুমি যে শ্রেণি বাছাই করবে, ড্যাশবোর্ডে শুধু সেই শ্রেণির বিষয় দেখাবে।"
                  : "Your dashboard will display only the subjects and chapters for this level."}
              </p>
            </div>

            <FormField
              id="onb-name"
              label={language === "bn" ? "পূর্ণ নাম (প্রাইভেট)" : "Full Name (Private)"}
              required
            >
              <Input
                id="onb-name"
                value={fullName}
                onChange={(e) => setFullName(e.target.value)}
                placeholder={language === "bn" ? "রাফিউল ইসলাম" : "Rafiul Islam"}
              />
            </FormField>

            <FormField
              id="onb-handle"
              label={language === "bn" ? "ইউজারনেম (@username)" : "Unique Username (@handle)"}
              hint={
                language === "bn"
                  ? "বন্ধুদের আমন্ত্রণ ও লিডারবোর্ডে শুধু এই নাম দেখাবে"
                  : "Only this handle is visible publicly to friends and leaderboards"
              }
              required
            >
              <Input
                id="onb-handle"
                value={username}
                onChange={(e) => setUsername(e.target.value)}
                placeholder="rafi_builds"
              />
            </FormField>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <FormField
                id="onb-class"
                label={language === "bn" ? "শ্রেণি (১-১২ বা অন্যান্য)" : "Level (Class 1-12 or Others)"}
              >
                <Select
                  id="onb-class"
                  value={academicLevel}
                  onChange={(e) => setAcademicLevel(e.target.value)}
                >
                  {NCTB_CLASSES.map((c) => (
                    <option key={c.classNumber} value={c.nameEn}>
                      {language === "bn" ? c.nameBn : c.nameEn}
                    </option>
                  ))}
                  <option value="Others">
                    {language === "bn" ? "অন্যান্য (নিজস্ব পিডিএফ আপলোড)" : "Others (Custom PDF/Photo Upload)"}
                  </option>
                </Select>
              </FormField>

              <FormField
                id="onb-curr"
                label={language === "bn" ? "মাধ্যম" : "Curriculum Version"}
              >
                <Select
                  id="onb-curr"
                  value={curriculumType}
                  onChange={(e) => setCurriculumType(e.target.value)}
                >
                  <option value="NCTB Bangla Version">
                    {language === "bn" ? "বাংলা ভার্সন (NCTB)" : "Bangla Version (NCTB)"}
                  </option>
                  <option value="NCTB English Version">
                    {language === "bn" ? "ইংরেজি ভার্সন (NCTB)" : "English Version (NCTB)"}
                  </option>
                </Select>
              </FormField>
            </div>

            <FormField
              id="onb-inst"
              label={language === "bn" ? "বিদ্যালয় (ঐচ্ছিক)" : "School (Optional)"}
            >
              <Input
                id="onb-inst"
                value={institution}
                onChange={(e) => setInstitution(e.target.value)}
                placeholder="Dhaka Residential Model College"
              />
            </FormField>

            {error && <p className="text-xs font-medium text-destructive">{error}</p>}

            <div className="flex items-center gap-2 pt-2">
              <Button type="button" variant="outline" onClick={() => setStep(1)}>
                <ArrowLeft className="h-4 w-4" />
                <span>{language === "bn" ? "পেছনে" : "Back"}</span>
              </Button>
              <Button type="button" onClick={handleNextStep2} className="flex-1 gap-2">
                <span>{language === "bn" ? "পরবর্তী ধাপ" : "Continue"}</span>
                <ArrowRight className="h-4 w-4" />
              </Button>
            </div>
          </div>
        )}

        {/* STEP 3: STARTER CHARACTER */}
        {step === 3 && (
          <div className="space-y-4">
            <div className="space-y-1">
              <h1 className="type-h1 text-foreground">
                {language === "bn" ? "তোমার ৩ডি ক্যারেক্টার বেছে নাও" : "Pick your starter character"}
              </h1>
              <p className="text-sm text-muted-foreground">
                {language === "bn"
                  ? "পরে অধ্যায় জিতে কয়েন দিয়ে নতুন পোশাক ও ক্যারেক্টার নিতে পারবে।"
                  : "Unlock outfits and new characters later with earned coins."}
              </p>
            </div>

            <div className="h-[240px] rounded-xl border border-border bg-background/60 overflow-hidden">
              <LazyCharacterStage character={selectedHero} animationState="idle" heightClass="h-full" autoRotate />
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-3 gap-2.5">
              {CHARACTERS_3D.map((c) => (
                <button
                  key={c.id}
                  type="button"
                  onClick={() => setStarterId(c.id)}
                  className={`rounded-xl border p-3 text-left transition-colors ${
                    starterId === c.id
                      ? "border-primary bg-primary/10"
                      : "border-border bg-card hover:bg-muted/50"
                  }`}
                >
                  <div className="text-xs font-semibold text-foreground">
                    {language === "bn" ? c.nameBn : c.nameEn}
                  </div>
                  <div className="text-[11px] text-muted-foreground mt-0.5">{c.rarity}</div>
                </button>
              ))}
            </div>

            <div className="flex items-center gap-2 pt-2">
              <Button type="button" variant="outline" onClick={() => setStep(2)}>
                <ArrowLeft className="h-4 w-4" />
                <span>{language === "bn" ? "পেছনে" : "Back"}</span>
              </Button>
              <Button type="button" onClick={handleFinish} className="flex-1 gap-2">
                <CheckCircle2 className="h-4 w-4" />
                <span>
                  {language === "bn" ? "ড্যাশবোর্ডে প্রবেশ করো" : "Enter dashboard"}
                </span>
              </Button>
            </div>
          </div>
        )}
      </CardContent>
    </Card>
  );
}

export function OnboardingView() {
  return (
    <PublicLayout>
      <div className="mx-auto flex max-w-3xl items-center justify-center px-4 py-12 sm:py-16">
        <Suspense fallback={<div className="p-8 text-sm text-muted-foreground">লোড হচ্ছে...</div>}>
          <OnboardingInner />
        </Suspense>
      </div>
    </PublicLayout>
  );
}
