"use client";

import React, { useEffect } from "react";
import { useRouter } from "next/navigation";
import { useAuth } from "@/lib/auth-context";
import { useLanguage } from "@/lib/language-context";
import { CongressHub } from "@/components/layout/CongressHub";
import { Navbar } from "@/components/layout/Navbar";
import { Footer } from "@/components/layout/Footer";
import { Lock, ArrowRight, ShieldCheck } from "lucide-react";

export default function DemoAdminPage() {
  const { loginAsDemoAdmin } = useAuth();
  const { language } = useLanguage();
  const router = useRouter();

  useEffect(() => {
    loginAsDemoAdmin();
    const timer = setTimeout(() => {
      router.push("/admin");
    }, 1200);
    return () => clearTimeout(timer);
  }, [loginAsDemoAdmin, router]);

  return (
    <div className="min-h-screen flex flex-col bg-sage-mist/20 dark:bg-forest-obsidian text-forest-slate dark:text-sage-mist">
      <CongressHub />
      <Navbar />

      <main className="flex-1 flex items-center justify-center p-4">
        <div className="w-full max-w-md bg-white dark:bg-forest-slate rounded-3xl border border-sage-primary shadow-elevated p-8 text-center space-y-4">
          <div className="w-16 h-16 rounded-2xl bg-forest-slate dark:bg-forest-obsidian text-emerald-400 mx-auto flex items-center justify-center border border-emerald-500/40">
            <Lock className="w-8 h-8 animate-pulse" />
          </div>

          <h1 className="text-xl font-bold text-forest-slate dark:text-sage-mist">
            {language === "bn" ? "সুপার অ্যাডমিন সেশন সক্রিয় হচ্ছে..." : "Authenticating Super Admin Session..."}
          </h1>

          <div className="p-3 rounded-xl bg-forest-slate dark:bg-forest-obsidian font-mono text-xs text-emerald-400 border border-emerald-500/20">
            contactsandipta@gmail.com (Sandipta Karmakar Barno)
          </div>

          <p className="text-xs text-forest-pine dark:text-sage-tint">
            {language === "bn"
              ? "কংগ্রেস জাজদের জন্য ওয়ান-ক্লিক ভেরিফিকেশন সেশন প্রস্তুত হচ্ছে..."
              : "Establishing authenticated session with Class 1-12 CMS and AI telemetry controls..."}
          </p>

          <div className="pt-2">
            <button
              onClick={() => router.push("/admin")}
              className="inline-flex items-center gap-2 px-6 py-2.5 rounded-xl bg-sage-primary text-forest-offwhite text-xs font-semibold hover:bg-sage-primary/90"
            >
              <span>{language === "bn" ? "সিএমএসে প্রবেশ" : "Open Admin Portal"}</span>
              <ArrowRight className="w-3.5 h-3.5" />
            </button>
          </div>
        </div>
      </main>

      <Footer />
    </div>
  );
}
