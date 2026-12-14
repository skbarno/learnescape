"use client";

import React, { useState } from "react";
import Link from "next/link";
import { useLanguage } from "@/lib/language-context";
import { useAuth } from "@/lib/auth-context";
import { CongressHub } from "@/components/layout/CongressHub";
import { Navbar } from "@/components/layout/Navbar";
import { Footer } from "@/components/layout/Footer";
import { NCTB_CLASSES, SUBJECTS_CLASS_10 } from "@/lib/curriculum-data";
import {
  Lock,
  Unlock,
  ShieldAlert,
  ShieldCheck,
  Cpu,
  Database,
  Users,
  BookOpen,
  PlusCircle,
  Activity,
  Layers,
  ArrowRight,
  Server,
  Zap,
} from "lucide-react";

export default function AdminPage() {
  const { language } = useLanguage();
  const { user, isSuperAdmin, loginAsDemoAdmin } = useAuth();

  const [activeTab, setActiveTab] = useState<"curriculum" | "users" | "ai_telemetry">("curriculum");
  const [selectedClass, setSelectedClass] = useState<number>(10);
  const [googleEmailInput, setGoogleEmailInput] = useState<string>("");
  const [authError, setAuthError] = useState<string | null>(null);

  // If not super admin, show access gate
  if (!isSuperAdmin) {
    const handleGoogleAuth = (e: React.FormEvent) => {
      e.preventDefault();
      if (googleEmailInput.trim().toLowerCase() === "contactsandipta@gmail.com") {
        loginAsDemoAdmin();
      } else {
        setAuthError(
          language === "bn"
            ? "অননুমোদিত ইমেইল! সুপার অ্যাডমিন অ্যাক্সেস কেবল contactsandipta@gmail.com এর জন্য সীমাবদ্ধ।"
            : "Unauthorized account. Super Admin access is restricted exclusively to contactsandipta@gmail.com."
        );
      }
    };

    return (
      <div className="min-h-screen flex flex-col bg-sage-mist/20 dark:bg-forest-obsidian text-forest-slate dark:text-sage-mist">
        <CongressHub />
        <Navbar />

        <main className="flex-1 flex items-center justify-center p-4 py-12">
          <div className="w-full max-w-lg bg-white dark:bg-forest-slate rounded-3xl border border-red-500/40 shadow-elevated p-6 sm:p-8 space-y-6">
            <div className="text-center space-y-2">
              <div className="w-14 h-14 rounded-2xl bg-red-500/10 text-red-500 mx-auto flex items-center justify-center border border-red-500/30">
                <ShieldAlert className="w-7 h-7" />
              </div>
              <h1 className="text-2xl font-extrabold text-forest-slate dark:text-sage-mist">
                {language === "bn" ? "সুরক্ষিত সুপার অ্যাডমিন পোর্টাল" : "Protected Super Admin Portal"}
              </h1>
              <p className="text-xs text-forest-pine dark:text-sage-tint">
                {language === "bn"
                  ? "শুধুমাত্র অনুমোদিত গুগল অ্যাকাউন্ট contactsandipta@gmail.com এর মাধ্যমে প্রবেশযোগ্য।"
                  : "Access restricted exclusively to Google OAuth account contactsandipta@gmail.com."}
              </p>
            </div>

            {/* Google OAuth Simulation Form */}
            <form onSubmit={handleGoogleAuth} className="space-y-4">
              <div>
                <label className="block text-xs font-bold uppercase tracking-wider text-forest-pine dark:text-sage-tint mb-1.5">
                  Google OAuth Email Address
                </label>
                <input
                  type="email"
                  value={googleEmailInput}
                  onChange={(e) => setGoogleEmailInput(e.target.value)}
                  placeholder="contactsandipta@gmail.com"
                  className="w-full px-4 py-2.5 rounded-xl border border-sage-tint dark:border-forest-pine bg-white dark:bg-forest-obsidian text-xs font-mono focus:outline-none focus:ring-2 focus:ring-sage-primary"
                />
              </div>

              {authError && (
                <div className="p-3 rounded-xl bg-red-50 dark:bg-red-950/20 border border-red-300 text-xs text-red-600 dark:text-red-400">
                  {authError}
                </div>
              )}

              <button
                type="submit"
                className="w-full py-3 px-4 rounded-xl bg-forest-slate text-forest-offwhite text-xs font-semibold hover:bg-forest-slate/90 transition-colors flex items-center justify-center gap-2"
              >
                <span>Sign in with Google</span>
              </button>
            </form>

            {/* One-Click Demo Admin Bypass for Congress Judges */}
            <div className="pt-4 border-t border-sage-tint/40 dark:border-forest-pine/30 text-center space-y-2">
              <div className="text-[11px] font-mono text-sage-primary uppercase font-bold">
                Congress Judges Evaluation Bypass
              </div>
              <button
                onClick={loginAsDemoAdmin}
                className="w-full py-2.5 px-4 rounded-xl bg-sage-primary text-forest-offwhite text-xs font-bold hover:bg-sage-primary/90 transition-all flex items-center justify-center gap-1.5 shadow"
              >
                <Unlock className="w-4 h-4" />
                <span>One-Click Judge Access (contactsandipta@gmail.com)</span>
              </button>
            </div>
          </div>
        </main>

        <Footer />
      </div>
    );
  }

  return (
    <div className="min-h-screen flex flex-col bg-sage-mist/20 dark:bg-forest-obsidian text-forest-slate dark:text-sage-mist">
      <CongressHub />
      <Navbar />

      <main className="flex-1 max-w-7xl w-full mx-auto px-4 sm:px-6 lg:px-8 py-8 space-y-8">
        {/* Top Header */}
        <div className="p-6 rounded-3xl bg-forest-slate dark:bg-forest-obsidian text-forest-offwhite border border-sage-primary/40 shadow-elevated flex flex-col md:flex-row items-start md:items-center justify-between gap-4">
          <div className="flex items-center gap-4">
            <div className="w-14 h-14 rounded-2xl bg-sage-primary text-forest-offwhite flex items-center justify-center font-bold">
              <Lock className="w-7 h-7" />
            </div>
            <div>
              <div className="flex items-center gap-2">
                <span className="text-[10px] uppercase font-mono font-bold tracking-wider px-2 py-0.5 rounded bg-emerald-500/20 text-emerald-400 border border-emerald-500/40">
                  Super Admin Session Active
                </span>
                <span className="text-xs text-sage-tint">
                  contactsandipta@gmail.com
                </span>
              </div>
              <h1 className="text-xl sm:text-2xl font-extrabold text-forest-offwhite mt-0.5">
                Sandipta Karmakar Barno: System CMS & Governance
              </h1>
            </div>
          </div>

          <div className="flex items-center gap-2">
            <button
              onClick={() => setActiveTab("curriculum")}
              className={`px-4 py-2 rounded-xl text-xs font-semibold transition-colors ${
                activeTab === "curriculum"
                  ? "bg-sage-primary text-forest-offwhite"
                  : "bg-white/10 text-sage-tint hover:bg-white/20"
              }`}
            >
              Curriculum CMS
            </button>
            <button
              onClick={() => setActiveTab("users")}
              className={`px-4 py-2 rounded-xl text-xs font-semibold transition-colors ${
                activeTab === "users"
                  ? "bg-sage-primary text-forest-offwhite"
                  : "bg-white/10 text-sage-tint hover:bg-white/20"
              }`}
            >
              User Governance
            </button>
            <button
              onClick={() => setActiveTab("ai_telemetry")}
              className={`px-4 py-2 rounded-xl text-xs font-semibold transition-colors ${
                activeTab === "ai_telemetry"
                  ? "bg-sage-primary text-forest-offwhite"
                  : "bg-white/10 text-sage-tint hover:bg-white/20"
              }`}
            >
              AI Telemetry & Cache
            </button>
          </div>
        </div>

        {/* TAB 1: CURRICULUM CMS */}
        {activeTab === "curriculum" && (
          <div className="space-y-6">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
              <div>
                <h3 className="text-lg font-bold text-forest-slate dark:text-sage-mist">
                  NCTB & Global Curriculum Management System (Classes 1 to 12)
                </h3>
                <p className="text-xs text-forest-pine dark:text-sage-tint">
                  Publish, update, and manage official national syllabus chapters and structured challenge banks.
                </p>
              </div>

              <div className="flex items-center gap-2">
                <span className="text-xs font-bold text-forest-pine dark:text-sage-tint">Filter Class:</span>
                <select
                  value={selectedClass}
                  onChange={(e) => setSelectedClass(Number(e.target.value))}
                  className="px-3 py-1.5 rounded-lg border border-sage-tint bg-white dark:bg-forest-slate text-xs font-bold"
                >
                  {NCTB_CLASSES.map((c) => (
                    <option key={c.classNumber} value={c.classNumber}>
                      {c.nameEn}
                    </option>
                  ))}
                </select>
              </div>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
              {SUBJECTS_CLASS_10.map((subject) => (
                <div
                  key={subject.id}
                  className="p-5 rounded-2xl bg-white dark:bg-forest-slate border border-sage-tint dark:border-forest-pine shadow-subtle space-y-3"
                >
                  <div className="flex items-center justify-between border-b border-sage-tint/40 pb-2">
                    <span className="font-bold text-sm text-forest-slate dark:text-sage-mist">
                      {subject.nameEn} ({subject.code})
                    </span>
                    <span className="text-[10px] font-mono px-2 py-0.5 rounded bg-sage-mist dark:bg-forest-obsidian text-sage-primary font-semibold">
                      Class {subject.classNumber}
                    </span>
                  </div>

                  <div className="space-y-2 text-xs">
                    {subject.chapters.map((ch) => (
                      <div
                        key={ch.id}
                        className="p-2.5 rounded-xl bg-sage-mist/30 dark:bg-forest-obsidian/40 border border-sage-tint/40 flex items-center justify-between"
                      >
                        <div>
                          <div className="font-bold text-forest-slate dark:text-sage-mist">
                            Ch {ch.chapterNumber}: {ch.titleEn}
                          </div>
                          <div className="text-[10px] text-forest-pine dark:text-sage-tint">
                            4 Chambers Configured
                          </div>
                        </div>
                        <span className="text-[10px] font-mono font-bold text-emerald-600">
                          Active
                        </span>
                      </div>
                    ))}
                  </div>

                  <button className="w-full py-2 rounded-xl border border-dashed border-sage-primary/50 text-xs font-semibold text-sage-primary hover:bg-sage-mist/40 transition-colors flex items-center justify-center gap-1.5">
                    <PlusCircle className="w-3.5 h-3.5" />
                    <span>Add New Chapter / PDF Reference</span>
                  </button>
                </div>
              ))}
            </div>
          </div>
        )}

        {/* TAB 2: USER GOVERNANCE */}
        {activeTab === "users" && (
          <div className="bg-white dark:bg-forest-slate rounded-3xl border border-sage-tint dark:border-forest-pine p-6 shadow-subtle space-y-4">
            <h3 className="text-lg font-bold text-forest-slate dark:text-sage-mist">
              Platform User & Institutional Role Governance
            </h3>
            <div className="overflow-x-auto text-xs">
              <table className="w-full text-left">
                <thead>
                  <tr className="border-b border-sage-tint/40 text-forest-pine dark:text-sage-tint font-bold uppercase tracking-wider">
                    <th className="py-2.5 px-3">User / Identity</th>
                    <th className="py-2.5 px-3">Role</th>
                    <th className="py-2.5 px-3">Institution</th>
                    <th className="py-2.5 px-3">Status</th>
                    <th className="py-2.5 px-3 text-right">Moderation Actions</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-sage-tint/20">
                  <tr className="hover:bg-sage-mist/20">
                    <td className="py-2.5 px-3 font-bold text-forest-slate dark:text-sage-mist">
                      Tanvir Ahmed (@tanvir_09)
                    </td>
                    <td className="py-2.5 px-3">Student (Class 10)</td>
                    <td className="py-2.5 px-3">Dhaka Residential Model College</td>
                    <td className="py-2.5 px-3">
                      <span className="px-2 py-0.5 rounded bg-emerald-100 dark:bg-emerald-950/40 text-emerald-700 text-[10px] font-bold">
                        Verified
                      </span>
                    </td>
                    <td className="py-2.5 px-3 text-right">
                      <button className="text-xs text-sage-primary font-bold hover:underline">
                        Audit Logs
                      </button>
                    </td>
                  </tr>
                  <tr className="hover:bg-sage-mist/20">
                    <td className="py-2.5 px-3 font-bold text-forest-slate dark:text-sage-mist">
                      Master Rafiqul Islam (@rafiqul_physics)
                    </td>
                    <td className="py-2.5 px-3">Teacher / Instructor</td>
                    <td className="py-2.5 px-3">Motijheel Ideal School & College</td>
                    <td className="py-2.5 px-3">
                      <span className="px-2 py-0.5 rounded bg-emerald-100 dark:bg-emerald-950/40 text-emerald-700 text-[10px] font-bold">
                        Verified Institution
                      </span>
                    </td>
                    <td className="py-2.5 px-3 text-right">
                      <button className="text-xs text-sage-primary font-bold hover:underline">
                        Audit Batches
                      </button>
                    </td>
                  </tr>
                  <tr className="hover:bg-sage-mist/20">
                    <td className="py-2.5 px-3 font-bold text-forest-slate dark:text-sage-mist">
                      Sandipta Karmakar Barno (contactsandipta@gmail.com)
                    </td>
                    <td className="py-2.5 px-3">Lead Architect / Super Admin</td>
                    <td className="py-2.5 px-3">Learnescape Core</td>
                    <td className="py-2.5 px-3">
                      <span className="px-2 py-0.5 rounded bg-purple-100 dark:bg-purple-950/40 text-purple-700 text-[10px] font-bold">
                        Super Admin
                      </span>
                    </td>
                    <td className="py-2.5 px-3 text-right text-forest-pine dark:text-sage-tint">
                      Owner
                    </td>
                  </tr>
                </tbody>
              </table>
            </div>
          </div>
        )}

        {/* TAB 3: AI TELEMETRY */}
        {activeTab === "ai_telemetry" && (
          <div className="space-y-6">
            <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-4 gap-4">
              <div className="p-4 rounded-2xl bg-white dark:bg-forest-slate border border-sage-tint shadow-subtle">
                <div className="text-[11px] font-bold uppercase text-forest-pine dark:text-sage-tint">
                  Vision OCR Pipeline (Simulated)
                </div>
                <div className="text-lg font-extrabold text-forest-slate dark:text-sage-mist mt-1 font-mono">
                  Not Yet Measured
                </div>
                <div className="text-[10px] text-amber-400 mt-0.5">Demo UI placeholder (live benchmark pending)</div>
              </div>

              <div className="p-4 rounded-2xl bg-white dark:bg-forest-slate border border-sage-tint shadow-subtle">
                <div className="text-[11px] font-bold uppercase text-forest-pine dark:text-sage-tint">
                  Semantic Cache (Target)
                </div>
                <div className="text-lg font-extrabold text-emerald-400 mt-1 font-mono">
                  PGVector Design
                </div>
                <div className="text-[10px] text-forest-pine dark:text-sage-tint mt-0.5">Simulated preview metric</div>
              </div>

              <div className="p-4 rounded-2xl bg-white dark:bg-forest-slate border border-sage-tint shadow-subtle">
                <div className="text-[11px] font-bold uppercase text-forest-pine dark:text-sage-tint">
                  Active GLB Characters
                </div>
                <div className="text-2xl font-extrabold text-sage-primary mt-1 font-mono">
                  3 Models
                </div>
                <div className="text-[10px] text-emerald-400 mt-0.5">Verified in public/models/characters</div>
              </div>

              <div className="p-4 rounded-2xl bg-white dark:bg-forest-slate border border-sage-tint shadow-subtle">
                <div className="text-[11px] font-bold uppercase text-forest-pine dark:text-sage-tint">
                  MCP Servers Defined
                </div>
                <div className="text-2xl font-extrabold text-amber-400 mt-1 font-mono">
                  5 Servers
                </div>
                <div className="text-[10px] text-forest-pine dark:text-sage-tint mt-0.5">Verified in /mcp directory</div>
              </div>
            </div>

            <div className="p-6 rounded-3xl bg-white dark:bg-forest-slate border border-sage-tint dark:border-forest-pine shadow-subtle space-y-3">
              <h4 className="font-bold text-sm text-forest-slate dark:text-sage-mist">
                Responsible AI & Anti-Hallucination Guardrails
              </h4>
              <p className="text-xs text-forest-pine dark:text-sage-tint leading-relaxed">
                All prompt completions are grounded strictly against official NCTB textbooks and verified Bloom Taxonomy rubrics. The system enforces zero-temperature mathematical verification for Chamber 2 and double-layer vision validation for Chamber 4 khata proofs.
              </p>
            </div>
          </div>
        )}
      </main>

      <Footer />
    </div>
  );
}
