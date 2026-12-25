"use client";

import React, { useState } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { useLanguage } from "@/lib/language-context";
import { useTheme } from "@/lib/theme-context";
import { useAuth } from "@/lib/auth-context";
import { Button } from "@/components/ui/button";
import { Sheet } from "@/components/ui/dialog";
import { cn } from "@/lib/utils";
import {
  Compass,
  Globe,
  Sun,
  Moon,
  Menu,
  ArrowRight,
  LogIn,
} from "lucide-react";

export function PublicNavbar() {
  const pathname = usePathname();
  const { language, setLanguage, t } = useLanguage();
  const { theme, toggleTheme } = useTheme();
  const { user, isLoading } = useAuth();
  const [mobileOpen, setMobileOpen] = useState(false);

  const navItems = [
    { href: "/#try-it-now", label: language === "bn" ? "পরখ করো" : "Try Live" },
    { href: "/#chapters", label: language === "bn" ? "অধ্যায়" : "Chapters" },
    { href: "/how-it-works", label: t("nav.how_it_works") },
    { href: "/docs", label: t("nav.docs") },
  ];

  const dashboardHref = user?.role === "admin" ? "/admin" : "/app";

  return (
    <header className="sticky top-0 z-sticky w-full border-b border-border/70 bg-background/80 backdrop-blur-xl">
      <div className="mx-auto flex h-16 max-w-7xl items-center justify-between gap-3 px-4 sm:px-6 lg:px-8">
        {/* Brand */}
        <Link
          href="/"
          className="flex items-center gap-2.5 shrink-0 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring rounded-lg"
        >
          <span className="flex h-9 w-9 items-center justify-center rounded-xl bg-primary/15 border border-primary/25 text-primary">
            <Compass className="h-5 w-5" />
          </span>
          <span className="text-base font-bold tracking-tight text-foreground">
            {t("nav.brand")}
          </span>
        </Link>

        {/* Desktop Nav */}
        <nav
          aria-label="Primary"
          className="hidden md:flex items-center gap-1 rounded-full border border-border/70 bg-muted/40 px-2 py-1"
        >
          {navItems.map((item) => {
            const active =
              item.href === "/"
                ? pathname === "/"
                : !item.href.startsWith("/#") && pathname.startsWith(item.href);
            return (
              <Link
                key={item.href}
                href={item.href}
                className={cn(
                  "rounded-full px-3.5 py-1.5 text-xs font-medium transition-colors",
                  active
                    ? "bg-card text-foreground shadow-sm border border-border/60"
                    : "text-muted-foreground hover:text-foreground"
                )}
              >
                {item.label}
              </Link>
            );
          })}
        </nav>

        {/* Desktop Controls */}
        <div className="hidden md:flex items-center gap-2 shrink-0">
          <Button
            type="button"
            variant="ghost"
            size="sm"
            onClick={() => setLanguage(language === "en" ? "bn" : "en")}
            className="gap-1.5 text-xs"
            aria-label={t("ui.switch_lang")}
          >
            <Globe className="h-3.5 w-3.5 text-primary" />
            <span>{language === "en" ? "বাংলা" : "EN"}</span>
          </Button>

          <Button
            type="button"
            variant="ghost"
            size="icon"
            onClick={toggleTheme}
            aria-label={t("ui.switch_theme")}
          >
            {theme === "dark" ? (
              <Sun className="h-4 w-4 text-amber-400" />
            ) : (
              <Moon className="h-4 w-4" />
            )}
          </Button>

          {!isLoading && user ? (
            <Button asChild size="sm" className="gap-1.5">
              <Link href={dashboardHref}>
                <span>{t("nav.go_to_dashboard")}</span>
                <ArrowRight className="h-3.5 w-3.5" />
              </Link>
            </Button>
          ) : (
            <>
              <Button asChild variant="ghost" size="sm">
                <Link href="/login">{t("nav.login")}</Link>
              </Button>
              <Button asChild size="sm" className="gap-1.5 bg-gradient-to-r from-emerald-600 to-teal-500 text-white hover:from-emerald-500 hover:to-teal-400 shadow-[0_0_20px_-6px_rgba(16,185,129,0.7)] border-0">
                <Link href="/signup">
                  <span>{t("nav.signup")}</span>
                  <ArrowRight className="h-3.5 w-3.5" />
                </Link>
              </Button>
            </>
          )}
        </div>

        {/* Mobile Compact Trigger Only (0px horizontal overflow at 360px+) */}
        <div className="flex md:hidden items-center gap-1.5 shrink-0">
          <Button
            type="button"
            variant="ghost"
            size="sm"
            onClick={() => setLanguage(language === "en" ? "bn" : "en")}
            className="px-2.5 text-xs"
            aria-label={t("ui.switch_lang")}
          >
            {language === "en" ? "বাং" : "EN"}
          </Button>
          <Button
            type="button"
            variant="outline"
            size="icon"
            onClick={() => setMobileOpen(true)}
            aria-label="Open navigation menu"
          >
            <Menu className="h-4 w-4" />
          </Button>
        </div>
      </div>

      {/* Mobile Navigation Sheet */}
      <Sheet open={mobileOpen} onOpenChange={setMobileOpen} side="right">
        <div className="flex flex-col gap-6 pt-4">
          <div className="flex items-center gap-2.5">
            <span className="flex h-8 w-8 items-center justify-center rounded-lg bg-primary/15 text-primary">
              <Compass className="h-4 w-4" />
            </span>
            <span className="text-base font-bold text-foreground">{t("nav.brand")}</span>
          </div>

          <nav className="flex flex-col gap-1">
            {navItems.map((item) => (
              <Link
                key={item.href}
                href={item.href}
                onClick={() => setMobileOpen(false)}
                className="rounded-lg px-3 py-2.5 text-sm font-medium text-foreground hover:bg-muted transition-colors"
              >
                {item.label}
              </Link>
            ))}
          </nav>

          <div className="border-t border-border pt-4 flex items-center justify-between">
            <span className="text-xs text-muted-foreground">{t("ui.switch_theme")}</span>
            <Button
              type="button"
              variant="outline"
              size="sm"
              onClick={toggleTheme}
              className="gap-2"
            >
              {theme === "dark" ? (
                <>
                  <Sun className="h-3.5 w-3.5 text-amber-400" />
                  <span>Light</span>
                </>
              ) : (
                <>
                  <Moon className="h-3.5 w-3.5" />
                  <span>Dark</span>
                </>
              )}
            </Button>
          </div>

          <div className="border-t border-border pt-4 flex flex-col gap-2">
            {!isLoading && user ? (
              <Button asChild className="w-full" onClick={() => setMobileOpen(false)}>
                <Link href={dashboardHref}>
                  <span>{t("nav.go_to_dashboard")}</span>
                  <ArrowRight className="h-4 w-4" />
                </Link>
              </Button>
            ) : (
              <>
                <Button asChild variant="outline" className="w-full" onClick={() => setMobileOpen(false)}>
                  <Link href="/login">
                    <LogIn className="h-4 w-4" />
                    <span>{t("nav.login")}</span>
                  </Link>
                </Button>
                <Button asChild className="w-full" onClick={() => setMobileOpen(false)}>
                  <Link href="/signup">
                    <span>{t("nav.signup")}</span>
                    <ArrowRight className="h-4 w-4" />
                  </Link>
                </Button>
              </>
            )}
          </div>
        </div>
      </Sheet>
    </header>
  );
}
