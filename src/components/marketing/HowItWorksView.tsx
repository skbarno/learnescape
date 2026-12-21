"use client";

import React from "react";
import Link from "next/link";
import { useLanguage } from "@/lib/language-context";
import { PublicLayout } from "@/components/layout/PublicLayout";
import { Card, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { BookOpen, Cpu, ShieldAlert, Camera, Sparkles, ArrowRight } from "lucide-react";

export function HowItWorksView() {
  const { language, t } = useLanguage();

  const chambers = [
    { icon: BookOpen, title: t("how.chamber1_title"), desc: t("how.chamber1_desc") },
    { icon: Cpu, title: t("how.chamber2_title"), desc: t("how.chamber2_desc") },
    { icon: ShieldAlert, title: t("how.chamber3_title"), desc: t("how.chamber3_desc") },
    { icon: Camera, title: t("how.chamber4_title"), desc: t("how.chamber4_desc") },
  ];

  return (
    <PublicLayout>
      <section className="mx-auto max-w-5xl px-4 py-14 sm:px-6 lg:px-8 space-y-12">
        <div className="space-y-3">
          <Badge variant="outline" className="text-primary border-primary/30 bg-primary/10">
            {language === "bn" ? "শিক্ষণ পদ্ধতি" : "Learning Loop"}
          </Badge>
          <h1 className="type-display text-foreground">{t("how.title")}</h1>
          <p className="type-body text-muted-foreground max-w-2xl">{t("how.subtitle")}</p>
        </div>

        <div className="grid grid-cols-1 gap-5 sm:grid-cols-2">
          {chambers.map((c, idx) => {
            const Icon = c.icon;
            return (
              <Card key={c.title}>
                <CardContent className="p-6 space-y-3">
                  <div className="flex items-center justify-between">
                    <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-primary/15 text-primary">
                      <Icon className="h-5 w-5" />
                    </div>
                    <span className="text-xs font-mono text-muted-foreground">0{idx + 1}</span>
                  </div>
                  <h2 className="type-h3 text-foreground">{c.title}</h2>
                  <p className="text-sm text-muted-foreground leading-relaxed">{c.desc}</p>
                </CardContent>
              </Card>
            );
          })}
        </div>

        <Card>
          <CardContent className="p-6 sm:p-8 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-6">
            <div className="space-y-2 max-w-xl">
              <div className="inline-flex items-center gap-2 text-xs font-semibold uppercase tracking-wider text-primary">
                <Sparkles className="h-4 w-4" />
                <span>{language === "bn" ? "অ্যাডাপ্টিভ এআই টিউটর" : "Adaptive AI Teacher Studio"}</span>
              </div>
              <h2 className="type-h2 text-foreground">
                {language === "bn"
                  ? "ব্লুম ট্যাক্সোনমি, ভিজ্যুয়াল খাতা যাচাই ও দ্বিভাষিক সহায়তা"
                  : "Pre/Post scoring, Socratic dialogue, and handwritten math feedback"}
              </h2>
              <p className="text-sm text-muted-foreground">
                {language === "bn"
                  ? "প্রতিটি শিক্ষার্থীর গতি ও দুর্বলতা অনুযায়ী প্রশ্ন ও ব্যাখ্যা স্বয়ংক্রিয়ভাবে মানিয়ে নেওয়া হয়।"
                  : "Adjusts question complexity across Bloom levels using real response latency and pairs explanations with grounded textbook passages."}
              </p>
            </div>
            <Button asChild size="lg" className="shrink-0 gap-2">
              <Link href="/demo">
                <span>{language === "bn" ? "ডেমোতে দেখুন" : "Try interactive demo"}</span>
                <ArrowRight className="h-4 w-4" />
              </Link>
            </Button>
          </CardContent>
        </Card>
      </section>
    </PublicLayout>
  );
}
