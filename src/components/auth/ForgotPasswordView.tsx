"use client";

import React, { useState } from "react";
import Link from "next/link";
import { useLanguage } from "@/lib/language-context";
import { PublicLayout } from "@/components/layout/PublicLayout";
import { FormField } from "@/components/shared/FormField";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { ArrowLeft, CheckCircle2, Mail, AlertCircle } from "lucide-react";

export function ForgotPasswordView() {
  const { language } = useLanguage();
  const [email, setEmail] = useState("");
  const [sent, setSent] = useState(false);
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
    setSent(true);
  };

  return (
    <PublicLayout>
      <div className="mx-auto flex max-w-md items-center justify-center px-4 py-16 sm:py-24">
        <Card className="w-full">
          <CardContent className="p-6 sm:p-8 space-y-5">
            {sent ? (
              <div className="text-center space-y-4">
                <div className="mx-auto flex h-12 w-12 items-center justify-center rounded-xl bg-primary/15 text-primary">
                  <CheckCircle2 className="h-6 w-6" />
                </div>
                <h1 className="type-h2 text-foreground">
                  {language === "bn" ? "রিসেট লিঙ্ক পাঠানো হয়েছে" : "Reset instructions sent"}
                </h1>
                <p className="text-sm text-muted-foreground">
                  {language === "bn"
                    ? `${email} ঠিকানায় পাসওয়ার্ড রিসেটের নির্দেশনা পাঠানো হয়েছে।`
                    : `If an account exists for ${email}, recovery instructions are on the way.`}
                </p>
                <Button asChild className="w-full">
                  <Link href="/login">
                    <ArrowLeft className="h-4 w-4" />
                    <span>{language === "bn" ? "লগ ইন পাতায় ফিরুন" : "Back to login"}</span>
                  </Link>
                </Button>
              </div>
            ) : (
              <>
                <div className="text-center space-y-2">
                  <div className="mx-auto flex h-11 w-11 items-center justify-center rounded-xl bg-primary/15 text-primary">
                    <Mail className="h-5 w-5" />
                  </div>
                  <h1 className="type-h1 text-foreground">
                    {language === "bn" ? "পাসওয়ার্ড পুনরুদ্ধার" : "Reset password"}
                  </h1>
                  <p className="text-xs text-muted-foreground">
                    {language === "bn"
                      ? "আপনার নিবন্ধিত ইমেইল লিখুন"
                      : "Enter the email connected to your account"}
                  </p>
                </div>

                <form onSubmit={handleSubmit} className="space-y-4" noValidate>
                  <FormField
                    id="forgot-email"
                    label={language === "bn" ? "ইমেইল" : "Email"}
                    required
                  >
                    <Input
                      id="forgot-email"
                      type="email"
                      value={email}
                      onChange={(e) => setEmail(e.target.value)}
                      placeholder="you@example.com"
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

                  <Button type="submit" className="w-full">
                    {language === "bn" ? "রিসেট লিঙ্ক পাঠান" : "Send reset link"}
                  </Button>
                </form>

                <div className="text-center">
                  <Link href="/login" className="text-xs text-muted-foreground hover:text-foreground inline-flex items-center gap-1">
                    <ArrowLeft className="h-3.5 w-3.5" />
                    <span>{language === "bn" ? "লগ ইনে ফিরুন" : "Back to login"}</span>
                  </Link>
                </div>
              </>
            )}
          </CardContent>
        </Card>
      </div>
    </PublicLayout>
  );
}
