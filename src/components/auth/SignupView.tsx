"use client";

import React, { useState, Suspense } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useAuth } from "@/lib/auth-context";
import { useLanguage } from "@/lib/language-context";
import { PublicLayout } from "@/components/layout/PublicLayout";
import { useToast } from "@/components/shared/ToastProvider";
import { FormField } from "@/components/shared/FormField";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { GraduationCap, ArrowRight, AlertCircle, Shield } from "lucide-react";

function SignupFormInner() {
  const router = useRouter();
  const { registerAccount, loginWithGoogleFirebase, loginAsCustom } = useAuth();
  const { language } = useLanguage();
  const { toast } = useToast();

  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [confirm, setConfirm] = useState("");
  const [isUnder13, setIsUnder13] = useState(false);
  const [parentalConsent, setParentalConsent] = useState(false);
  const [googleLoading, setGoogleLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);

    if (!email.trim() || !email.includes("@")) {
      setError(
        language === "bn" ? "সঠিক ইমেইল ঠিকানা লিখুন।" : "Please enter a valid email address."
      );
      return;
    }
    if (password.length < 6) {
      setError(
        language === "bn"
          ? "পাসওয়ার্ড কমপক্ষে ৬ অক্ষরের হতে হবে।"
          : "Password must be at least 6 characters."
      );
      return;
    }
    if (password !== confirm) {
      setError(
        language === "bn" ? "পাসওয়ার্ড দুটি মিলছে না।" : "Passwords do not match."
      );
      return;
    }
    if (isUnder13 && !parentalConsent) {
      setError(
        language === "bn"
          ? "১৩ বছরের নিচে হলে অভিভাবকের সম্মতি নিশ্চিত করুন।"
          : "Parental consent is required for learners under 13."
      );
      return;
    }

    const res = registerAccount({
      email,
      password,
      role: "student",
      isUnder13,
      parentalConsentAccepted: isUnder13 ? parentalConsent : true,
    });
    if (!res.ok) {
      setError(res.error || (language === "bn" ? "নিবন্ধন সম্পন্ন হয়নি।" : "Registration failed."));
      return;
    }

    toast({
      title: language === "bn" ? "অ্যাকাউন্ট তৈরি হয়েছে" : "Account created",
      description:
        language === "bn" ? "শ্রেণি ও প্রোফাইল সেটআপ সম্পন্ন করুন।" : "Complete your class setup.",
      variant: "success",
    });
    router.push("/onboarding");
  };

  return (
    <Card className="w-full">
      <CardContent className="p-6 sm:p-8 space-y-5">
        <div className="space-y-1.5 text-center">
          <div className="mx-auto flex h-11 w-11 items-center justify-center rounded-xl bg-primary/15 text-primary">
            <GraduationCap className="h-5 w-5" />
          </div>
          <h1 className="type-h1 text-foreground">
            {language === "bn" ? "শিক্ষার্থী অ্যাকাউন্ট তৈরি করুন" : "Create student account"}
          </h1>
          <p className="text-xs text-muted-foreground">
            {language === "bn"
              ? "শ্রেণি ১ থেকে ১২ বা অন্যান্য বেছে নিয়ে খেলা ও শেখা শুরু করো"
              : "Pick Class 1-12 or Others and start playing chapter escape games"}
          </p>
        </div>

        <form onSubmit={handleSubmit} className="space-y-4" noValidate>
          <FormField
            id="signup-email"
            label={language === "bn" ? "ইমেইল" : "Email"}
            required
          >
            <Input
              id="signup-email"
              type="email"
              autoComplete="email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              placeholder="student@example.com"
            />
          </FormField>

          <FormField
            id="signup-password"
            label={language === "bn" ? "পাসওয়ার্ড" : "Password"}
            hint={language === "bn" ? "কমপক্ষে ৬ অক্ষর" : "Minimum 6 characters"}
            required
          >
            <Input
              id="signup-password"
              type="password"
              autoComplete="new-password"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              placeholder="••••••••"
            />
          </FormField>

          <FormField
            id="signup-confirm"
            label={language === "bn" ? "পাসওয়ার্ড নিশ্চিত করুন" : "Confirm password"}
            required
          >
            <Input
              id="signup-confirm"
              type="password"
              autoComplete="new-password"
              value={confirm}
              onChange={(e) => setConfirm(e.target.value)}
              placeholder="••••••••"
            />
          </FormField>

          {/* Under-13 Parental Consent Notice & Minimal Data Disclosure */}
          <div className="rounded-xl border border-border bg-muted/30 p-3 space-y-2 text-xs">
            <label className="flex items-center gap-2 cursor-pointer text-foreground font-medium">
              <input
                type="checkbox"
                checked={isUnder13}
                onChange={(e) => setIsUnder13(e.target.checked)}
                className="rounded border-border"
              />
              <span>
                {language === "bn" ? "আমার বয়স ১৩ বছরের কম" : "I am under 13 years old"}
              </span>
            </label>
            {isUnder13 && (
              <label className="flex items-start gap-2 cursor-pointer text-muted-foreground">
                <input
                  type="checkbox"
                  checked={parentalConsent}
                  onChange={(e) => setParentalConsent(e.target.checked)}
                  className="mt-0.5 rounded border-border"
                />
                <span>
                  {language === "bn"
                    ? "অভিভাবকের অনুমতি নিয়ে অ্যাকাউন্ট খুলছি। শুধু ইউজারনেম ও শ্রেণি সংরক্ষিত হবে।"
                    : "Parental consent confirmed. Only minimal nickname and class level data are collected."}
                </span>
              </label>
            )}
            <div className="flex items-center gap-1.5 text-[11px] text-muted-foreground">
              <Shield className="h-3.5 w-3.5 text-primary shrink-0" />
              <span>
                {language === "bn"
                  ? "লিডারবোর্ডে কখনো আসল নাম দেখানো হয় না, শুধু ইউজারনেম দেখানো হয়।"
                  : "Real names are never shown publicly; only your chosen @username appears."}
              </span>
            </div>
          </div>

          {error && (
            <div
              role="alert"
              className="flex items-start gap-2 rounded-lg border border-destructive/40 bg-destructive/10 p-3 text-xs text-destructive"
            >
              <AlertCircle className="h-4 w-4 shrink-0 mt-0.5" />
              <span>{error}</span>
            </div>
          )}

          <Button type="submit" size="lg" className="w-full gap-2">
            <span>{language === "bn" ? "সেটআপে এগিয়ে যান" : "Continue to setup"}</span>
            <ArrowRight className="h-4 w-4" />
          </Button>
        </form>

        <div className="border-t border-border pt-4 text-center text-xs text-muted-foreground space-y-2">
          <Button
            type="button"
            variant="outline"
            size="sm"
            disabled={googleLoading}
            className="w-full gap-2"
            onClick={async () => {
              setError(null);
              if (isUnder13 && !parentalConsent) {
                setError(
                  language === "bn"
                    ? "১৩ বছরের নিচে হলে অভিভাবকের সম্মতি নিশ্চিত করুন।"
                    : "Parental consent is required for learners under 13."
                );
                return;
              }
              setGoogleLoading(true);
              const res = await loginWithGoogleFirebase();
              setGoogleLoading(false);
              if (!res.ok) {
                setError(
                  res.error ||
                    (language === "bn"
                      ? "Google সাইন-আপ বর্তমানে সক্রিয় নয়।"
                      : "Google Sign-Up unavailable.")
                );
                return;
              }
              router.push("/onboarding");
            }}
          >
            <span className="font-bold text-primary">G</span>
            <span>
              {googleLoading
                ? language === "bn"
                  ? "সংযোগ হচ্ছে..."
                  : "Connecting..."
                : language === "bn"
                ? "Google দিয়ে সাইন আপ করুন"
                : "Continue with Google"}
            </span>
          </Button>
          <Button
            type="button"
            variant="outline"
            size="sm"
            className="w-full"
            onClick={() => {
              loginAsCustom({
                role: "student",
                username: "guest_" + Math.floor(100 + Math.random() * 899),
                fullName: language === "bn" ? "অতিথি শিক্ষার্থী" : "Guest Learner",
                academicLevel: "Class 9 (SSC)",
                curriculumType: "NCTB Bangla Version",
                hasCompletedOnboarding: true,
              });
              router.push("/app/escape/phy-c9-ch01");
            }}
          >
            {language === "bn"
              ? "সাইন আপ ছাড়াই ১টি গেম খেলে দেখো (অতিথি)"
              : "Try 1 game as Guest without signing up"}
          </Button>
          <p>
            {language === "bn" ? "আগেই অ্যাকাউন্ট আছে?" : "Already have an account?"}{" "}
            <Link href="/login" className="font-semibold text-primary hover:underline">
              {language === "bn" ? "লগ ইন করুন" : "Log in"}
            </Link>
          </p>
        </div>
      </CardContent>
    </Card>
  );
}

export function SignupView() {
  return (
    <PublicLayout>
      <div className="mx-auto flex max-w-md items-center justify-center px-4 py-12 sm:py-16">
        <Suspense fallback={<div className="p-8 text-sm text-muted-foreground">লোড হচ্ছে...</div>}>
          <SignupFormInner />
        </Suspense>
      </div>
    </PublicLayout>
  );
}
