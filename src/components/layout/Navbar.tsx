"use client";

import React, { useState } from "react";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { useLanguage } from "@/lib/language-context";
import { useTheme } from "@/lib/theme-context";
import { useAuth } from "@/lib/auth-context";
import { Button } from "@/components/ui/button";
import {
  Compass,
  Moon,
  Sun,
  Globe,
  LogOut,
  Menu,
  X,
  Coins,
} from "lucide-react";

export const Navbar: React.FC = () => {
  const { language, setLanguage, t } = useLanguage();
  const { theme, toggleTheme } = useTheme();
  const { user, logout, loginAsDemoStudent } = useAuth();
  const pathname = usePathname();
  const router = useRouter();
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  const navLinks = [
    { href: "/", labelEn: "Showcase", labelBn: "হোম" },
    { href: "/app/tutor", labelEn: "AI Tutor", labelBn: "এআই শিক্ষক" },
    { href: "/app", labelEn: "Dashboard", labelBn: "ড্যাশবোর্ড" },
    { href: "/app/armory", labelEn: "Characters", labelBn: "ক্যারেক্টার" },
    { href: "/app/multiplayer", labelEn: "Multiplayer", labelBn: "মাল্টিপ্লেয়ার" },
    { href: "/docs", labelEn: "Docs", labelBn: "ডকস" },
  ];

  return (
    <header className="sticky top-0 z-40 w-full border-b border-border bg-background/95 backdrop-blur supports-[backdrop-filter]:bg-background/75">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 h-16 flex items-center justify-between gap-4">
        {/* Brand */}
        <Link href="/" className="flex items-center gap-2.5">
          <div className="w-8 h-8 rounded-lg bg-primary text-primary-foreground flex items-center justify-center">
            <Compass className="w-4 h-4" />
          </div>
          <span className="text-base font-bold tracking-tight text-foreground">
            {t("nav.brand")}
          </span>
        </Link>

        {/* Clean Desktop Navigation */}
        <nav className="hidden md:flex items-center gap-1">
          {navLinks.map((item) => {
            const active = pathname === item.href;
            return (
              <Link
                key={item.href}
                href={item.href}
                className={`px-3 py-1.5 rounded-md text-sm font-medium transition-colors ${
                  active
                    ? "bg-secondary text-foreground"
                    : "text-muted-foreground hover:text-foreground hover:bg-secondary/60"
                }`}
              >
                {language === "bn" ? item.labelBn : item.labelEn}
              </Link>
            );
          })}
        </nav>

        {/* Right Controls */}
        <div className="flex items-center gap-2">
          {user && (
            <Link
              href="/app/armory"
              className="hidden sm:inline-flex items-center gap-1.5 px-3 py-1.5 rounded-md border border-border bg-secondary/50 text-xs font-semibold text-foreground hover:bg-secondary transition-colors"
              title="Gold Coin Balance"
            >
              <Coins className="w-3.5 h-3.5 text-amber-500" />
              <span>{user.goldCoins.toLocaleString()}</span>
            </Link>
          )}

          <Button
            variant="outline"
            size="sm"
            onClick={() => setLanguage(language === "en" ? "bn" : "en")}
            className="gap-1.5"
          >
            <Globe className="w-3.5 h-3.5 text-muted-foreground" />
            <span>{language === "en" ? "বাংলা" : "EN"}</span>
          </Button>

          <Button
            variant="outline"
            size="icon"
            onClick={toggleTheme}
            aria-label="Toggle theme"
          >
            {theme === "light" ? (
              <Moon className="w-4 h-4" />
            ) : (
              <Sun className="w-4 h-4" />
            )}
          </Button>

          {user ? (
            <div className="flex items-center gap-2 pl-2 border-l border-border">
              <Link
                href={user.role === "teacher" ? "/app/institution" : "/app"}
                className="flex items-center gap-2 rounded-md px-1.5 py-1 hover:bg-secondary transition-colors"
              >
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img
                  src={user.avatarUrl}
                  alt={user.fullName}
                  className="w-7 h-7 rounded-full border border-border object-cover"
                />
                <span className="hidden lg:inline text-xs font-medium text-foreground">
                  @{user.username}
                </span>
              </Link>

              <Button
                variant="ghost"
                size="icon"
                onClick={logout}
                title="Sign Out"
                className="text-muted-foreground hover:text-foreground"
              >
                <LogOut className="w-4 h-4" />
              </Button>
            </div>
          ) : (
            <div className="flex items-center gap-2">
              <Button
                size="sm"
                onClick={() => {
                  loginAsDemoStudent();
                  router.push("/app");
                }}
              >
                {t("nav.demo_user")}
              </Button>
              <Button variant="outline" size="sm" asChild className="hidden sm:inline-flex">
                <Link href="/login">{t("nav.login")}</Link>
              </Button>
            </div>
          )}

          <Button
            variant="ghost"
            size="icon"
            onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
            className="md:hidden"
            aria-label="Toggle Menu"
          >
            {mobileMenuOpen ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
          </Button>
        </div>
      </div>

      {/* Mobile Navigation Drawer */}
      {mobileMenuOpen && (
        <div className="md:hidden border-t border-border bg-background px-4 py-3 space-y-1">
          {navLinks.map((item) => (
            <Link
              key={item.href}
              href={item.href}
              onClick={() => setMobileMenuOpen(false)}
              className={`block px-3 py-2 rounded-md text-sm font-medium ${
                pathname === item.href
                  ? "bg-secondary text-foreground"
                  : "text-muted-foreground hover:text-foreground hover:bg-secondary/50"
              }`}
            >
              {language === "bn" ? item.labelBn : item.labelEn}
            </Link>
          ))}
          <Link
            href="/app/institution"
            onClick={() => setMobileMenuOpen(false)}
            className="block px-3 py-2 rounded-md text-sm font-medium text-muted-foreground hover:text-foreground hover:bg-secondary/50"
          >
            {language === "bn" ? "শিক্ষক পোর্টাল" : "Teacher Portal"}
          </Link>
          <Link
            href="/admin"
            onClick={() => setMobileMenuOpen(false)}
            className="block px-3 py-2 rounded-md text-sm font-medium text-muted-foreground hover:text-foreground hover:bg-secondary/50"
          >
            Admin
          </Link>
        </div>
      )}
    </header>
  );
};
