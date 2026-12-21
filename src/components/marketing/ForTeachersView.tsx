"use client";

import React from "react";
import Link from "next/link";
import { useLanguage } from "@/lib/language-context";
import { PublicLayout } from "@/components/layout/PublicLayout";
import { Card, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { School, Users, ClipboardCheck, Camera, Download, ArrowRight } from "lucide-react";

export function ForTeachersView() {
  const { language } = useLanguage();

  const capabilities = [
    {
      icon: Users,
      titleEn: "Batch & Join Codes",
      titleBn: "ব্যাচ ও জয়েন কোড",
      descEn: "Organize classrooms by class and section with shareable 5-character join codes.",
      descBn: "শ্রেণি ও শাখা অনুযায়ী ব্যাচ তৈরি করে শিক্ষার্থীদের জয়েন কোড শেয়ার করুন।",
    },
    {
      icon: ClipboardCheck,
      titleEn: "Assign Chapter Missions",
      titleBn: "অধ্যায়ের মিশন অ্যাসাইন",
      descEn: "Pick NCTB topics, assign due dates, and monitor chapter completion across every batch.",
      descBn: "এনসিটিবি অধ্যায় নির্বাচন করে নির্ধারিত সময়সীমাসহ হোমওয়ার্ক দিন।",
    },
    {
      icon: Camera,
      titleEn: "Handwritten Khata Review",
      titleBn: "হাতে লেখা খাতা পর্যবেক্ষণ",
      descEn: "Inspect submitted student workbook proofs and AI step-level evaluation scores.",
      descBn: "শিক্ষার্থীদের খাতার ছবির সমাধান এবং ধাপে ধাপে এআই মূল্যায়ন দেখুন।",
    },
    {
      icon: Download,
      titleEn: "Instant CSV Reports",
      titleBn: "তাৎক্ষণিক সিএসভি রিপোর্ট",
      descEn: "Export batch completion percentages and khata verification scores as CSV spreadsheets.",
      descBn: "প্রতিটি ব্যাচের অগ্রগতি ও খাতার স্কোর সিএসভি ফাইল হিসেবে ডাউনলোড করুন।",
    },
  ];

  return (
    <PublicLayout>
      <section className="mx-auto max-w-6xl px-4 py-14 sm:px-6 lg:px-8 space-y-12">
        <div className="max-w-2xl space-y-4">
          <Badge variant="outline" className="text-primary border-primary/30 bg-primary/10 gap-1.5">
            <School className="h-3.5 w-3.5" />
            <span>{language === "bn" ? "শিক্ষক ও প্রতিষ্ঠান" : "For Teachers & Schools"}</span>
          </Badge>
          <h1 className="type-display text-foreground">
            {language === "bn"
              ? "শ্রেণিকক্ষের অগ্রগতি ও খাতা যাচাই এক ড্যাশবোর্ডে।"
              : "Built for teachers who want real proof of understanding."}
          </h1>
          <p className="type-body text-muted-foreground">
            {language === "bn"
              ? "ব্যাচ পরিচালনা করুন, অধ্যায়ভিত্তিক ৩ডি মিশন দিন এবং শিক্ষার্থীদের মূল খাতার সমাধান দেখুন।"
              : "Manage batches, assign structured chapter escape missions, and inspect genuine handwritten student work."}
          </p>
          <div className="flex flex-wrap gap-3 pt-2">
            <Button asChild size="lg" className="gap-2">
              <Link href="/signup?role=teacher">
                <span>{language === "bn" ? "শিক্ষক অ্যাকাউন্ট খুলুন" : "Create teacher account"}</span>
                <ArrowRight className="h-4 w-4" />
              </Link>
            </Button>
            <Button asChild size="lg" variant="outline">
              <Link href="/demo">
                {language === "bn" ? "শিক্ষক ডেমো দেখুন" : "Try teacher demo"}
              </Link>
            </Button>
          </div>
        </div>

        <div className="grid grid-cols-1 gap-5 sm:grid-cols-2">
          {capabilities.map((c) => {
            const Icon = c.icon;
            return (
              <Card key={c.titleEn}>
                <CardContent className="p-6 space-y-3">
                  <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-primary/15 text-primary">
                    <Icon className="h-5 w-5" />
                  </div>
                  <h2 className="type-h3 text-foreground">
                    {language === "bn" ? c.titleBn : c.titleEn}
                  </h2>
                  <p className="text-sm text-muted-foreground leading-relaxed">
                    {language === "bn" ? c.descBn : c.descEn}
                  </p>
                </CardContent>
              </Card>
            );
          })}
        </div>
      </section>
    </PublicLayout>
  );
}
