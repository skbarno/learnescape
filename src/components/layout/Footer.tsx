"use client";

import React from "react";
import Link from "next/link";
import { useLanguage } from "@/lib/language-context";
import { Compass } from "lucide-react";
import { CONGRESS_ROUTES } from "./CongressHub";
import { Separator } from "@/components/ui/separator";

export const Footer: React.FC = () => {
  const { language } = useLanguage();

  return (
    <footer className="w-full border-t border-border bg-card/50 text-muted-foreground mt-auto">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
        <div className="grid grid-cols-1 md:grid-cols-4 gap-8 mb-8">
          {/* Brand Summary */}
          <div className="md:col-span-2 space-y-3">
            <div className="flex items-center gap-2.5">
              <div className="w-8 h-8 rounded-lg bg-primary text-primary-foreground flex items-center justify-center">
                <Compass className="w-4 h-4" />
              </div>
              <span className="text-base font-bold text-foreground">
                Learnescape
              </span>
            </div>
            <p className="text-sm text-muted-foreground max-w-md leading-relaxed">
              {language === "bn"
                ? "বাংলাদেশের ১ম থেকে ১২শ শ্রেণির পাঠ্যবইভিত্তিক ৩ডি শিক্ষামূলক প্ল্যাটফর্ম।"
                : "3D educational arena platform pairing rigged character gameplay with curriculum-aligned problem solving."}
            </p>
            <p className="text-xs text-muted-foreground">
              Developed by <span className="text-foreground font-medium">Sandipta Karmakar Barno</span> | Domain:{" "}
              <span className="font-mono text-foreground">learnescape.com</span>
            </p>
          </div>

          {/* App & Demo Routes */}
          <div>
            <h4 className="text-xs font-semibold uppercase tracking-wider text-foreground mb-3">
              {language === "bn" ? "অ্যাপ্লিকেশন রুট" : "Application"}
            </h4>
            <ul className="space-y-2 text-xs">
              {CONGRESS_ROUTES.slice(0, 5).map((r) => (
                <li key={r.href}>
                  <Link href={r.href} className="hover:text-foreground transition-colors">
                    {language === "bn" ? r.labelBn : r.labelEn}
                  </Link>
                </li>
              ))}
            </ul>
          </div>

          {/* Documentation & Compliance Routes */}
          <div>
            <h4 className="text-xs font-semibold uppercase tracking-wider text-foreground mb-3">
              {language === "bn" ? "ডকুমেন্টেশন ও অডিট" : "Documentation"}
            </h4>
            <ul className="space-y-2 text-xs">
              {CONGRESS_ROUTES.slice(5).map((r) => (
                <li key={r.href}>
                  <Link href={r.href} className="hover:text-foreground transition-colors">
                    {language === "bn" ? r.labelBn : r.labelEn}
                  </Link>
                </li>
              ))}
            </ul>
          </div>
        </div>

        <Separator className="mb-6" />

        <div className="flex flex-col sm:flex-row items-center justify-between gap-4 text-xs text-muted-foreground">
          <div>&copy; 2026 Learnescape. All rights reserved.</div>
          <div className="flex items-center gap-4">
            <Link href="/docs" className="hover:text-foreground transition-colors">
              Docs
            </Link>
            <Link href="/security" className="hover:text-foreground transition-colors">
              Privacy &amp; Security
            </Link>
            <Link href="/audit" className="hover:text-foreground transition-colors">
              Audit
            </Link>
          </div>
        </div>
      </div>
    </footer>
  );
};
