"use client";

import React from "react";
import { useRouter } from "next/navigation";
import { useAuth } from "@/lib/auth-context";
import { useLanguage } from "@/lib/language-context";
import { PublicLayout } from "@/components/layout/PublicLayout";
import { Card, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { GraduationCap, School, ShieldCheck, ArrowRight } from "lucide-react";

export function DemoView() {
  const router = useRouter();
  const { language } = useLanguage();
  const { loginAsDemoStudent, loginAsDemoTeacher, loginAsDemoAdmin } = useAuth();

  const roles = [
    {
      id: "student",
      icon: GraduationCap,
      badgeEn: "Demo Student",
      badgeBn: "ডেমো শিক্ষার্থী",
      titleEn: "Tanvir Ahmed (@tanvir_09)",
      titleBn: "তানভীর আহমেদ (@tanvir_09)",
      descEn: "Pre-populated Class 10 student with 1,250 coins, curriculum progress, and AI Tutor access.",
      descBn: "১০ম শ্রেণির ডেমো প্রোফাইল, ১,২৫০ কয়েন, সিলেবাস অগ্রগতি এবং এআই টিউটর অ্যাক্সেস।",
      ctaEn: "Enter as Student",
      ctaBn: "শিক্ষার্থী হিসেবে দেখুন",
      action: () => {
        loginAsDemoStudent();
        router.push("/app");
      },
    },
    {
      id: "teacher",
      icon: School,
      badgeEn: "Demo Teacher",
      badgeBn: "ডেমো শিক্ষক",
      titleEn: "Master Rafiqul Islam",
      titleBn: "মাস্টার রফিকুল ইসলাম",
      descEn: "Instructor workspace with classroom batches, join codes, mission assignment, and khata review.",
      descBn: "শিক্ষক ওয়ার্কস্পেস, ব্যাচ ম্যানেজমেন্ট, মিশন অ্যাসাইনমেন্ট এবং খাতা মূল্যায়ন।",
      ctaEn: "Enter as Teacher",
      ctaBn: "শিক্ষক হিসেবে দেখুন",
      action: () => {
        loginAsDemoTeacher();
        router.push("/teacher");
      },
    },
    {
      id: "admin",
      icon: ShieldCheck,
      badgeEn: "Demo Super Admin",
      badgeBn: "ডেমো অ্যাডমিন",
      titleEn: "Sandipta Karmakar Barno",
      titleBn: "সন্দীপ্ত কর্মকার বর্ণ",
      descEn: "Curriculum CMS for Classes 1-12, user governance, and AI pipeline monitoring.",
      descBn: "১ম-১২শ শ্রেণির সিলেবাস সিএমএস, ব্যবহারকারী ব্যবস্থাপনা এবং এআই টেলিমেট্রি।",
      ctaEn: "Enter as Admin",
      ctaBn: "অ্যাডমিন হিসেবে দেখুন",
      action: () => {
        loginAsDemoAdmin();
        router.push("/admin");
      },
    },
  ];

  return (
    <PublicLayout>
      <div className="mx-auto max-w-5xl px-4 py-14 sm:px-6 lg:px-8 space-y-8">
        <div className="max-w-2xl space-y-2">
          <Badge variant="outline" className="text-primary border-primary/30 bg-primary/10">
            {language === "bn" ? "সিমুলেটেড ডেমো মোড" : "Simulated Demo Environment"}
          </Badge>
          <h1 className="type-display text-foreground">
            {language === "bn" ? "এক ক্লিকে ডেমো ওয়ার্কস্পেস দেখুন" : "Try Learnescape with demo accounts"}
          </h1>
          <p className="type-body text-muted-foreground">
            {language === "bn"
              ? "কোনো নিবন্ধন ছাড়াই শিক্ষার্থী, শিক্ষক অথবা অ্যাডমিন অভিজ্ঞতা পরীক্ষা করুন।"
              : "Preview the Student, Teacher, and Admin experiences with pre-loaded sample data."}
          </p>
        </div>

        <div className="grid grid-cols-1 gap-5 md:grid-cols-3">
          {roles.map((r) => {
            const Icon = r.icon;
            return (
              <Card key={r.id} className="flex flex-col justify-between">
                <CardContent className="p-6 space-y-4">
                  <div className="flex items-center justify-between">
                    <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-primary/15 text-primary">
                      <Icon className="h-5 w-5" />
                    </div>
                    <Badge variant="secondary">
                      {language === "bn" ? r.badgeBn : r.badgeEn}
                    </Badge>
                  </div>
                  <div className="space-y-1">
                    <h2 className="type-h3 text-foreground">
                      {language === "bn" ? r.titleBn : r.titleEn}
                    </h2>
                    <p className="text-xs text-muted-foreground leading-relaxed">
                      {language === "bn" ? r.descBn : r.descEn}
                    </p>
                  </div>
                  <Button onClick={r.action} className="w-full gap-2">
                    <span>{language === "bn" ? r.ctaBn : r.ctaEn}</span>
                    <ArrowRight className="h-4 w-4" />
                  </Button>
                </CardContent>
              </Card>
            );
          })}
        </div>
      </div>
    </PublicLayout>
  );
}
