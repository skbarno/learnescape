"use client";

import React, { useState } from "react";
import { useLanguage } from "@/lib/language-context";
import { useAuth } from "@/lib/auth-context";
import {
  CreativeQuestionTask,
  reportTaskProblem,
} from "@/lib/task-schemas";
import { verifyDeterministicMathAnswer } from "@/lib/math-checker";
import { requestServerCqGrade } from "@/lib/server-client";
import { MathText } from "@/components/shared/MathText";
import { MathKeyboardInput } from "@/components/shared/MathKeyboardInput";
import { useToast } from "@/components/shared/ToastProvider";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import {
  BookOpen,
  CheckCircle2,
  Mic,
  MicOff,
  Flag,
  Send,
  AlertCircle,
} from "lucide-react";

interface CreativeQuestionPanelProps {
  task: CreativeQuestionTask;
  onComplete: (earnedMarks: number) => void;
}

interface GradedPart {
  marks: number;
  maxMarks: number;
  feedbackBn: string;
  feedbackEn: string;
  matched: boolean;
}

export const CreativeQuestionPanel: React.FC<CreativeQuestionPanelProps> = ({
  task,
  onComplete,
}) => {
  const { language } = useLanguage();
  const { user } = useAuth();
  const { toast } = useToast();

  const [answers, setAnswers] = useState<Record<string, string>>({
    ko: "",
    kho: "",
    go: "",
    gho: "",
  });
  const [graded, setGraded] = useState<Record<string, GradedPart> | null>(null);
  const [isGrading, setIsGrading] = useState(false);
  const [listeningPart, setListeningPart] = useState<string | null>(null);
  const [reported, setReported] = useState(false);

  const handleVoiceDictation = (partKey: string) => {
    if (typeof window === "undefined") return;
    const SpeechRec =
      (window as unknown as { SpeechRecognition?: new () => unknown; webkitSpeechRecognition?: new () => unknown })
        .SpeechRecognition ||
      (window as unknown as { webkitSpeechRecognition?: new () => unknown }).webkitSpeechRecognition;

    if (!SpeechRec) {
      toast({
        title: language === "bn" ? "ভয়েস সাপোর্ট নেই" : "Speech input unavailable",
        description:
          language === "bn"
            ? "এই ব্রাউজারে বাংলা স্পিচ চালু নেই; সরাসরি টাইপ করে উত্তর লিখুন।"
            : "Browser speech recognition is not active here; type your answer below.",
      });
      return;
    }

    try {
      const rec = new SpeechRec() as {
        lang: string;
        interimResults: boolean;
        onresult: (e: { results: ArrayLike<ArrayLike<{ transcript: string }>> }) => void;
        onerror: () => void;
        onend: () => void;
        start: () => void;
      };
      rec.lang = language === "bn" ? "bn-BD" : "en-US";
      rec.interimResults = false;
      setListeningPart(partKey);
      rec.onresult = (e) => {
        const transcript = e.results?.[0]?.[0]?.transcript || "";
        if (transcript) {
          setAnswers((prev) => ({
            ...prev,
            [partKey]: `${prev[partKey] ? prev[partKey] + " " : ""}${transcript}`,
          }));
        }
      };
      rec.onerror = () => setListeningPart(null);
      rec.onend = () => setListeningPart(null);
      rec.start();
    } catch {
      setListeningPart(null);
    }
  };

  const handleGradeAll = async () => {
    setIsGrading(true);
    const out: Record<string, GradedPart> = {};
    let totalEarned = 0;

    for (const part of task.parts) {
      const raw = (answers[part.partKey] || "").trim();
      if (!raw) {
        out[part.partKey] = {
          marks: 0,
          maxMarks: part.maxMarks,
          matched: false,
          feedbackBn: `উত্তর লেখা হয়নি। পাঠ্যবই (পৃষ্ঠা ${task.pageNumber}) অনুযায়ী: ${part.modelAnswerBn}`,
          feedbackEn: `No answer provided. Textbook model (p.${task.pageNumber}): ${part.modelAnswerEn}`,
        };
        continue;
      }

      const lower = raw.toLowerCase();
      let keywordHits = part.requiredKeywords.filter((kw) =>
        lower.includes(kw.toLowerCase())
      ).length;

      let mathOk = false;
      if (part.expectedMathExpr) {
        mathOk = verifyDeterministicMathAnswer(raw, part.expectedMathExpr).matched;
        if (mathOk) keywordHits += 1;
      }

      const coverage = Math.min(1, keywordHits / Math.max(1, Math.min(2, part.requiredKeywords.length)));
      let marks = Math.round(coverage * part.maxMarks);
      if (raw.length >= 6 && marks === 0 && keywordHits >= 1) marks = 1;
      if (part.expectedMathExpr && mathOk) marks = part.maxMarks;

      // Optional Cloudflare Worker Gemini rubric check for rich open-ended parts
      let aiNote: string | undefined;
      if (raw.length >= 8) {
        const srv = await requestServerCqGrade({
          stem: language === "bn" ? task.stemBn : task.stemEn,
          partLabel: language === "bn" ? part.labelBn : part.labelEn,
          prompt: language === "bn" ? part.promptBn : part.promptEn,
          studentAnswer: raw,
          modelAnswer: language === "bn" ? part.modelAnswerBn : part.modelAnswerEn,
          language,
        });
        if (srv.mode === "server" && srv.feedback) {
          aiNote = srv.feedback;
        }
      }

      totalEarned += marks;
      out[part.partKey] = {
        marks,
        maxMarks: part.maxMarks,
        matched: marks >= Math.ceil(part.maxMarks / 2),
        feedbackBn:
          aiNote ||
          (marks === part.maxMarks
            ? `পূর্ণ নম্বর (${marks}/${part.maxMarks})! মূল ধারণা সঠিকভাবে এসেছে (সূত্র: পৃষ্ঠা ${task.pageNumber})।`
            : `প্রাপ্ত নম্বর ${marks}/${part.maxMarks}। আরও নিখুঁত করতে নমুনা উত্তর দেখো: ${part.modelAnswerBn}`),
        feedbackEn:
          aiNote ||
          (marks === part.maxMarks
            ? `Full marks (${marks}/${part.maxMarks})! Core rubric satisfied (p.${task.pageNumber}).`
            : `Awarded ${marks}/${part.maxMarks}. Missing detail: ${part.modelAnswerEn}`),
      };
    }

    setGraded(out);
    setIsGrading(false);
    if (totalEarned >= 4) {
      setTimeout(() => onComplete(totalEarned), 1200);
    }
  };

  const handleReport = () => {
    reportTaskProblem({
      taskId: task.id,
      chapterId: task.chapterId,
      reason: "Student flagged CQ prompt or rubric for admin review",
      reportedBy: user?.username || "guest",
    });
    setReported(true);
    toast({
      title: language === "bn" ? "রিপোর্ট পাঠানো হয়েছে" : "Issue reported",
      description:
        language === "bn"
          ? "অ্যাডমিন রিভিউ তালিকায় যুক্ত হয়েছে।"
          : "Sent to the admin review queue.",
      variant: "success",
    });
  };

  const totalScore = graded
    ? Object.values(graded).reduce((s, item) => s + item.marks, 0)
    : null;

  return (
    <div className="space-y-5">
      <div className="flex flex-wrap items-center justify-between gap-2 border-b border-border/60 pb-3">
        <div>
          <Badge variant="outline" className="text-[11px] mb-1">
            <BookOpen className="w-3 h-3 mr-1" />
            <span>
              {language === "bn"
                ? `${task.sourceBookBn}, পৃষ্ঠা ${task.pageNumber}`
                : `${task.sourceBookEn}, p.${task.pageNumber}`}
            </span>
          </Badge>
          <h3 className="text-lg font-bold text-foreground">
            {language === "bn" ? "সৃজনশীল প্রশ্ন (১০ নম্বর · ক, খ, গ, ঘ)" : "Creative Question (10 Marks · Parts a-d)"}
          </h3>
        </div>
        <Button
          type="button"
          variant="ghost"
          size="sm"
          disabled={reported}
          onClick={handleReport}
          className="text-xs text-muted-foreground hover:text-foreground gap-1"
        >
          <Flag className="w-3.5 h-3.5" />
          <span>{reported ? (language === "bn" ? "রিপোর্ট হয়েছে" : "Reported") : (language === "bn" ? "সমস্যা রিপোর্ট" : "Report issue")}</span>
        </Button>
      </div>

      {/* Stem / উদ্দীপক */}
      <div className="rounded-xl border border-primary/30 bg-primary/5 p-4 text-sm leading-relaxed text-foreground">
        <div className="text-[11px] font-bold text-primary uppercase mb-1">
          {language === "bn" ? "উদ্দীপক" : "Question Stem"}
        </div>
        <MathText text={language === "bn" ? task.stemBn : task.stemEn} />
      </div>

      {/* 4 Parts Grid */}
      <div className="space-y-3">
        {task.parts.map((part) => {
          const partGrade = graded?.[part.partKey];
          return (
            <div
              key={part.partKey}
              className="rounded-xl border border-border bg-card/70 p-3.5 space-y-2.5"
            >
              <div className="flex flex-wrap items-center justify-between gap-2">
                <div className="text-xs font-bold text-primary">
                  {language === "bn" ? part.labelBn : part.labelEn}
                </div>
                <Button
                  type="button"
                  size="sm"
                  variant="ghost"
                  onClick={() => handleVoiceDictation(part.partKey)}
                  className="h-7 px-2 text-[11px] gap-1"
                >
                  {listeningPart === part.partKey ? (
                    <>
                      <MicOff className="w-3 h-3 text-rose-500 animate-pulse" />
                      <span>{language === "bn" ? "শুনছি..." : "Listening"}</span>
                    </>
                  ) : (
                    <>
                      <Mic className="w-3 h-3" />
                      <span>{language === "bn" ? "মুখে বলো" : "Voice"}</span>
                    </>
                  )}
                </Button>
              </div>

              <div className="text-sm font-medium text-foreground">
                <MathText text={language === "bn" ? part.promptBn : part.promptEn} />
              </div>

              {part.expectedMathExpr ? (
                <MathKeyboardInput
                  value={answers[part.partKey] || ""}
                  onChange={(val) => setAnswers((p) => ({ ...p, [part.partKey]: val }))}
                  placeholder={language === "bn" ? "সংখ্যা বা সূত্র লিখুন..." : "Enter numeric result or equation..."}
                />
              ) : (
                <textarea
                  rows={2}
                  value={answers[part.partKey] || ""}
                  onChange={(e) => setAnswers((p) => ({ ...p, [part.partKey]: e.target.value }))}
                  placeholder={language === "bn" ? "এখানে সংক্ষেপে উত্তর লিখুন..." : "Write your concise explanation..."}
                  className="w-full rounded-lg border border-border bg-background px-3 py-2 text-xs focus:outline-none focus:ring-1 focus:ring-primary"
                />
              )}

              {partGrade && (
                <div
                  className={`rounded-lg border p-2.5 text-xs ${
                    partGrade.matched
                      ? "bg-emerald-500/10 border-emerald-500/30 text-emerald-300"
                      : "bg-amber-500/10 border-amber-500/30 text-amber-200"
                  }`}
                >
                  <div className="flex items-center gap-1.5 font-semibold mb-1">
                    {partGrade.matched ? (
                      <CheckCircle2 className="w-3.5 h-3.5 text-emerald-400 shrink-0" />
                    ) : (
                      <AlertCircle className="w-3.5 h-3.5 text-amber-400 shrink-0" />
                    )}
                    <span>
                      {partGrade.marks}/{partGrade.maxMarks}
                    </span>
                  </div>
                  <MathText text={language === "bn" ? partGrade.feedbackBn : partGrade.feedbackEn} />
                </div>
              )}
            </div>
          );
        })}
      </div>

      <div className="flex flex-wrap items-center justify-between gap-3 pt-2 border-t border-border/60">
        {totalScore !== null ? (
          <div className="text-sm font-bold text-primary">
            {language === "bn"
              ? `মোট প্রাপ্ত নম্বর: ${totalScore} / ১০${totalScore >= 4 ? " · চেম্বার সম্পন্ন হচ্ছে!" : " · কমপক্ষে ৪ নম্বর পেলে পরবর্তী ধাপ খুলবে।"}`
              : `Total Score: ${totalScore} / 10`}
          </div>
        ) : (
          <div className="text-xs text-muted-foreground">
            {language === "bn"
              ? "রুব্রিক অনুযায়ী ক, খ, গ, ঘ প্রতিটি অংশ আলাদা করে মূল্যায়ন করা হবে।"
              : "Each part a-d is graded independently against the textbook rubric."}
          </div>
        )}

        <Button type="button" onClick={handleGradeAll} disabled={isGrading} className="gap-2">
          <Send className="w-4 h-4" />
          <span>
            {isGrading
              ? language === "bn"
                ? "মূল্যায়ন হচ্ছে..."
                : "Grading..."
              : language === "bn"
              ? "সৃজনশীল উত্তর জমা দাও"
              : "Submit Creative Answer"}
          </span>
        </Button>
      </div>
    </div>
  );
};
