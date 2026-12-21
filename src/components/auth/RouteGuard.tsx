"use client";

import React from "react";
import Link from "next/link";
import { useAuth, UserRole } from "@/lib/auth-context";
import { useLanguage } from "@/lib/language-context";
import { PublicLayout } from "@/components/layout/PublicLayout";
import { Card, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Skeleton } from "@/components/ui/skeleton";
import { Lock, ShieldAlert, ArrowRight, LogIn } from "lucide-react";

export interface RouteGuardProps {
  allowedRoles: UserRole[];
  children: React.ReactNode;
}

export function RouteGuard({ allowedRoles, children }: RouteGuardProps) {
  const { user, isLoading } = useAuth();
  const { t } = useLanguage();

  if (isLoading) {
    return (
      <div className="min-h-screen bg-background p-6 space-y-6">
        <div className="mx-auto max-w-6xl space-y-6">
          <div className="flex items-center justify-between">
            <Skeleton className="h-9 w-44" />
            <Skeleton className="h-9 w-32" />
          </div>
          <div className="grid grid-cols-1 gap-4 md:grid-cols-3">
            <Skeleton className="h-36 rounded-xl" />
            <Skeleton className="h-36 rounded-xl md:col-span-2" />
          </div>
          <Skeleton className="h-64 rounded-xl" />
        </div>
      </div>
    );
  }

  if (!user) {
    return (
      <PublicLayout>
        <div className="mx-auto flex max-w-md items-center justify-center px-4 py-20">
          <Card className="w-full">
            <CardContent className="p-6 text-center space-y-4">
              <div className="mx-auto flex h-12 w-12 items-center justify-center rounded-xl bg-primary/15 text-primary">
                <Lock className="h-6 w-6" />
              </div>
              <div className="space-y-1.5">
                <h1 className="type-h2 text-foreground">{t("guard.auth_required_title")}</h1>
                <p className="text-sm text-muted-foreground">{t("guard.auth_required_desc")}</p>
              </div>
              <div className="flex flex-col gap-2 pt-2">
                <Button asChild className="w-full">
                  <Link href="/login">
                    <LogIn className="h-4 w-4" />
                    <span>{t("guard.go_login")}</span>
                  </Link>
                </Button>
                <Button asChild variant="outline" className="w-full">
                  <Link href="/demo">
                    <span>{t("guard.try_demo")}</span>
                    <ArrowRight className="h-4 w-4" />
                  </Link>
                </Button>
              </div>
            </CardContent>
          </Card>
        </div>
      </PublicLayout>
    );
  }

  const hasAccess = allowedRoles.includes(user.role);
  if (!hasAccess) {
    const ownHome =
      user.role === "admin"
        ? "/admin"
        : user.role === "teacher"
        ? "/teacher"
        : "/app";

    return (
      <PublicLayout>
        <div className="mx-auto flex max-w-md items-center justify-center px-4 py-20">
          <Card className="w-full border-destructive/40">
            <CardContent className="p-6 text-center space-y-4">
              <div className="mx-auto flex h-12 w-12 items-center justify-center rounded-xl bg-destructive/15 text-destructive">
                <ShieldAlert className="h-6 w-6" />
              </div>
              <div className="space-y-1.5">
                <h1 className="type-h2 text-foreground">{t("guard.wrong_role_title")}</h1>
                <p className="text-sm text-muted-foreground">{t("guard.wrong_role_desc")}</p>
              </div>
              <Button asChild className="w-full">
                <Link href={ownHome}>
                  <span>{t("guard.return_home")}</span>
                  <ArrowRight className="h-4 w-4" />
                </Link>
              </Button>
            </CardContent>
          </Card>
        </div>
      </PublicLayout>
    );
  }

  return <>{children}</>;
}
