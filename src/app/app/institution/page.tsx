"use client";

import React, { useState } from "react";
import Link from "next/link";
import { useLanguage } from "@/lib/language-context";
import { useAuth } from "@/lib/auth-context";
import { CongressHub } from "@/components/layout/CongressHub";
import { Navbar } from "@/components/layout/Navbar";
import { Footer } from "@/components/layout/Footer";
import { TEACHER_BATCHES, SUBJECTS_CLASS_10 } from "@/lib/curriculum-data";
import {
  School,
  Users,
  PlusCircle,
  FileCheck2,
  Calendar,
  Download,
  Eye,
  CheckCircle2,
  Clock,
  ArrowRight,
  BookOpen,
  Sparkles,
  Camera,
  X,
  Upload,
} from "lucide-react";

export default function InstitutionDashboard() {
  const { language } = useLanguage();
  const { user } = useAuth();

  const [activeBatchId, setActiveBatchId] = useState<string>("batch-sc10b");
  const [selectedStudentKhata, setSelectedStudentKhata] = useState<{
    name: string;
    handle: string;
    score: number;
  } | null>(null);
  const [showAssignModal, setShowAssignModal] = useState<boolean>(false);
  const [exportNotice, setExportNotice] = useState<boolean>(false);

  const activeBatch = TEACHER_BATCHES.find((b) => b.id === activeBatchId) || TEACHER_BATCHES[0];

  const handleExportCSV = () => {
    setExportNotice(true);
    setTimeout(() => setExportNotice(false), 3000);
  };

  return (
    <div className="min-h-screen flex flex-col bg-sage-mist/20 dark:bg-forest-obsidian text-forest-slate dark:text-sage-mist">
      <CongressHub />
      <Navbar />

      <main className="flex-1 max-w-7xl w-full mx-auto px-4 sm:px-6 lg:px-8 py-8 space-y-8">
        {/* Command Header */}
        <div className="p-6 rounded-3xl bg-white dark:bg-forest-slate border border-sage-tint dark:border-forest-pine shadow-subtle flex flex-col md:flex-row items-start md:items-center justify-between gap-4">
          <div className="flex items-center gap-4">
            <div className="w-14 h-14 rounded-2xl bg-sage-secondary text-forest-offwhite flex items-center justify-center font-bold">
              <School className="w-7 h-7" />
            </div>
            <div>
              <div className="flex items-center gap-2">
                <span className="text-[10px] uppercase font-mono font-bold tracking-wider px-2 py-0.5 rounded bg-sage-primary text-forest-offwhite">
                  Instructor Command
                </span>
                <span className="text-xs text-forest-pine dark:text-sage-tint">
                  {user?.institution || "Motijheel Ideal School & College"}
                </span>
              </div>
              <h1 className="text-xl sm:text-2xl font-extrabold text-forest-slate dark:text-sage-mist mt-0.5">
                {user?.fullName || "Master Rafiqul Islam"}
              </h1>
            </div>
          </div>

          <div className="flex flex-wrap items-center gap-2">
            <button
              onClick={() => setShowAssignModal(true)}
              className="px-4 py-2.5 rounded-xl bg-sage-primary text-forest-offwhite text-xs font-semibold hover:bg-sage-primary/90 transition-colors flex items-center gap-2 shadow-sm"
            >
              <PlusCircle className="w-4 h-4" />
              <span>{language === "bn" ? "নতুন মিশন অ্যাসাইন করুন" : "Assign Escape Mission"}</span>
            </button>

            <button
              onClick={handleExportCSV}
              className="px-4 py-2.5 rounded-xl border border-sage-tint dark:border-forest-pine bg-white dark:bg-forest-obsidian text-xs font-semibold text-forest-slate dark:text-sage-mist hover:border-sage-primary transition-colors flex items-center gap-2"
            >
              <Download className="w-4 h-4 text-sage-primary" />
              <span>{language === "bn" ? "রিপোর্ট ডাউনলোড (CSV)" : "Export Matrix"}</span>
            </button>
          </div>
        </div>

        {exportNotice && (
          <div className="p-3 rounded-xl bg-emerald-50 dark:bg-emerald-950/20 border border-emerald-400 text-xs text-emerald-800 dark:text-emerald-300 font-medium">
            {language === "bn"
              ? "শিক্ষার্থী পারফরম্যান্স ও খাতা গ্রেডিং রিপোর্ট সফলভাবে ডাউনলোড হয়েছে।"
              : "Batch Performance and Khata Verification Matrix successfully exported to CSV."}
          </div>
        )}

        {/* Batch Selection Tabs */}
        <div className="flex items-center gap-3 overflow-x-auto pb-2">
          {TEACHER_BATCHES.map((batch) => (
            <button
              key={batch.id}
              onClick={() => setActiveBatchId(batch.id)}
              className={`px-5 py-3 rounded-2xl border text-left transition-all shrink-0 ${
                activeBatchId === batch.id
                  ? "border-sage-primary bg-white dark:bg-forest-slate shadow-sm ring-1 ring-sage-primary"
                  : "border-sage-tint/60 dark:border-forest-pine/40 bg-sage-mist/30 dark:bg-forest-obsidian/30 hover:border-sage-primary"
              }`}
            >
              <div className="text-xs font-bold text-forest-slate dark:text-sage-mist">
                {batch.name}
              </div>
              <div className="text-[11px] font-mono text-sage-primary mt-0.5">
                Join Code: <strong className="tracking-widest">{batch.joinCode}</strong> | {batch.totalStudents} Students
              </div>
            </button>
          ))}
        </div>

        {/* Student Performance Matrix Table */}
        <div className="bg-white dark:bg-forest-slate rounded-3xl border border-sage-tint dark:border-forest-pine p-6 shadow-subtle space-y-4">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 border-b border-sage-tint/40 dark:border-forest-pine/30 pb-4">
            <div>
              <h3 className="text-lg font-bold text-forest-slate dark:text-sage-mist">
                {language === "bn" ? "লাইভ শিক্ষার্থী পারফরম্যান্স ম্যাট্রিক্স" : "Real-time Student Mastery Matrix"}
              </h3>
              <p className="text-xs text-forest-pine dark:text-sage-tint">
                Active Batch: {activeBatch.name}
              </p>
            </div>
            <div className="text-xs font-mono font-bold text-sage-primary">
              Average Mastery: {activeBatch.averageMastery}%
            </div>
          </div>

          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs">
              <thead>
                <tr className="border-b border-sage-tint/40 dark:border-forest-pine/30 text-forest-pine dark:text-sage-tint uppercase tracking-wider font-semibold">
                  <th className="py-3 px-4">Student</th>
                  <th className="py-3 px-4">Handle</th>
                  <th className="py-3 px-4">Missions</th>
                  <th className="py-3 px-4">Khata Score</th>
                  <th className="py-3 px-4">Last Active</th>
                  <th className="py-3 px-4">Status</th>
                  <th className="py-3 px-4 text-right">Khata Inspection</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-sage-tint/30 dark:divide-forest-pine/20">
                {activeBatch.students.map((student) => (
                  <tr key={student.id} className="hover:bg-sage-mist/20 transition-colors">
                    <td className="py-3 px-4 font-bold text-forest-slate dark:text-sage-mist">
                      {student.name}
                    </td>
                    <td className="py-3 px-4 font-mono text-sage-primary">
                      {student.handle}
                    </td>
                    <td className="py-3 px-4 font-mono">
                      {student.completedMissions} Completed
                    </td>
                    <td className="py-3 px-4">
                      <span className="font-mono font-bold text-emerald-600 dark:text-emerald-400">
                        {student.khataScore}%
                      </span>
                    </td>
                    <td className="py-3 px-4 text-forest-pine dark:text-sage-tint">
                      {student.lastActive}
                    </td>
                    <td className="py-3 px-4">
                      <span
                        className={`px-2 py-0.5 rounded text-[10px] font-bold ${
                          student.status === "Submitted"
                            ? "bg-emerald-100 dark:bg-emerald-950/40 text-emerald-700 dark:text-emerald-300"
                            : student.status === "Pending Review"
                            ? "bg-amber-100 dark:bg-amber-950/40 text-amber-700 dark:text-amber-300"
                            : "bg-red-100 dark:bg-red-950/40 text-red-700 dark:text-red-300"
                        }`}
                      >
                        {student.status}
                      </span>
                    </td>
                    <td className="py-3 px-4 text-right">
                      <button
                        onClick={() =>
                          setSelectedStudentKhata({
                            name: student.name,
                            handle: student.handle,
                            score: student.khataScore,
                          })
                        }
                        className="inline-flex items-center gap-1.5 px-3 py-1 rounded-lg bg-sage-mist dark:bg-forest-obsidian text-forest-slate dark:text-sage-mist border border-sage-tint text-[11px] font-semibold hover:border-sage-primary"
                      >
                        <Eye className="w-3.5 h-3.5 text-sage-primary" />
                        <span>Inspect Khata</span>
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>

        {/* Khata Proof Inspector Modal */}
        {selectedStudentKhata && (
          <div className="fixed inset-0 z-50 bg-black/70 backdrop-blur-sm flex items-center justify-center p-4">
            <div className="w-full max-w-xl bg-white dark:bg-forest-slate rounded-3xl border border-sage-primary shadow-2xl p-6 space-y-4">
              <div className="flex items-center justify-between border-b border-sage-tint/40 dark:border-forest-pine/30 pb-3">
                <div className="flex items-center gap-2">
                  <Camera className="w-5 h-5 text-sage-primary" />
                  <div>
                    <h3 className="font-bold text-sm text-forest-slate dark:text-sage-mist">
                      Handwritten Khata Inspection: {selectedStudentKhata.name}
                    </h3>
                    <span className="text-[10px] font-mono text-sage-primary">
                      {selectedStudentKhata.handle}
                    </span>
                  </div>
                </div>
                <button
                  onClick={() => setSelectedStudentKhata(null)}
                  className="p-1 rounded-lg text-forest-pine hover:bg-sage-mist"
                >
                  <X className="w-5 h-5" />
                </button>
              </div>

              {/* Sample Khata Photo with AI Bounding Boxes */}
              <div className="relative rounded-2xl overflow-hidden border border-sage-tint bg-black">
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img
                  src="https://images.unsplash.com/photo-1544717305-2782549b5136?auto=format&fit=crop&w=800&q=80"
                  alt="Student Khata Workings"
                  className="w-full h-64 object-cover"
                />
                <div className="absolute top-3 right-3 bg-emerald-500 text-forest-offwhite px-2.5 py-1 rounded-md text-[11px] font-mono font-bold shadow">
                  OCR Score: {selectedStudentKhata.score}%
                </div>
              </div>

              <div className="p-3.5 rounded-xl bg-sage-mist/50 dark:bg-forest-obsidian text-xs space-y-1.5">
                <div className="font-bold text-forest-slate dark:text-sage-mist">
                  AI Vision Evaluation Summary:
                </div>
                <p className="text-forest-pine dark:text-sage-tint leading-relaxed">
                  Formula s = ut + 0.5at^2 correctly derived from definition of average velocity. Intermediate step 3 verified with authentic student handwriting. No LLM copy-paste hallucination detected.
                </p>
              </div>

              <div className="flex justify-end pt-2">
                <button
                  onClick={() => setSelectedStudentKhata(null)}
                  className="px-5 py-2 rounded-xl bg-sage-primary text-forest-offwhite text-xs font-semibold hover:bg-sage-primary/90"
                >
                  Close Inspection
                </button>
              </div>
            </div>
          </div>
        )}

        {/* Assign Mission Modal */}
        {showAssignModal && (
          <div className="fixed inset-0 z-50 bg-black/70 backdrop-blur-sm flex items-center justify-center p-4">
            <div className="w-full max-w-lg bg-white dark:bg-forest-slate rounded-3xl border border-sage-primary shadow-2xl p-6 space-y-4">
              <div className="flex items-center justify-between border-b border-sage-tint/40 dark:border-forest-pine/30 pb-3">
                <h3 className="font-bold text-sm text-forest-slate dark:text-sage-mist">
                  Assign Escape Mission as Homework
                </h3>
                <button
                  onClick={() => setShowAssignModal(false)}
                  className="p-1 rounded-lg text-forest-pine hover:bg-sage-mist"
                >
                  <X className="w-5 h-5" />
                </button>
              </div>

              <div className="space-y-3 text-xs">
                <div>
                  <label className="block font-bold text-forest-pine dark:text-sage-tint mb-1">
                    Select Subject & Chapter
                  </label>
                  <select className="w-full px-3 py-2 rounded-xl border border-sage-tint dark:border-forest-pine bg-white dark:bg-forest-obsidian text-forest-slate dark:text-sage-mist">
                    <option>Physics: Motion & Kinematics (Ch 2)</option>
                    <option>Physics: Work, Power & Energy (Ch 4)</option>
                    <option>Chemistry: Chemical Bonds (Ch 5)</option>
                    <option>Higher Math: Exponential & Logarithmic Functions (Ch 9)</option>
                  </select>
                </div>

                <div>
                  <label className="block font-bold text-forest-pine dark:text-sage-tint mb-1">
                    Target Batch
                  </label>
                  <select className="w-full px-3 py-2 rounded-xl border border-sage-tint dark:border-forest-pine bg-white dark:bg-forest-obsidian text-forest-slate dark:text-sage-mist">
                    <option>Class 10 Science - Section B (Code: SC10B)</option>
                    <option>Class 9 Physics - Morning Squad (Code: PHY9M)</option>
                  </select>
                </div>

                <div>
                  <label className="block font-bold text-forest-pine dark:text-sage-tint mb-1">
                    Submission Due Date
                  </label>
                  <input
                    type="date"
                    defaultValue="2026-11-25"
                    className="w-full px-3 py-2 rounded-xl border border-sage-tint dark:border-forest-pine bg-white dark:bg-forest-obsidian text-forest-slate dark:text-sage-mist"
                  />
                </div>
              </div>

              <div className="flex justify-end gap-2 pt-2">
                <button
                  onClick={() => setShowAssignModal(false)}
                  className="px-4 py-2 rounded-xl border border-sage-tint text-xs font-semibold text-forest-slate dark:text-sage-mist"
                >
                  Cancel
                </button>
                <button
                  onClick={() => setShowAssignModal(false)}
                  className="px-5 py-2 rounded-xl bg-sage-primary text-forest-offwhite text-xs font-semibold hover:bg-sage-primary/90"
                >
                  Publish Mission to Batch
                </button>
              </div>
            </div>
          </div>
        )}
      </main>

      <Footer />
    </div>
  );
}
