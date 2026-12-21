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
                <Link href="/games" className="hover:text-foreground transition-colors">
                  {t("nav.games")}
                </Link>
              </li>
              <li>
                <Link href="/how-it-works" className="hover:text-foreground transition-colors">
                  {t("nav.how_it_works")}
                </Link>
              </li>
              <li>
                <Link href="/for-teachers" className="hover:text-foreground transition-colors">
                  {t("nav.for_teachers")}
                </Link>
              </li>
              <li>
                <Link href="/login" className="hover:text-foreground transition-colors">
                  {t("nav.login")}
                </Link>
              </li>
            </ul>
          </div>

          {/* Resources */}
          <div className="space-y-3">
            <h4 className="text-xs font-semibold uppercase tracking-wider text-foreground">
              {t("footer.resources")}
            </h4>
            <ul className="space-y-2 text-xs">
              <li>
                <Link href="/docs" className="hover:text-foreground transition-colors">
                  {t("nav.docs")}
                </Link>
              </li>
              <li>
                <Link href="/docs?section=architecture" className="hover:text-foreground transition-colors">
                  {t("footer.architecture")}
                </Link>
              </li>
              <li>
                <Link href="/docs?section=data" className="hover:text-foreground transition-colors">
                  {t("footer.data")}
                </Link>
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
