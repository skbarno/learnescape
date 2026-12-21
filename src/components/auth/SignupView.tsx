"use client";

import React, { useState, Suspense } from "react";
import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import { useAuth, UserRole } from "@/lib/auth-context";
import { useLanguage } from "@/lib/language-context";
import { PublicLayout } from "@/components/layout/PublicLayout";
import { useToast } from "@/components/shared/ToastProvider";
import { FormField } from "@/components/shared/FormField";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { GraduationCap, School, ArrowRight, AlertCircle } from "lucide-react";

function SignupFormInner() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const initialRole = searchParams.get("role") === "teacher" ? "teacher" : "student";
  const { registerAccount } = useAuth();
  const { language } = useLanguage();
  const { toast } = useToast();

  const [role, setRole] = useState<UserRole>(initialRole);
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [confirm, setConfirm] = useState("");
  const [error, setError] = useState<string | null>(null);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);

    if (!email.trim() || !email.includes("@")) {
      setError(
        language === "bn" ? "সঠিক ইমেইল ঠিকানা দিন।" : "Please enter a valid email address."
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

    const res = registerAccount({ email, password, role });
    if (!res.ok) {
      setError(res.error || "Registration failed.");
      return;
    }

    toast({
      title: language === "bn" ? "অ্যাকাউন্ট তৈরি হয়েছে" : "Account created",
      description:
        language === "bn" ? "প্রোফাইল সেটআপ সম্পন্ন করুন।" : "Let's finish your quick setup.",
      variant: "success",
    });
    router.push(`/onboarding?role=${role}`);
  };

  return (
    <Card className="w-full">
      <CardContent className="p-6 sm:p-8 space-y-6">
        <div className="space-y-1.5 text-center">
          <h1 className="type-h1 text-foreground">
            {language === "bn" ? "নতুন অ্যাকাউন্ট তৈরি করুন" : "Create your account"}
          </h1>
          <p className="text-xs text-muted-foreground">
            {language === "bn"
              ? "আপনার ভূমিকা বেছে নিয়ে শুরু করুন"
              : "Choose your role and finish setup in under a minute"}
          </p>
        </div>

        <div className="grid grid-cols-2 gap-3">
          <button
            type="button"
            onClick={() => setRole("student")}
            className={`rounded-xl border p-3.5 text-left transition-all ${
              role === "student"
                ? "border-primary bg-primary/10"
                : "border-border bg-card hover:bg-muted/50"
            }`}
          >
            <GraduationCap className="h-5 w-5 text-primary mb-2" />
            <div className="text-sm font-semibold text-foreground">
              {language === "bn" ? "শিক্ষার্থী" : "Student"}
            </div>
            <div className="text-[11px] text-muted-foreground mt-0.5">
              {language === "bn" ? "ক্লাস ১-১২ ও অ্যারেনা" : "Arenas & AI Tutor"}
            </div>
          </button>

          <button
            type="button"
            onClick={() => setRole("teacher")}
            className={`rounded-xl border p-3.5 text-left transition-all ${
              role === "teacher"
                ? "border-primary bg-primary/10"
                : "border-border bg-card hover:bg-muted/50"
            }`}
          >
            <School className="h-5 w-5 text-primary mb-2" />
            <div className="text-sm font-semibold text-foreground">
              {language === "bn" ? "শিক্ষক" : "Teacher"}
            </div>
            <div className="text-[11px] text-muted-foreground mt-0.5">
              {language === "bn" ? "ব্যাচ ও খাতা রিভিউ" : "Batches & reviews"}
            </div>
          </button>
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
              placeholder="you@example.com"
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
            <span>{language === "bn" ? "এগিয়ে যান" : "Continue to setup"}</span>
            <ArrowRight className="h-4 w-4" />
          </Button>
        </form>

        <div className="border-t border-border pt-4 text-center text-xs text-muted-foreground space-y-2">
          <p>
            {language === "bn" ? "আগেই অ্যাকাউন্ট আছে?" : "Already have an account?"}{" "}
            <Link href="/login" className="font-semibold text-primary hover:underline">
              {language === "bn" ? "লগ ইন করুন" : "Log in"}
            </Link>
          </p>
          <p>
            <Link href="/demo" className="font-medium text-foreground hover:text-primary underline">
              {language === "bn" ? "অথবা ডেমো অ্যাকাউন্ট দেখুন" : "Or launch a demo account"}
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
        <Suspense fallback={<div className="p-8 text-sm text-muted-foreground">Loading...</div>}>
          <SignupFormInner />
        </Suspense>
      </div>
    </PublicLayout>
  );
}
