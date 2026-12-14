"use client";

import React, { useEffect } from "react";
import { useRouter } from "next/navigation";
import { useAuth } from "@/lib/auth-context";
import { useLanguage } from "@/lib/language-context";
import { CongressHub } from "@/components/layout/CongressHub";
import { Navbar } from "@/components/layout/Navbar";
import { Footer } from "@/components/layout/Footer";
import { UserCheck, ArrowRight, ShieldCheck } from "lucide-react";

export default function DemoUserPage() {
  const { loginAsDemoStudent } = useAuth();
  const { language } = useLanguage();
  const router = useRouter();

  useEffect(() => {
    loginAsDemoStudent();
    const timer = setTimeout(() => {
      router.push("/app");
    }, 1200);
    return () => clearTimeout(timer);
  }, [loginAsDemoStudent, router]);

  return (
    <div className="min-h-screen flex flex-col bg-sage-mist/20 dark:bg-forest-obsidian text-forest-slate dark:text-sage-mist">
      <CongressHub />
      <Navbar />

      <main className="flex-1 flex items-center justify-center p-4">
        <div className="w-full max-w-md bg-white dark:bg-forest-slate rounded-3xl border border-sage-primary shadow-elevated p-8 text-center space-y-4">
          <div className="w-16 h-16 rounded-2xl bg-sage-primary text-forest-offwhite mx-auto flex items-center justify-center">
            <UserCheck className="w-8 h-8 animate-pulse" />
          </div>

          <h1 className="text-xl font-bold text-forest-slate dark:text-sage-mist">
            {language === "bn" ? "ডেমো শিক্ষার্থী সেশন প্রস্তুত হচ্ছে..." : "Initializing Demo Student Profile..."}
          </h1>

          <div className="p-3 rounded-xl bg-sage-mist/60 dark:bg-forest-obsidian font-mono text-xs text-sage-primary">
            @tanvir_09 (Class 10 SSC Candidate | Gold Tactician | 68% Syllabus Mastery)
          </div>

          <p className="text-xs text-forest-pine dark:text-sage-tint">
            {language === "bn"
              ? "আপনাকে সরাসরি শিক্ষার্থী ড্যাশবোর্ডে নিয়ে যাওয়া হচ্ছে..."
              : "Redirecting you seamlessly into Tanvir's personalized Escape Room dashboard..."}
          </p>

          <div className="pt-2">
            <button
              onClick={() => router.push("/app")}
              className="inline-flex items-center gap-2 px-6 py-2.5 rounded-xl bg-sage-primary text-forest-offwhite text-xs font-semibold hover:bg-sage-primary/90"
            >
              <span>{language === "bn" ? "সরাসরি প্রবেশ" : "Enter Instantly"}</span>
              <ArrowRight className="w-3.5 h-3.5" />
            </button>
          </div>
        </div>
      </main>

      <Footer />
    </div>
  );
}
