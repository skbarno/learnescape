"use client";

import React, { useState, Suspense } from "react";
import dynamic from "next/dynamic";
import { useRouter, useSearchParams } from "next/navigation";
import { useAuth, UserRole } from "@/lib/auth-context";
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

function OnboardingInner() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const { user, loginAsCustom, updateUser } = useAuth();
  const { language, setLanguage } = useLanguage();
  const { toast } = useToast();

  const role: UserRole =
    user?.role || (searchParams.get("role") === "teacher" ? "teacher" : "student");

  const [step, setStep] = useState<1 | 2 | 3>(1);
  const [fullName, setFullName] = useState(user?.fullName || "");
  const [username, setUsername] = useState(user?.username || "");
  const [institution, setInstitution] = useState(
    user?.institution === "Self-Learner" ? "" : user?.institution || ""
  );
  const [academicLevel, setAcademicLevel] = useState("Class 10 (SSC Candidate)");
  const [curriculumType, setCurriculumType] = useState("NCTB Bangla Version");
  const [subjectsTaught, setSubjectsTaught] = useState("Physics, Higher Math");
  const [starterId, setStarterId] = useState("aria-vanguard");
  const [error, setError] = useState<string | null>(null);

  const starterOptions = CHARACTERS_3D;
  const selectedHero = getCharacterById(starterId);

  const handleNextStep2 = () => {
    setError(null);
    if (!fullName.trim()) {
      setError(language === "bn" ? "পূর্ণ নাম লিখুন।" : "Please enter your full name.");
      return;
    }
    if (role === "student" && !username.trim()) {
      setError(language === "bn" ? "ইউজারনেম লিখুন।" : "Please choose a @username handle.");
      return;
    }
    setStep(3);
  };

  const handleFinish = () => {
    const cleanHandle =
      username.trim().replace(/^@/, "").replace(/[^a-z0-9_]/gi, "_").toLowerCase() || "scholar";

    const payload = {
      role,
      fullName: fullName.trim() || "Scholar",
      username: cleanHandle,
      institution:
        institution.trim() ||
        (role === "teacher" ? "Partner School" : "Dhaka Residential Model College"),
      academicLevel: role === "teacher" ? subjectsTaught : academicLevel,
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
      title: language === "bn" ? "প্রোফাইল প্রস্তুত" : "Setup complete",
      description:
        language === "bn" ? "ড্যাশবোর্ডে প্রবেশ করছেন।" : "Welcome to your workspace.",
      variant: "success",
    });

    router.push(role === "teacher" ? "/teacher" : "/app");
  };

  return (
    <Card className="w-full max-w-xl">
      <CardContent className="p-6 sm:p-8 space-y-6">
        <div className="space-y-2">
          <div className="flex items-center justify-between text-xs text-muted-foreground">
            <span>
              {language === "bn" ? `ধাপ ${step} / ৩` : `Step ${step} of 3`}
            </span>
            <span className="font-mono">{Math.round((step / 3) * 100)}%</span>
          </div>
          <Progress value={(step / 3) * 100} />
        </div>

        {/* STEP 1: LANGUAGE */}
        {step === 1 && (
          <div className="space-y-5">
            <div className="space-y-1">
              <h1 className="type-h1 text-foreground">
                {language === "bn" ? "আপনার পছন্দের ভাষা বেছে নিন" : "Choose your language"}
              </h1>
              <p className="text-sm text-muted-foreground">
                {language === "bn"
                  ? "পরবর্তীতে যেকোনো সময় ভাষা পরিবর্তন করতে পারবেন।"
                  : "You can switch between English and Bangla at any time."}
              </p>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              {[
                { code: "en" as const, title: "English", sub: "English UI & Curriculum" },
                { code: "bn" as const, title: "বাংলা", sub: "বাংলা ইউআই ও পাঠ্যক্রম" },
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

        {/* STEP 2: GRADE / PROFILE */}
        {step === 2 && (
          <div className="space-y-4">
            <div className="space-y-1">
              <h1 className="type-h1 text-foreground">
                {role === "teacher"
                  ? language === "bn"
                    ? "শিক্ষক প্রোফাইল তথ্য"
                    : "Instructor details"
                  : language === "bn"
                  ? "শ্রেণি ও প্রোফাইল তথ্য"
                  : "Profile & grade level"}
              </h1>
              <p className="text-sm text-muted-foreground">
                {language === "bn"
                  ? "আপনার ড্যাশবোর্ড সাজাতে এই তথ্যগুলো ব্যবহৃত হবে।"
                  : "Personalizes your curriculum chapters and missions."}
              </p>
            </div>

            <FormField
              id="onb-name"
              label={language === "bn" ? "পূর্ণ নাম" : "Full Name"}
              required
            >
              <Input
                id="onb-name"
                value={fullName}
                onChange={(e) => setFullName(e.target.value)}
                placeholder={role === "teacher" ? "Master Rafiqul Islam" : "Rafiul Islam"}
              />
            </FormField>

            <FormField
              id="onb-handle"
              label={language === "bn" ? "ইউজারনেম" : "Handle (@username)"}
              required={role === "student"}
            >
              <Input
                id="onb-handle"
                value={username}
                onChange={(e) => setUsername(e.target.value)}
                placeholder="rafi_builds"
              />
            </FormField>

            <FormField
              id="onb-inst"
              label={language === "bn" ? "শিক্ষাপ্রতিষ্ঠান" : "School / Institution"}
            >
              <Input
                id="onb-inst"
                value={institution}
                onChange={(e) => setInstitution(e.target.value)}
                placeholder="Dhaka Residential Model College"
              />
            </FormField>

            {role === "student" ? (
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <FormField
                  id="onb-class"
                  label={language === "bn" ? "শ্রেণি" : "Grade / Class"}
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
                  </Select>
                </FormField>

                <FormField
                  id="onb-curr"
                  label={language === "bn" ? "মাধ্যম" : "Curriculum"}
                >
                  <Select
                    id="onb-curr"
                    value={curriculumType}
                    onChange={(e) => setCurriculumType(e.target.value)}
                  >
                    <option value="NCTB Bangla Version">NCTB Bangla Version</option>
                    <option value="NCTB English Version">NCTB English Version</option>
                    <option value="Cambridge / Edexcel">Cambridge / Edexcel</option>
                    <option value="Higher Education / Self-Learner">Higher Ed / Self-Learner</option>
                  </Select>
                </FormField>
              </div>
            ) : (
              <FormField
                id="onb-subjects"
                label={language === "bn" ? "পাঠদানের বিষয়" : "Subjects Taught"}
              >
                <Input
                  id="onb-subjects"
                  value={subjectsTaught}
                  onChange={(e) => setSubjectsTaught(e.target.value)}
                  placeholder="Physics, Higher Math"
                />
              </FormField>
            )}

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
                {language === "bn" ? "স্টার্টার ৩ডি ক্যারেক্টার বাছাই করুন" : "Pick your starter character"}
              </h1>
              <p className="text-sm text-muted-foreground">
                {language === "bn"
                  ? "পরে ম্যাচ জিতে আরও ক্যারেক্টার আনলক করতে পারবেন।"
                  : "Preview your companion now and unlock more later with match coins."}
              </p>
            </div>

            <div className="h-[240px] rounded-xl border border-border bg-background/60 overflow-hidden">
              <LazyCharacterStage character={selectedHero} animationState="idle" heightClass="h-full" autoRotate />
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-3 gap-2.5">
              {starterOptions.map((c) => (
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
                  <div className="text-[11px] text-muted-foreground mt-0.5">
                    {c.rarity}
                  </div>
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
                  {language === "bn" ? "ড্যাশবোর্ডে প্রবেশ করুন" : "Enter dashboard"}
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
        <Suspense fallback={<div className="p-8 text-sm text-muted-foreground">Loading setup...</div>}>
          <OnboardingInner />
        </Suspense>
      </div>
    </PublicLayout>
  );
}
