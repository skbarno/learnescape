"use client";

import React, { useState } from "react";
import { useLanguage } from "@/lib/language-context";
import {
  Camera,
  Upload,
  FileCheck2,
  CheckCircle2,
  RefreshCw,
  Eye,
  ShieldCheck,
  AlertCircle,
  FileText,
  Scan,
} from "lucide-react";
import { evaluateKhataSubmission, KhataEvaluationResult } from "@/lib/escape-room-generator";
import { recordPilotEvent } from "@/lib/pilot-evidence";
import { requestServerVisionGrade } from "@/lib/server-client";
import { MathText } from "@/components/shared/MathText";
import { MathKeyboardInput } from "@/components/shared/MathKeyboardInput";
import { verifyDeterministicMathAnswer, MathCheckResult } from "@/lib/math-checker";

interface Chamber4Props {
  data: {
    titleEn: string;
    titleBn: string;
    problemEn: string;
    problemBn: string;
    sampleSolutionEn: string;
    sampleSolutionBn: string;
    requiredKeywords: string[];
    expectedFinalExpression?: string;
  };
  onComplete: () => void;
}

export const Chamber4KhataVision: React.FC<Chamber4Props> = ({ data, onComplete }) => {
  const { language } = useLanguage();
  const [imagePreview, setImagePreview] = useState<string | null>(null);
  const [finalExpression, setFinalExpression] = useState<string>("");
  const [mathCheck, setMathCheck] = useState<MathCheckResult | null>(null);
  const [isScanning, setIsScanning] = useState(false);
  const [result, setResult] = useState<KhataEvaluationResult | null>(null);
  const [confidenceInfo, setConfidenceInfo] = useState<{
    confidencePct: number;
    needsTeacherReview: boolean;
    qualityNote: string;
  } | null>(null);

  const [engineLabel, setEngineLabel] = useState<string>("Local Rubric Verifier");

  const inspectImagePreprocessing = async (dataUrl: string): Promise<{
    usable: boolean;
    width: number;
    height: number;
    contrastSpread: number;
    note: string;
  }> => {
    if (dataUrl.startsWith("data:image/svg")) {
      return { usable: true, width: 540, height: 220, contrastSpread: 90, note: "Synthetic SVG demo plate" };
    }
    return new Promise((resolve) => {
      const img = new Image();
      img.onload = () => {
        try {
          const canvas = document.createElement("canvas");
          const w = Math.min(160, Math.max(1, img.width));
          const h = Math.min(160, Math.max(1, img.height));
          canvas.width = w;
          canvas.height = h;
          const ctx = canvas.getContext("2d");
          if (!ctx) {
            resolve({ usable: true, width: img.width, height: img.height, contrastSpread: 40, note: "Image loaded" });
            return;
          }
          ctx.drawImage(img, 0, 0, w, h);
          const pixels = ctx.getImageData(0, 0, w, h).data;
          let minL = 255;
          let maxL = 0;
          for (let i = 0; i < pixels.length; i += 16) {
            const lum = 0.299 * pixels[i] + 0.587 * pixels[i + 1] + 0.114 * pixels[i + 2];
            if (lum < minL) minL = lum;
            if (lum > maxL) maxL = lum;
          }
          const contrastSpread = Math.round(maxL - minL);
          const usable = img.width >= 120 && img.height >= 80 && contrastSpread >= 15;
          resolve({
            usable,
            width: img.width,
            height: img.height,
            contrastSpread,
            note: usable
              ? `${img.width}x${img.height}px, contrast spread ${contrastSpread}/255`
              : `Low clarity or blank frame (${img.width}x${img.height}px, contrast ${contrastSpread})`,
          });
        } catch {
          resolve({ usable: true, width: img.width, height: img.height, contrastSpread: 40, note: "Image inspected" });
        }
      };
      img.onerror = () =>
        resolve({ usable: false, width: 0, height: 0, contrastSpread: 0, note: "Unreadable image file" });
      img.src = dataUrl;
    });
  };

  // Local offline SVG notebook draft for testing without external network calls
  const sampleKhataImage =
    "data:image/svg+xml;utf8," +
    encodeURIComponent(
      `<svg xmlns="http://www.w3.org/2000/svg" width="540" height="220" viewBox="0 0 540 220"><rect width="540" height="220" fill="#121716"/><text x="24" y="46" fill="#10b981" font-family="monospace" font-size="14">Sample Handwritten Notebook Sheet</text><text x="24" y="88" fill="#e4e4e7" font-family="monospace" font-size="14">Derivation Steps: ${data.requiredKeywords.slice(0, 3).join(", ")}</text><text x="24" y="130" fill="#10b981" font-family="monospace" font-size="14">Status: Ready for rubric verification</text></svg>`
    );

  const handleFileUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      const reader = new FileReader();
      reader.onload = () => {
        setImagePreview(reader.result as string);
        setResult(null);
      };
      reader.readAsDataURL(file);
    }
  };

  const handleUseSample = () => {
    setImagePreview(sampleKhataImage);
    setResult(null);
  };

  const handleVerifySubmission = async () => {
    if (!imagePreview) return;
    setIsScanning(true);
    setResult(null);
    setConfidenceInfo(null);

    const prep = await inspectImagePreprocessing(imagePreview);
    if (!prep.usable) {
      setConfidenceInfo({
        confidencePct: 18,
        needsTeacherReview: true,
        qualityNote: prep.note,
      });
      setEngineLabel("Image Preprocessing Gate");
      setResult({
        verified: false,
        confidence: 18,
        detectedSteps: [],
        missingElements: [prep.note],
        feedbackEn: `Image rejected before grading: ${prep.note}. Please recapture with clearer handwriting & lighting.`,
        feedbackBn: `ছবিটি স্পষ্ট নয় (${prep.note})। অনুগ্রহ করে ভালো আলোতে পরিষ্কার ছবি তুলে আবার চেষ্টা করো।`,
      });
      setIsScanning(false);
      return;
    }

    const serverRes = await requestServerVisionGrade({
      stepsText: finalExpression.trim()
        ? [...data.requiredKeywords, `Student Final Expression: ${finalExpression.trim()}`]
        : data.requiredKeywords,
      problemTitle: data.titleEn,
      hasImageUpload: true,
      imageBase64: imagePreview.startsWith("data:image/svg") ? undefined : imagePreview,
    });

    const evalResult = evaluateKhataSubmission(true, data, serverRes.notice, serverRes.feedback);
    setEngineLabel(
      serverRes.mode === "server"
        ? "Gemini Vision (Cloudflare Worker)"
        : "Local Step-Rubric Fallback"
    );

    let localMath: MathCheckResult | null = null;
    if (finalExpression.trim() && data.expectedFinalExpression) {
      localMath = verifyDeterministicMathAnswer(finalExpression, data.expectedFinalExpression);
      setMathCheck(localMath);
    } else {
      setMathCheck(null);
    }

    const hasUncertainty =
      (localMath !== null && !localMath.matched) || serverRes.mode !== "server";
    setConfidenceInfo({
      confidencePct: localMath?.matched ? 96 : serverRes.mode === "server" ? 82 : 62,
      needsTeacherReview: hasUncertainty,
      qualityNote: prep.note,
    });

    setResult(evalResult);
    setIsScanning(false);
    recordPilotEvent({
      eventType: "ai_feedback_received",
      handleOrId: "khata_learner",
      topicId: data.titleEn.slice(0, 64),
      metadata: { channel: "khata_vision", mode: serverRes.mode },
    });

    if (evalResult.verified && (!localMath || localMath.matched)) {
      setTimeout(() => {
        onComplete();
      }, 1500);
    }
  };

  return (
    <div className="space-y-6">
      {/* Tactical Khata Lock Header */}
      <div className="border-b border-sage-tint/40 dark:border-forest-pine/30 pb-4">
        <div className="flex items-center gap-2 text-xs font-semibold text-sage-primary uppercase tracking-wider mb-1">
          <Camera className="w-4 h-4" />
          <span>{language === "bn" ? "চেম্বার ৪: খাতা প্রুফ ভল্ট লক" : "Chamber 4: The Khata Proof Vault Lock"}</span>
        </div>
        <h3 className="text-xl font-bold text-forest-slate dark:text-sage-mist">
          {language === "bn" ? data.titleBn : data.titleEn}
        </h3>
        <p className="text-xs text-forest-pine dark:text-sage-tint mt-1">
          {language === "bn"
            ? "চূড়ান্ত ভল্ট আনলক করতে নিচের সমস্যাটি আপনার আসল খাতায় নিজ হাতে সমাধান করুন এবং ছবি আপলোড করুন।"
            : "To unlock the final chamber, solve the offline derivation on your physical notebook (khata), snap a photo, and verify with AI Vision."}
        </p>
      </div>

      {/* The Handwritten Challenge Card */}
      <div className="p-4 rounded-xl bg-sage-mist/50 dark:bg-forest-obsidian/60 border-2 border-dashed border-sage-primary/50 space-y-2">
        <div className="text-xs font-bold uppercase tracking-wider text-sage-primary flex items-center gap-1.5">
          <FileText className="w-3.5 h-3.5" />
          <span>{language === "bn" ? "খাতায় সমাধানের জন্য আবশ্যক প্রশ্ন:" : "Mandatory Offline Physical Derivation:"}</span>
        </div>
        <div className="text-sm font-medium text-forest-slate dark:text-sage-mist leading-relaxed">
          <MathText text={language === "bn" ? data.problemBn : data.problemEn} />
        </div>
      </div>

      {/* Optional Deterministic Final Answer Verification Input */}
      <div className="space-y-1.5">
        <label className="text-xs font-semibold text-forest-pine dark:text-sage-tint block">
          {language === "bn"
            ? "চূড়ান্ত উত্তর বা সমীকরণ (ঐচ্ছিক, দ্রুত গণিত যাচাইয়ের জন্য)"
            : "Final Answer or Equation (Optional, for deterministic check)"}
        </label>
        <MathKeyboardInput
          value={finalExpression}
          onChange={setFinalExpression}
          placeholder={language === "bn" ? "যেমন: 20 অথবা 4.07 cm" : "e.g. 20 or 4.07 cm"}
        />
      </div>

      {/* Upload & Camera Preview Area */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        {/* Left: Input Selection */}
        <div className="flex flex-col gap-3">
          <div className="border-2 border-dashed border-sage-tint dark:border-forest-pine rounded-2xl p-6 text-center bg-white dark:bg-forest-slate hover:border-sage-primary transition-all flex flex-col items-center justify-center min-h-[220px]">
            <Upload className="w-8 h-8 text-sage-primary mb-2" />
            <p className="text-xs font-bold text-forest-slate dark:text-sage-mist">
              {language === "bn" ? "খাতার ছবি নির্বাচন বা ড্রপ করুন" : "Upload Khata Snapshot (JPG/PNG)"}
            </p>
            <p className="text-[11px] text-forest-pine dark:text-sage-tint mt-1 mb-3">
              {language === "bn" ? "স্মার্টফোন ক্যামেরা বা গ্যালারি থেকে" : "From mobile camera or desktop gallery"}
            </p>
            <label className="cursor-pointer px-4 py-2 rounded-lg bg-sage-primary text-forest-offwhite text-xs font-semibold hover:bg-sage-primary/90 transition-colors">
              <span>{language === "bn" ? "ফাইল বেছে নিন" : "Browse Image"}</span>
              <input
                type="file"
                accept="image/*"
                onChange={handleFileUpload}
                className="hidden"
              />
            </label>
          </div>

          {/* Quick Demo Sample Button */}
          <button
            type="button"
            onClick={handleUseSample}
            className="w-full py-2.5 px-4 rounded-xl border border-sage-primary/40 bg-sage-mist/40 dark:bg-forest-obsidian text-forest-slate dark:text-sage-mist text-xs font-semibold hover:bg-sage-mist transition-colors flex items-center justify-center gap-2"
          >
            <Camera className="w-4 h-4 text-sage-primary" />
            <span>{language === "bn" ? "ডেমো স্যাম্পল খাতা ব্যবহার করুন" : "Load Sample Khata Proof (One-Click Demo)"}</span>
          </button>
        </div>

        {/* Right: Inspection & Scanner View */}
        <div className="relative rounded-2xl overflow-hidden border border-sage-tint dark:border-forest-pine bg-forest-obsidian min-h-[220px] flex items-center justify-center">
          {imagePreview ? (
            <div className="relative w-full h-full min-h-[220px]">
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img
                src={imagePreview}
                alt="Khata Submission"
                className="w-full h-full object-cover min-h-[220px] max-h-[280px]"
              />

              {/* Laser Scanning Animation Overlay */}
              {isScanning && (
                <div className="absolute inset-0 bg-sage-primary/20 backdrop-blur-[1px] flex flex-col items-center justify-center">
                  <div className="w-full h-1 bg-emerald-400 shadow-[0_0_15px_#34d399] absolute top-0 animate-scanline" />
                  <div className="bg-forest-obsidian/90 px-4 py-2 rounded-lg border border-emerald-400 text-xs font-mono text-emerald-400 font-bold flex items-center gap-2">
                    <RefreshCw className="w-3.5 h-3.5 animate-spin" />
                    <span>AI Vision Grader: Parsing Bengali & Mathematical Steps...</span>
                  </div>
                </div>
              )}
            </div>
          ) : (
            <div className="text-center p-6 text-sage-tint/60">
              <Scan className="w-10 h-10 mx-auto mb-2 opacity-40" />
              <p className="text-xs">
                {language === "bn" ? "কোনো ছবি আপলোড করা হয়নি" : "Awaiting Physical Khata Snapshot"}
              </p>
            </div>
          )}
        </div>
      </div>

      {/* AI Vision Grader Evaluation Result Card */}
      {result && (
        <div
          className={`p-4 rounded-xl border ${
            result.verified
              ? "bg-emerald-50 dark:bg-emerald-950/20 border-emerald-400 text-emerald-900 dark:text-emerald-200"
              : "bg-red-50 dark:bg-red-950/20 border-red-400 text-red-900 dark:text-red-200"
          }`}
        >
          <div className="flex items-center justify-between mb-2">
            <div className="flex items-center gap-2 font-bold text-sm">
              {result.verified ? (
                <>
                  <ShieldCheck className="w-5 h-5 text-emerald-600" />
                  <span>{language === "bn" ? "খাতা ধাপসমূহ যাচাইকৃত" : "Khata Step Checklist Verified"}</span>
                </>
              ) : (
                <>
                  <AlertCircle className="w-5 h-5 text-red-500" />
                  <span>{language === "bn" ? "যাচাইকরণ ব্যর্থ" : "Verification Incomplete"}</span>
                </>
              )}
            </div>
            <span className="text-[11px] font-mono font-semibold px-2 py-0.5 rounded bg-black/10">
              {engineLabel}
            </span>
          </div>

          <p className="text-xs mb-3 leading-relaxed">
            <MathText text={language === "bn" ? result.feedbackBn : result.feedbackEn} />
          </p>

          {confidenceInfo && (
            <div className="mb-3 flex flex-wrap items-center justify-between gap-2 rounded-lg border border-black/10 dark:border-white/10 bg-black/5 dark:bg-white/5 px-3 py-1.5 text-[11px]">
              <span className="font-mono">
                Confidence: {confidenceInfo.confidencePct}% · {confidenceInfo.qualityNote}
              </span>
              {confidenceInfo.needsTeacherReview && (
                <span className="font-semibold text-amber-600 dark:text-amber-400">
                  {language === "bn" ? "শিক্ষকের যাচাইয়ের জন্য চিহ্নিত" : "Flagged for teacher review"}
                </span>
              )}
            </div>
          )}

          {mathCheck && (
            <div className="mb-3 p-2.5 rounded-lg bg-black/5 dark:bg-white/5 text-xs flex items-center gap-2">
              <CheckCircle2 className={`w-4 h-4 shrink-0 ${mathCheck.matched ? "text-emerald-600" : "text-amber-500"}`} />
              <span>{language === "bn" ? mathCheck.detailBn : mathCheck.detailEn}</span>
            </div>
          )}

          {result.detectedSteps.length > 0 && (
            <div className="space-y-1 pt-2 border-t border-black/10 text-xs">
              <div className="font-semibold text-[11px] uppercase tracking-wider">
                {language === "bn" ? "সনাক্তকৃত ধাপসমূহ:" : "Verified Derivation Sequence:"}
              </div>
              {result.detectedSteps.map((step, idx) => (
                <div key={idx} className="flex items-center gap-1.5 text-[11px]">
                  <CheckCircle2 className="w-3.5 h-3.5 text-emerald-600 shrink-0" />
                  <MathText text={step} />
                </div>
              ))}
            </div>
          )}
        </div>
      )}

      {/* Verify Action Footer */}
      <div className="flex items-center justify-between pt-4 border-t border-sage-tint/40 dark:border-forest-pine/30">
        <div className="text-xs text-forest-pine dark:text-sage-tint">
          {result?.verified && (
            <span className="text-emerald-600 font-bold flex items-center gap-1.5">
              <CheckCircle2 className="w-4 h-4" />
              <span>{language === "bn" ? "ভল্ট সিল মুক্ত! এস্কেপ সম্পন্ন..." : "Vault Door Unsealed! Escape Completed..."}</span>
            </span>
          )}
        </div>

        <button
          onClick={handleVerifySubmission}
          disabled={!imagePreview || isScanning || result?.verified === true}
          className="inline-flex items-center gap-2 px-6 py-2.5 rounded-xl bg-sage-primary text-forest-offwhite font-semibold text-sm hover:bg-sage-primary/90 disabled:opacity-50 transition-all shadow-md"
        >
          {isScanning ? (
            <>
              <RefreshCw className="w-4 h-4 animate-spin" />
              <span>{language === "bn" ? "যাচাই করা হচ্ছে..." : "AI Grading..."}</span>
            </>
          ) : (
            <>
              <ShieldCheck className="w-4 h-4" />
              <span>{language === "bn" ? "খাতা এআই দ্বারা যাচাই করুন" : "Run AI Vision Grader"}</span>
            </>
          )}
        </button>
      </div>
    </div>
  );
};
