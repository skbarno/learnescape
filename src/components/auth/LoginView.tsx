"use client";

import React, { useState } from "react";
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
import { ArrowRight, Compass, AlertCircle } from "lucide-react";

export function LoginView() {
  const router = useRouter();
  const { loginWithEmail } = useAuth();
  const { language } = useLanguage();
  const { toast } = useToast();

  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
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
    if (!password) {
      setError(
        language === "bn" ? "পাসওয়ার্ড লিখুন।" : "Please enter your password."
      );
      return;
    }

    const res = loginWithEmail(email, password);
    if (!res.ok || !res.user) {
      setError(res.error || "Sign in failed.");
      return;
    }

    toast({
      title: language === "bn" ? "সাইন ইন সফল" : "Signed in successfully",
      variant: "success",
    });

    if (!res.user.hasCompletedOnboarding) {
      router.push("/onboarding");
      return;
    }
    if (res.user.role === "admin") router.push("/admin");
    else if (res.user.role === "teacher") router.push("/teacher");
    else router.push("/app");
  };

  return (
    <PublicLayout>
      <div className="mx-auto flex max-w-md items-center justify-center px-4 py-14 sm:py-20">
        <Card className="w-full">
          <CardContent className="p-6 sm:p-8 space-y-6">
            <div className="space-y-2 text-center">
              <div className="mx-auto flex h-11 w-11 items-center justify-center rounded-xl bg-primary/15 text-primary">
                <Compass className="h-5 w-5" />
              </div>
              <h1 className="type-h1 text-foreground">
                {language === "bn" ? "অ্যাকাউন্টে লগ ইন" : "Log in to Learnescape"}
              </h1>
              <p className="text-xs text-muted-foreground">
                {language === "bn"
                  ? "আপনার ড্যাশবোর্ডে ফিরতে ইমেইল ও পাসওয়ার্ড দিন"
                  : "Enter your email and password to continue"}
              </p>
            </div>

            <form onSubmit={handleSubmit} className="space-y-4" noValidate>
              <FormField
                id="login-email"
                label={language === "bn" ? "ইমেইল" : "Email"}
                required
              >
                <Input
                  id="login-email"
                  type="email"
                  autoComplete="email"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="you@example.com"
                />
              </FormField>

              <FormField
                id="login-password"
                label={language === "bn" ? "পাসওয়ার্ড" : "Password"}
                required
              >
                <Input
                  id="login-password"
                  type="password"
                  autoComplete="current-password"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  placeholder="••••••••"
                />
              </FormField>

              <div className="flex items-center justify-end">
                <Link
                  href="/forgot-password"
                  className="text-xs font-medium text-primary hover:underline"
                >
                  {language === "bn" ? "পাসওয়ার্ড ভুলে গেছেন?" : "Forgot password?"}
                </Link>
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
                <span>{language === "bn" ? "লগ ইন" : "Log in"}</span>
                <ArrowRight className="h-4 w-4" />
              </Button>
            </form>

            <div className="space-y-3 border-t border-border pt-4 text-center text-xs text-muted-foreground">
              <p>
                {language === "bn" ? "নতুন অ্যাকাউন্ট খুলতে চান?" : "New to Learnescape?"}{" "}
                <Link href="/signup" className="font-semibold text-primary hover:underline">
                  {language === "bn" ? "সাইন আপ করুন" : "Create account"}
                </Link>
              </p>
              <p>
                <Link href="/demo" className="font-medium text-foreground hover:text-primary underline">
                  {language === "bn" ? "ডেমো অ্যাকাউন্ট দিয়ে দেখুন" : "Explore with a demo account"}
                </Link>
              </p>
            </div>
          </CardContent>
        </Card>
      </div>
    </PublicLayout>
  );
}
