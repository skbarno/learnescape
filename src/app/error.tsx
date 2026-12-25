"use client";

import React, { useEffect } from "react";
import { useLanguage } from "@/lib/language-context";
import { Card, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { AlertTriangle, RefreshCw } from "lucide-react";

export default function GlobalError({
  error,
  reset,
}: {
  error: Error & { digest?: string };
  reset: () => void;
}) {
  const { t } = useLanguage();

  useEffect(() => {
    console.error(error);
  }, [error]);

  return (
    <div className="flex min-h-screen items-center justify-center bg-background px-4 text-foreground">
      <Card className="w-full max-w-md border-destructive/40">
        <CardContent className="p-8 text-center space-y-4">
          <div className="mx-auto flex h-12 w-12 items-center justify-center rounded-xl bg-destructive/15 text-destructive">
            <AlertTriangle className="h-6 w-6" />
          </div>
          <h1 className="type-h2 text-foreground">{t("errors.generic_title")}</h1>
          <p className="text-sm text-muted-foreground">{t("errors.generic_desc")}</p>
          <Button onClick={() => reset()} className="mt-2">
            <RefreshCw className="h-4 w-4" />
            <span>{t("errors.generic_retry")}</span>
          </Button>
        </CardContent>
      </Card>
    </div>
  );
}
