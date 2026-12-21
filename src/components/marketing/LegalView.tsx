"use client";

import React from "react";
import { useLanguage } from "@/lib/language-context";
import { PublicLayout } from "@/components/layout/PublicLayout";
import { Card, CardContent } from "@/components/ui/card";

export function LegalView({ type }: { type: "privacy" | "terms" }) {
  const { language } = useLanguage();
  const isPrivacy = type === "privacy";

  return (
    <PublicLayout>
      <div className="mx-auto max-w-3xl px-4 py-14 sm:px-6 lg:px-8 space-y-6">
        <div className="space-y-2">
          <div className="text-xs font-semibold uppercase tracking-wider text-primary">
            {language === "bn" ? "আইনগত তথ্য" : "Legal"}
          </div>
          <h1 className="type-display text-foreground">
            {isPrivacy
              ? language === "bn"
                ? "গোপনীয়তা নীতি"
                : "Privacy Policy"
              : language === "bn"
              ? "ব্যবহারের শর্তাবলি"
              : "Terms of Service"}
          </h1>
          <p className="text-xs text-muted-foreground">
            {language === "bn" ? "সর্বশেষ হালনাগাদ: ২০২৬" : "Last updated: 2026"}
          </p>
        </div>

        <Card>
          <CardContent className="p-6 space-y-5 text-sm text-muted-foreground leading-relaxed">
            {isPrivacy ? (
              <>
                <section className="space-y-1.5">
                  <h2 className="text-base font-semibold text-foreground">
                    1. Student Identity Minimization
                  </h2>
                  <p>
                    Learnescape identifies students in social and leaderboard views using a pseudonymous `@username` handle, school label, and academic level. Home addresses, phone numbers, and facial biometrics are never collected.
                  </p>
                </section>
                <section className="space-y-1.5">
                  <h2 className="text-base font-semibold text-foreground">
                    2. Handwritten Khata &amp; Study Uploads
                  </h2>
                  <p>
                    Images and textbook excerpts uploaded for chapter missions or visual math feedback are used strictly to evaluate educational answers within your active session and teacher review workflows.
                  </p>
                </section>
                <section className="space-y-1.5">
                  <h2 className="text-base font-semibold text-foreground">
                    3. Local &amp; Session Preferences
                  </h2>
                  <p>
                    Preferred interface language, color theme, tutor telemetry, and signed-in session profiles are stored in browser local storage so you can reset or sign out at any time.
                  </p>
                </section>
                <section className="space-y-1.5">
                  <h2 className="text-base font-semibold text-foreground">
                    4. Contact
                  </h2>
                  <p>
                    Privacy inquiries can be sent directly to{" "}
                    <a href="mailto:contactsandipta@gmail.com" className="text-primary underline">
                      contactsandipta@gmail.com
                    </a>
                    .
                  </p>
                </section>
              </>
            ) : (
              <>
                <section className="space-y-1.5">
                  <h2 className="text-base font-semibold text-foreground">
                    1. Educational Scope
                  </h2>
                  <p>
                    Learnescape provides interactive 3D curriculum missions, adaptive tutoring, and teacher classroom tools for learners, instructors, and academic institutions.
                  </p>
                </section>
                <section className="space-y-1.5">
                  <h2 className="text-base font-semibold text-foreground">
                    2. Acceptable Use
                  </h2>
                  <p>
                    Accounts may not impersonate another student or instructor, upload harmful or non-educational media, or attempt unauthorized access to another role&apos;s workspace.
                  </p>
                </section>
                <section className="space-y-1.5">
                  <h2 className="text-base font-semibold text-foreground">
                    3. Attribution &amp; Contact
                  </h2>
                  <p>
                    Platform authored by Sandipta Karmakar Barno. Support requests:{" "}
                    <a href="mailto:contactsandipta@gmail.com" className="text-primary underline">
                      contactsandipta@gmail.com
                    </a>
                    .
                  </p>
                </section>
              </>
            )}
          </CardContent>
        </Card>
      </div>
    </PublicLayout>
  );
}
