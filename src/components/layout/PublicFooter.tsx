"use client";

import React from "react";
import Link from "next/link";
import { useLanguage } from "@/lib/language-context";
import { Compass, Mail } from "lucide-react";

export function PublicFooter() {
  const { t, language } = useLanguage();

  return (
    <footer className="border-t border-border bg-card/50 text-muted-foreground">
      <div className="mx-auto max-w-7xl px-4 py-12 sm:px-6 lg:px-8">
        <div className="grid grid-cols-1 gap-8 sm:grid-cols-2 lg:grid-cols-5">
          {/* Brand Column */}
          <div className="lg:col-span-2 space-y-3">
            <Link href="/" className="inline-flex items-center gap-2.5 text-foreground">
              <span className="flex h-8 w-8 items-center justify-center rounded-lg bg-primary/15 border border-primary/25 text-primary">
                <Compass className="h-4 w-4" />
              </span>
              <span className="text-base font-bold tracking-tight">{t("nav.brand")}</span>
            </Link>
            <p className="max-w-sm text-xs leading-relaxed text-muted-foreground">
              {t("footer.tagline")}
            </p>
            <p className="text-xs text-muted-foreground/80">
              {t("ui.developed_by")}
            </p>
          </div>

          {/* Product */}
          <div className="space-y-3">
            <h4 className="text-xs font-semibold uppercase tracking-wider text-foreground">
              {t("footer.product")}
            </h4>
            <ul className="space-y-2 text-xs">
              <li>
                <Link href="/how-it-works" className="hover:text-foreground transition-colors">
                  {t("nav.how_it_works")}
                </Link>
              </li>
              <li>
                <Link href="/signup" className="hover:text-foreground transition-colors">
                  {t("nav.signup")}
                </Link>
              </li>
              <li>
                <Link href="/login" className="hover:text-foreground transition-colors">
                  {t("nav.login")}
                </Link>
              </li>
            </ul>
          </div>

          {/* For Judges */}
          <div className="space-y-3">
            <h4 className="text-xs font-semibold uppercase tracking-wider text-foreground">
              {language === "bn" ? "বিচারকদের জন্য" : "For Judges"}
            </h4>
            <ul className="space-y-2 text-xs">
              <li>
                <Link href="/demo" className="hover:text-foreground transition-colors">
                  {t("nav.demo")}
                </Link>
              </li>
              <li>
                <Link href="/requirements" className="hover:text-foreground transition-colors">
                  {t("footer.requirements")}
                </Link>
              </li>
              <li>
                <Link href="/architecture" className="hover:text-foreground transition-colors">
                  {t("footer.architecture")}
                </Link>
              </li>
              <li>
                <Link href="/data" className="hover:text-foreground transition-colors">
                  {t("footer.data")}
                </Link>
              </li>
              <li>
                <Link href="/docs" className="hover:text-foreground transition-colors">
                  {t("nav.docs")}
                </Link>
              </li>
              <li>
                <Link href="/presentation" className="hover:text-foreground transition-colors">
                  {t("footer.presentation")}
                </Link>
              </li>
              <li>
                <Link href="/pilot-evidence" className="hover:text-foreground transition-colors">
                  Pilot Evidence (N=40)
                </Link>
              </li>
              <li>
                <Link href="/pilot-evidence/report" className="hover:text-foreground transition-colors">
                  Pilot Validation Report
                </Link>
              </li>
              <li>
                <Link href="/teacher-validation" className="hover:text-foreground transition-colors">
                  Teacher Validation
                </Link>
              </li>
              <li>
                <Link href="/pitchdeck" className="hover:text-foreground transition-colors">
                  Pitch Deck
                </Link>
              </li>
              <li>
                <a href="/llms.txt" className="hover:text-foreground transition-colors">
                  AI Evaluator Index (llms.txt)
                </a>
              </li>
            </ul>
          </div>

          {/* Legal & Contact */}
          <div className="space-y-3">
            <h4 className="text-xs font-semibold uppercase tracking-wider text-foreground">
              {t("footer.legal")} &amp; {t("footer.contact")}
            </h4>
            <ul className="space-y-2 text-xs">
              <li>
                <Link href="/security" className="hover:text-foreground transition-colors">
                  {t("footer.security")}
                </Link>
              </li>
              <li>
                <Link href="/audit" className="hover:text-foreground transition-colors">
                  {t("footer.audit")}
                </Link>
              </li>
              <li>
                <Link href="/privacy" className="hover:text-foreground transition-colors">
                  {t("footer.privacy")}
                </Link>
              </li>
              <li>
                <Link href="/terms" className="hover:text-foreground transition-colors">
                  {t("footer.terms")}
                </Link>
              </li>
              <li>
                <a
                  href="mailto:contactsandipta@gmail.com"
                  className="inline-flex items-center gap-1.5 hover:text-foreground transition-colors"
                >
                  <Mail className="h-3.5 w-3.5" />
                  <span>contactsandipta@gmail.com</span>
                </a>
              </li>
            </ul>
          </div>
        </div>

        <div className="mt-10 flex flex-col items-center justify-between gap-3 border-t border-border pt-6 text-xs sm:flex-row">
          <p>&copy; {new Date().getFullYear()} {t("footer.rights")}</p>
          <p className="text-muted-foreground/80">learnescape.web.app</p>
        </div>
      </div>
    </footer>
  );
}
