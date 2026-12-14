"use client";

import React, { useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useLanguage } from "@/lib/language-context";
import { useAuth } from "@/lib/auth-context";
import { CongressHub } from "@/components/layout/CongressHub";
import { Navbar } from "@/components/layout/Navbar";
import { Footer } from "@/components/layout/Footer";
import { GraduationCap, School, ArrowRight, ShieldCheck, UserCheck, Lock } from "lucide-react";

export default function LoginPage() {
  const { language } = useLanguage();
  const { loginAsDemoStudent, loginAsDemoTeacher, loginAsDemoAdmin } = useAuth();
  const router = useRouter();
  const [selectedRole, setSelectedRole] = useState<"student" | "teacher">("student");

  const handleRoleLogin = () => {
    if (selectedRole === "student") {
      loginAsDemoStudent();
      router.push("/app");
    } else {
      loginAsDemoTeacher();
      router.push("/app/institution");
    }
  };

  return (
    <div className="min-h-screen flex flex-col bg-sage-mist/20 dark:bg-forest-obsidian text-forest-slate dark:text-sage-mist">
      <CongressHub />
      <Navbar />

      <main className="flex-1 flex items-center justify-center p-4 py-12">
        <div className="w-full max-w-xl bg-white dark:bg-forest-slate rounded-3xl border border-sage-tint dark:border-forest-pine shadow-elevated p-6 sm:p-8 space-y-6">
          <div className="text-center space-y-2">
            <h1 className="text-2xl sm:text-3xl font-extrabold text-forest-slate dark:text-sage-mist">
              {language === "bn" ? "প্ল্যাটফর্মে প্রবেশ করুন" : "Sign In to Learnescape"}
            </h1>
            <p className="text-xs text-forest-pine dark:text-sage-tint">
              {language === "bn"
                ? "আপনার ভূমিকা নির্বাচন করে ড্যাশবোর্ডে প্রবেশ করুন"
                : "Select your role to access your personalized educational portal"}
            </p>
          </div>

          {/* Dual-Role Selector Cards */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <button
              type="button"
              onClick={() => setSelectedRole("student")}
              className={`p-5 rounded-2xl border-2 text-left transition-all ${
                selectedRole === "student"
                  ? "border-sage-primary bg-sage-mist/40 dark:bg-forest-obsidian ring-2 ring-sage-primary/20 shadow-md"
                  : "border-sage-tint/60 dark:border-forest-pine/40 hover:border-sage-primary"
              }`}
            >
              <div className="w-10 h-10 rounded-xl bg-sage-primary text-forest-offwhite flex items-center justify-center mb-3">
                <GraduationCap className="w-5 h-5" />
              </div>
              <div className="font-bold text-sm text-forest-slate dark:text-sage-mist">
                {language === "bn" ? "শিক্ষার্থী / লার্নার" : "Student / Learner"}
              </div>
              <p className="text-xs text-forest-pine dark:text-sage-tint mt-1 leading-relaxed">
                {language === "bn"
                  ? "১ম-১২শ শ্রেণির এনসিটিবি বা উচ্চশিক্ষার এস্কেপ রুম খেলুন ও র্যাংক বাড়ান।"
                  : "Class 1-12 NCTB syllabus or custom upload escape rooms, ranks, & XP."}
              </p>
            </button>

            <button
              type="button"
              onClick={() => setSelectedRole("teacher")}
              className={`p-5 rounded-2xl border-2 text-left transition-all ${
                selectedRole === "teacher"
                  ? "border-sage-primary bg-sage-mist/40 dark:bg-forest-obsidian ring-2 ring-sage-primary/20 shadow-md"
                  : "border-sage-tint/60 dark:border-forest-pine/40 hover:border-sage-primary"
              }`}
            >
              <div className="w-10 h-10 rounded-xl bg-sage-secondary text-forest-offwhite flex items-center justify-center mb-3">
                <School className="w-5 h-5" />
              </div>
              <div className="font-bold text-sm text-forest-slate dark:text-sage-mist">
                {language === "bn" ? "প্রতিষ্ঠান / শিক্ষক" : "Institution / Teacher"}
              </div>
              <p className="text-xs text-forest-pine dark:text-sage-tint mt-1 leading-relaxed">
                {language === "bn"
                  ? "ব্যাচ তৈরি করুন, এস্কেপ হোমওয়ার্ক দিন এবং শিক্ষার্থীদের আসল খাতা নিরীক্ষা করুন।"
                  : "Manage student batches, assign missions, and audit handwritten khata photos."}
              </p>
            </button>
          </div>

          {/* Action Button */}
          <button
            onClick={handleRoleLogin}
            className="w-full py-3.5 px-6 rounded-2xl bg-sage-primary text-forest-offwhite font-bold text-sm hover:bg-sage-primary/90 transition-all flex items-center justify-center gap-2 shadow-md"
          >
            <span>
              {language === "bn"
                ? `${selectedRole === "student" ? "শিক্ষার্থী" : "শিক্ষক"} ড্যাশবোর্ডে প্রবেশ করুন`
                : `Enter as ${selectedRole === "student" ? "Student" : "Teacher"}`}
            </span>
            <ArrowRight className="w-4 h-4" />
          </button>

          {/* One-Click Demo Logins for Congress Evaluators */}
          <div className="pt-4 border-t border-sage-tint/40 dark:border-forest-pine/30 space-y-2">
            <div className="text-[11px] uppercase font-mono font-bold tracking-wider text-forest-pine dark:text-sage-tint text-center">
              Congress Evaluation One-Click Shortcuts
            </div>
            <div className="grid grid-cols-2 gap-2">
              <button
                onClick={() => {
                  loginAsDemoStudent();
                  router.push("/app");
                }}
                className="p-2 rounded-xl border border-sage-tint bg-sage-mist/30 text-xs font-semibold text-forest-slate dark:text-sage-mist hover:border-sage-primary flex items-center justify-center gap-1.5"
              >
                <UserCheck className="w-3.5 h-3.5 text-sage-primary" />
                <span>Demo Student (@tanvir_09)</span>
              </button>

              <button
                onClick={() => {
                  loginAsDemoAdmin();
                  router.push("/admin");
                }}
                className="p-2 rounded-xl border border-sage-tint bg-sage-mist/30 text-xs font-semibold text-forest-slate dark:text-sage-mist hover:border-sage-primary flex items-center justify-center gap-1.5"
              >
                <Lock className="w-3.5 h-3.5 text-sage-primary" />
                <span>Demo Admin (Sandipta)</span>
              </button>
            </div>
          </div>

          <div className="text-center text-xs text-forest-pine dark:text-sage-tint">
            {language === "bn" ? "অ্যাকাউন্ট নেই?" : "Don't have an account yet?"}{" "}
            <Link href="/signup" className="text-sage-primary font-bold hover:underline">
              {language === "bn" ? "নতুন অ্যাকাউন্ট খুলুন" : "Sign Up"}
            </Link>
          </div>
        </div>
      </main>

      <Footer />
    </div>
  );
}
