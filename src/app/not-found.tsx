"use client";

import React from "react";
import Link from "next/link";
import { PublicLayout } from "@/components/layout/PublicLayout";
import { useLanguage } from "@/lib/language-context";
import { Card, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Compass, ArrowLeft } from "lucide-react";

export default function NotFoundPage() {
  const { t } = useLanguage();

  return (
    <PublicLayout>
      <div className="mx-auto flex max-w-md items-center justify-center px-4 py-24">
        <Card className="w-full">
          <CardContent className="p-8 text-center space-y-4">
            <div className="mx-auto flex h-12 w-12 items-center justify-center rounded-xl bg-primary/15 text-primary">
              <Compass className="h-6 w-6" />
            </div>
            <div className="text-xs font-mono font-semibold uppercase tracking-widest text-primary">
              {t("errors.not_found_code")}
            </div>
            <h1 className="type-h1 text-foreground">{t("errors.not_found_title")}</h1>
            <p className="text-sm text-muted-foreground">{t("errors.not_found_desc")}</p>
            <Button asChild className="mt-2">
              <Link href="/">
                <ArrowLeft className="h-4 w-4" />
                <span>{t("errors.not_found_cta")}</span>
              </Link>
            </Button>
          </CardContent>
        </Card>
      </div>
    </PublicLayout>
  );
}
