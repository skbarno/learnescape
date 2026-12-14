"use client";

import React, { useState, Suspense } from "react";
import { useRouter, useSearchParams } from "next/navigation";
import { useLanguage } from "@/lib/language-context";
import { useAuth } from "@/lib/auth-context";
import { CongressHub } from "@/components/layout/CongressHub";
import { Navbar } from "@/components/layout/Navbar";
import { Footer } from "@/components/layout/Footer";
import { NCTB_CLASSES } from "@/lib/curriculum-data";
import {
  GraduationCap,
  School,
  CheckCircle2,
  ArrowRight,
  Shield,
  User,
  AtSign,
  Building,
  BookOpen,
} from "lucide-react";

function OnboardingContent() {
  const { language } = useLanguage();
  const searchParams = useSearchParams();
  const roleParam = searchParams.get("role") === "teacher" ? "teacher" : "student";
  const { loginAsCustom } = useAuth();
  const router = useRouter();

  // Student State
  const [handle, setHandle] = useState("");
  const [fullName, setFullName] = useState("");
  const [institution, setInstitution] = useState("");
  const [academicLevel, setAcademicLevel] = useState("Class 10 (SSC Candidate)");
  const [curriculumType, setCurriculumType] = useState("NCTB Bangla Version");

  // Teacher State
  const [teacherName, setTeacherName] = useState("");
  const [teacherInstitution, setTeacherInstitution] = useState("");
  const [subjectsTaught, setSubjectsTaught] = useState("Physics & Chemistry");
  const [classesManaged, setClassesManaged] = useState("Class 9, Class 10");

  const isHandleValid = handle.length >= 3 && /^[a-zA-Z0-9_]+$/.test(handle);

  const handleSubmitStudent = (e: React.FormEvent) => {
    e.preventDefault();
    if (!handle || !fullName) return;

    loginAsCustom({
      role: "student",
      username: handle.toLowerCase(),
      fullName: fullName,
      institution: institution || "Dhaka Residential Model College",
      academicLevel: academicLevel,
      curriculumType: curriculumType,
      rankTier: "Bronze Explorer",
      streakDays: 1,
      xpPoints: 100,
      syllabusMasteryPercentage: 5,
      avatarUrl: `https://avatar.vercel.sh/${handle}?text=${fullName.slice(0, 2).toUpperCase()}`,
      escapesCompleted: 0,
      friendsCount: 0,
    });

    router.push("/app");
  };

  const handleSubmitTeacher = (e: React.FormEvent) => {
    e.preventDefault();
    if (!teacherName || !teacherInstitution) return;

    loginAsCustom({
      role: "teacher",
      username: teacherName.toLowerCase().replace(/\s+/g, "_"),
      fullName: teacherName,
      institution: teacherInstitution,
      academicLevel: `Instructor: ${classesManaged}`,
      curriculumType: "NCTB Curriculum",
      rankTier: "Grandmaster",
      streakDays: 5,
      xpPoints: 2500,
      syllabusMasteryPercentage: 100,
      avatarUrl: `https://avatar.vercel.sh/${teacherName}?text=TR`,
    });

    router.push("/app/institution");
  };

  return (
    <div className="w-full max-w-2xl bg-white dark:bg-forest-slate rounded-3xl border border-sage-tint dark:border-forest-pine shadow-elevated p-6 sm:p-8 space-y-6">
      <div className="text-center space-y-2">
        <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-sage-primary/10 text-sage-primary text-xs font-semibold">
          {roleParam === "student" ? (
            <>
              <GraduationCap className="w-3.5 h-3.5" />
              <span>{language === "bn" ? "শিক্ষার্থী অনবোর্ডিং প্রোফাইল" : "Student Onboarding Setup"}</span>
            </>
          ) : (
            <>
              <School className="w-3.5 h-3.5" />
              <span>{language === "bn" ? "শিক্ষক কমান্ড সেটআপ" : "Teacher Command Setup"}</span>
            </>
          )}
        </div>
        <h1 className="text-2xl sm:text-3xl font-extrabold text-forest-slate dark:text-sage-mist">
          {roleParam === "student"
            ? language === "bn"
              ? "আপনার স্কলার প্রোফাইল সাজান"
              : "Forge Your Scholar Identity"
            : language === "bn"
            ? "আপনার শিক্ষক কমান্ড পোর্টাল সাজান"
            : "Setup Your Educator Command Center"}
        </h1>
      </div>

      {roleParam === "student" ? (
        <form onSubmit={handleSubmitStudent} className="space-y-4">
          {/* Handle input */}
          <div>
            <label className="block text-xs font-bold uppercase tracking-wider text-forest-pine dark:text-sage-tint mb-1.5">
              {language === "bn" ? "ইউনিক স্কলার হ্যান্ডেল (@username)" : "Unique Scholar Handle (@username)"}
            </label>
            <div className="relative">
              <span className="absolute left-3.5 top-1/2 -translate-y-1/2 text-sage-primary font-bold">
                @
              </span>
              <input
                type="text"
                required
                value={handle}
                onChange={(e) => setHandle(e.target.value.replace(/[^a-zA-Z0-9_]/g, ""))}
                placeholder="rafi_builds"
                className="w-full pl-8 pr-4 py-2.5 rounded-xl border border-sage-tint dark:border-forest-pine bg-white dark:bg-forest-obsidian text-forest-slate dark:text-sage-mist font-mono text-sm focus:outline-none focus:ring-2 focus:ring-sage-primary"
              />
            </div>
            {handle.length > 0 && (
              <p className={`text-[11px] mt-1 ${isHandleValid ? "text-emerald-600 font-semibold" : "text-amber-600"}`}>
                {isHandleValid
                  ? language === "bn"
                    ? `লডারবোর্ডে পাওয়া যাবে: @${handle}`
                    : `Available on global leaderboard: @${handle}`
                  : language === "bn"
                  ? "কমপক্ষে ৩টি অক্ষর বা সংখ্যা প্রয়োজন"
                  : "Must be at least 3 letters/numbers"}
              </p>
            )}
          </div>

          {/* Full Name */}
          <div>
            <label className="block text-xs font-bold uppercase tracking-wider text-forest-pine dark:text-sage-tint mb-1.5">
              {language === "bn" ? "পুরো নাম" : "Full Name"}
            </label>
            <input
              type="text"
              required
              value={fullName}
              onChange={(e) => setFullName(e.target.value)}
              placeholder="Rafiul Islam"
              className="w-full px-4 py-2.5 rounded-xl border border-sage-tint dark:border-forest-pine bg-white dark:bg-forest-obsidian text-forest-slate dark:text-sage-mist text-sm focus:outline-none focus:ring-2 focus:ring-sage-primary"
            />
          </div>

          {/* School / Institution */}
          <div>
            <label className="block text-xs font-bold uppercase tracking-wider text-forest-pine dark:text-sage-tint mb-1.5">
              {language === "bn" ? "বিদ্যালয় / শিক্ষাপ্রতিষ্ঠান" : "School / Institution Name"}
            </label>
            <input
              type="text"
              value={institution}
              onChange={(e) => setInstitution(e.target.value)}
              placeholder="Dhaka Residential Model College"
              className="w-full px-4 py-2.5 rounded-xl border border-sage-tint dark:border-forest-pine bg-white dark:bg-forest-obsidian text-forest-slate dark:text-sage-mist text-sm focus:outline-none focus:ring-2 focus:ring-sage-primary"
            />
          </div>

          {/* Academic Level & Class Selector */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <div>
              <label className="block text-xs font-bold uppercase tracking-wider text-forest-pine dark:text-sage-tint mb-1.5">
                {language === "bn" ? "অ্যাকাডেমিক শ্রেণি" : "Academic Level"}
              </label>
              <select
                value={academicLevel}
                onChange={(e) => setAcademicLevel(e.target.value)}
                className="w-full px-4 py-2.5 rounded-xl border border-sage-tint dark:border-forest-pine bg-white dark:bg-forest-obsidian text-forest-slate dark:text-sage-mist text-sm focus:outline-none focus:ring-2 focus:ring-sage-primary"
              >
                {NCTB_CLASSES.map((c) => (
                  <option key={c.classNumber} value={c.nameEn}>
                    {language === "bn" ? c.nameBn : c.nameEn}
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label className="block text-xs font-bold uppercase tracking-wider text-forest-pine dark:text-sage-tint mb-1.5">
                {language === "bn" ? "পাঠ্যক্রম সংস্করণ" : "Curriculum Standard"}
              </label>
              <select
                value={curriculumType}
                onChange={(e) => setCurriculumType(e.target.value)}
                className="w-full px-4 py-2.5 rounded-xl border border-sage-tint dark:border-forest-pine bg-white dark:bg-forest-obsidian text-forest-slate dark:text-sage-mist text-sm focus:outline-none focus:ring-2 focus:ring-sage-primary"
              >
                <option value="NCTB Bangla Version">NCTB Bangla Version</option>
                <option value="NCTB English Version">NCTB English Version</option>
                <option value="Cambridge / Edexcel">Cambridge / Edexcel</option>
                <option value="Higher Education / University">Higher Education / University</option>
              </select>
            </div>
          </div>

          <button
            type="submit"
            disabled={!handle || !fullName}
            className="w-full mt-4 py-3.5 px-6 rounded-2xl bg-sage-primary text-forest-offwhite font-bold text-sm hover:bg-sage-primary/90 disabled:opacity-50 transition-all flex items-center justify-center gap-2 shadow-md"
          >
            <span>{language === "bn" ? "স্কলার ড্যাশবোর্ডে প্রবেশ করুন" : "Initialize Scholar Dashboard"}</span>
            <ArrowRight className="w-4 h-4" />
          </button>
        </form>
      ) : (
        <form onSubmit={handleSubmitTeacher} className="space-y-4">
          <div>
            <label className="block text-xs font-bold uppercase tracking-wider text-forest-pine dark:text-sage-tint mb-1.5">
              {language === "bn" ? "শিক্ষক / প্রশিক্ষকের নাম" : "Teacher / Instructor Name"}
            </label>
            <input
              type="text"
              required
              value={teacherName}
              onChange={(e) => setTeacherName(e.target.value)}
              placeholder="Master Rafiqul Islam"
              className="w-full px-4 py-2.5 rounded-xl border border-sage-tint dark:border-forest-pine bg-white dark:bg-forest-obsidian text-forest-slate dark:text-sage-mist text-sm focus:outline-none focus:ring-2 focus:ring-sage-primary"
            />
          </div>

          <div>
            <label className="block text-xs font-bold uppercase tracking-wider text-forest-pine dark:text-sage-tint mb-1.5">
              {language === "bn" ? "বিদ্যালয় / কোচিং সেন্টারের নাম" : "School / Coaching Center Name"}
            </label>
            <input
              type="text"
              required
              value={teacherInstitution}
              onChange={(e) => setTeacherInstitution(e.target.value)}
              placeholder="Motijheel Ideal School & College"
              className="w-full px-4 py-2.5 rounded-xl border border-sage-tint dark:border-forest-pine bg-white dark:bg-forest-obsidian text-forest-slate dark:text-sage-mist text-sm focus:outline-none focus:ring-2 focus:ring-sage-primary"
            />
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <div>
              <label className="block text-xs font-bold uppercase tracking-wider text-forest-pine dark:text-sage-tint mb-1.5">
                {language === "bn" ? "পাঠদানের বিষয়সমূহ" : "Subjects Taught"}
              </label>
              <input
                type="text"
                value={subjectsTaught}
                onChange={(e) => setSubjectsTaught(e.target.value)}
                placeholder="Physics, Higher Math"
                className="w-full px-4 py-2.5 rounded-xl border border-sage-tint dark:border-forest-pine bg-white dark:bg-forest-obsidian text-forest-slate dark:text-sage-mist text-sm focus:outline-none focus:ring-2 focus:ring-sage-primary"
              />
            </div>

            <div>
              <label className="block text-xs font-bold uppercase tracking-wider text-forest-pine dark:text-sage-tint mb-1.5">
                {language === "bn" ? "পরিচালিত শ্রেণিসমূহ" : "Classes Managed"}
              </label>
              <input
                type="text"
                value={classesManaged}
                onChange={(e) => setClassesManaged(e.target.value)}
                placeholder="Class 9, Class 10"
                className="w-full px-4 py-2.5 rounded-xl border border-sage-tint dark:border-forest-pine bg-white dark:bg-forest-obsidian text-forest-slate dark:text-sage-mist text-sm focus:outline-none focus:ring-2 focus:ring-sage-primary"
              />
            </div>
          </div>

          <button
            type="submit"
            disabled={!teacherName || !teacherInstitution}
            className="w-full mt-4 py-3.5 px-6 rounded-2xl bg-sage-primary text-forest-offwhite font-bold text-sm hover:bg-sage-primary/90 disabled:opacity-50 transition-all flex items-center justify-center gap-2 shadow-md"
          >
            <span>{language === "bn" ? "কমান্ড সেন্টার চালু করুন" : "Initialize Command Center"}</span>
            <ArrowRight className="w-4 h-4" />
          </button>
        </form>
      )}
    </div>
  );
}

export default function OnboardingPage() {
  return (
    <div className="min-h-screen flex flex-col bg-sage-mist/20 dark:bg-forest-obsidian text-forest-slate dark:text-sage-mist">
      <CongressHub />
      <Navbar />
      <main className="flex-1 flex items-center justify-center p-4 py-12">
        <Suspense fallback={<div className="p-8 text-center text-sm font-mono">Loading setup...</div>}>
          <OnboardingContent />
        </Suspense>
      </main>
      <Footer />
    </div>
  );
}
