"use client";

import React, { useState } from "react";
import { useLanguage } from "@/lib/language-context";
import { MathText } from "@/components/shared/MathText";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import {
  CheckCircle2,
  AlertCircle,
  BookOpen,
  GripVertical,
  Gauge,
  KeyRound,
  RefreshCw,
} from "lucide-react";

/* -------------------------------------------------------------------------- */
/* Station 1: Whiteboard — Match Physical Quantities to SI Units (Drag/Tap)   */
/* -------------------------------------------------------------------------- */

interface SiPairItem {
  id: string;
  quantityBn: string;
  quantityEn: string;
  unitLatex: string;
  unitLabel: string;
}

const SI_MATCH_SET_A: SiPairItem[] = [
  { id: "len", quantityBn: "দৈর্ঘ্য (Length)", quantityEn: "Length", unitLatex: "$\\text{m}$ (মিটার)", unitLabel: "m" },
  { id: "mass", quantityBn: "ভর (Mass)", quantityEn: "Mass", unitLatex: "$\\text{kg}$ (কিলোগ্রাম)", unitLabel: "kg" },
  { id: "time", quantityBn: "সময় (Time)", quantityEn: "Time", unitLatex: "$\\text{s}$ (সেকেন্ড)", unitLabel: "s" },
  { id: "curr", quantityBn: "তড়িৎ প্রবাহ (Current)", quantityEn: "Electric Current", unitLatex: "$\\text{A}$ (অ্যাম্পিয়ার)", unitLabel: "A" },
];

const SI_MATCH_SET_B: SiPairItem[] = [
  { id: "temp", quantityBn: "তাপমাত্রা (Temperature)", quantityEn: "Temperature", unitLatex: "$\\text{K}$ (কেলভিন)", unitLabel: "K" },
  { id: "force", quantityBn: "বল ($F=ma$)", quantityEn: "Force ($F=ma$)", unitLatex: "$\\text{N}$ (নিউটন)", unitLabel: "N" },
  { id: "work", quantityBn: "কাজ ও শক্তি (Work)", quantityEn: "Work & Energy", unitLatex: "$\\text{J}$ (জুল)", unitLabel: "J" },
  { id: "power", quantityBn: "ক্ষমতা (Power)", quantityEn: "Power", unitLatex: "$\\text{W}$ (ওয়াট)", unitLabel: "W" },
];

export const WhiteboardSiMatchTask: React.FC<{
  onComplete: () => void;
  onWrongAnswer?: (hintBn?: string, hintEn?: string) => void;
}> = ({ onComplete, onWrongAnswer }) => {
  const { language } = useLanguage();
  const [variantIdx, setVariantIdx] = useState(0);
  const items = variantIdx % 2 === 0 ? SI_MATCH_SET_A : SI_MATCH_SET_B;

  // Scramble right-hand unit bank deterministically
  const unitBank = [items[2], items[0], items[3], items[1]];

  const [assignments, setAssignments] = useState<Record<string, string>>({});
  const [selectedUnitId, setSelectedUnitId] = useState<string | null>(null);
  const [draggedUnitId, setDraggedUnitId] = useState<string | null>(null);
  const [feedback, setFeedback] = useState<{ ok: boolean; msgBn: string; msgEn: string } | null>(null);

  const assignUnitToSlot = (slotQuantityId: string, unitSourceId: string) => {
    setAssignments((prev) => ({ ...prev, [slotQuantityId]: unitSourceId }));
    setSelectedUnitId(null);
    setDraggedUnitId(null);
    setFeedback(null);
  };

  const handleCheck = () => {
    const allFilled = items.every((it) => Boolean(assignments[it.id]));
    if (!allFilled) {
      setFeedback({
        ok: false,
        msgBn: "প্রথমে ডানদিকের ৪টি SI একক ড্র্যাগ করে অথবা ক্লিক করে বামের প্রতিটি রাশির পাশে বসাও।",
        msgEn: "Assign all 4 SI units from the bank to the quantities first.",
      });
      return;
    }

    const wrongCount = items.filter((it) => assignments[it.id] !== it.id).length;
    if (wrongCount === 0) {
      const okBn = "সঠিক মিল! ৭টি মৌলিক রাশির একক যাচাই সম্পূর্ণ — দরজার প্রথম কোড [৭] আনলক!";
      const okEn = "All matched! Fundamental SI units verified — Door Code Digit [7] unlocked!";
      setFeedback({ ok: true, msgBn: okBn, msgEn: okEn });
      setTimeout(onComplete, 900);
    } else {
      const hintBn =
        variantIdx % 2 === 0
          ? "টিপস: দৈর্ঘ্য -> মিটার (m), ভর -> কিলোগ্রাম (kg), সময় -> সেকেন্ড (s), প্রবাহ -> অ্যাম্পিয়ার (A)। নতুন সেট চেষ্টা করো!"
          : "টিপস: তাপমাত্রা -> কেলভিন (K), বল -> নিউটন (N), কাজ -> জুল (J), ক্ষমতা -> ওয়াট (W)।";
      const hintEn =
        "Check standard SI pairings and try the fresh unit set below!";
      setFeedback({ ok: false, msgBn: `${wrongCount}টি জোড়া ভুল হয়েছে। ${hintBn}`, msgEn: `${wrongCount} mismatched. ${hintEn}` });
      onWrongAnswer?.(hintBn, hintEn);
    }
  };

  const handleVariantRetry = () => {
    setVariantIdx((v) => v + 1);
    setAssignments({});
    setSelectedUnitId(null);
    setFeedback(null);
  };

  return (
    <div className="space-y-4">
      <div className="border-b border-border/60 pb-3 flex flex-wrap items-start justify-between gap-2">
        <div>
          <Badge variant="outline" className="text-[11px] mb-1 gap-1">
            <BookOpen className="w-3 h-3 text-primary" />
            <span>{language === "bn" ? "NCTB পদার্থবিজ্ঞান ২০২৬ · পৃষ্ঠা ৬-১০" : "NCTB Physics 2026 · pp. 6-10"}</span>
          </Badge>
          <h3 className="text-lg font-bold text-foreground">
            {language === "bn"
              ? "হোয়াইটবোর্ড: ভৌত রাশি ও SI একক মেলাও"
              : "Whiteboard: Match Physical Quantities to SI Units"}
          </h3>
          <p className="text-xs text-muted-foreground mt-0.5">
            {language === "bn"
              ? "একক কার্ড টেনে এনে বসান অথবা একক কার্ডে ক্লিক করে রাশির পাশে ট্যাপ করুন।"
              : "Drag any unit tile onto a quantity slot, or click a unit then click a quantity slot."}
          </p>
        </div>
        <Button type="button" size="sm" variant="ghost" onClick={handleVariantRetry} className="gap-1.5 text-xs">
          <RefreshCw className="w-3.5 h-3.5" />
          <span>{language === "bn" ? "নতুন সেট" : "Swap Set"}</span>
        </Button>
      </div>

      {/* Draggable / Clickable SI Unit Bank */}
      <div className="p-3 rounded-xl bg-muted/30 border border-border">
        <div className="text-[11px] font-semibold uppercase tracking-wider text-muted-foreground mb-2">
          {language === "bn" ? "১. SI একক কার্ড (টানুন বা ক্লিক করুন):" : "1. SI Unit Tiles (Drag or Click):"}
        </div>
        <div className="grid grid-cols-2 sm:grid-cols-4 gap-2">
          {unitBank.map((u) => {
            const isPicked = selectedUnitId === u.id;
            const alreadyUsed = Object.values(assignments).includes(u.id);
            return (
              <button
                key={u.id}
                type="button"
                draggable
                onDragStart={() => setDraggedUnitId(u.id)}
                onClick={() => setSelectedUnitId(isPicked ? null : u.id)}
                data-testid={`si-unit-${u.id}`}
                className={`p-2.5 rounded-xl border text-xs font-semibold transition-all flex items-center justify-center gap-1.5 cursor-grab active:cursor-grabbing ${
                  isPicked
                    ? "border-primary bg-primary/20 text-foreground ring-2 ring-primary/40"
                    : alreadyUsed
                    ? "border-emerald-500/40 bg-emerald-500/10 text-emerald-300"
                    : "border-border bg-card text-foreground hover:border-primary/60"
                }`}
              >
                <GripVertical className="w-3.5 h-3.5 text-muted-foreground shrink-0" />
                <MathText text={u.unitLatex} />
              </button>
            );
          })}
        </div>
      </div>

      {/* Drop / Tap Targets */}
      <div className="space-y-2">
        <div className="text-[11px] font-semibold uppercase tracking-wider text-muted-foreground">
          {language === "bn" ? "২. ভৌত রাশির পাশে সঠিক একক বসান:" : "2. Drop or Click Target Slots:"}
        </div>
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
          {items.map((q) => {
            const mappedUnitId = assignments[q.id];
            const mappedUnit = items.find((x) => x.id === mappedUnitId);
            return (
              <div
                key={q.id}
                onDragOver={(e) => e.preventDefault()}
                onDrop={() => {
                  if (draggedUnitId) assignUnitToSlot(q.id, draggedUnitId);
                }}
                onClick={() => {
                  if (selectedUnitId) {
                    assignUnitToSlot(q.id, selectedUnitId);
                  } else if (mappedUnitId) {
                    // Quick clear
                    setAssignments((prev) => {
                      const copy = { ...prev };
                      delete copy[q.id];
                      return copy;
                    });
                  }
                }}
                data-testid={`si-slot-${q.id}`}
                role="button"
                tabIndex={0}
                onKeyDown={(e) => {
                  if (e.key === "Enter" && selectedUnitId) {
                    assignUnitToSlot(q.id, selectedUnitId);
                  }
                }}
                className={`p-3 rounded-xl border-2 border-dashed transition-all flex items-center justify-between gap-2 cursor-pointer ${
                  mappedUnit
                    ? "border-primary/60 bg-primary/10"
                    : selectedUnitId
                    ? "border-amber-400/70 bg-amber-500/10"
                    : "border-border bg-card/60 hover:border-primary/40"
                }`}
              >
                <span className="text-xs sm:text-sm font-medium text-foreground">
                  <MathText text={language === "bn" ? q.quantityBn : q.quantityEn} />
                </span>
                <span className="px-2.5 py-1 rounded-lg bg-background border border-border text-xs font-mono font-bold text-primary shrink-0">
                  {mappedUnit ? <MathText text={mappedUnit.unitLatex} /> : "?"}
                </span>
              </div>
            );
          })}
        </div>
      </div>

      {feedback && (
        <div
          className={`rounded-xl border p-3 text-xs flex items-center gap-2 ${
            feedback.ok
              ? "bg-emerald-500/15 border-emerald-500/40 text-emerald-300"
              : "bg-amber-500/15 border-amber-500/40 text-amber-200"
          }`}
        >
          {feedback.ok ? (
            <CheckCircle2 className="w-4 h-4 text-emerald-400 shrink-0" />
          ) : (
            <AlertCircle className="w-4 h-4 text-amber-400 shrink-0" />
          )}
          <span>{language === "bn" ? feedback.msgBn : feedback.msgEn}</span>
        </div>
      )}

      <div className="flex flex-wrap justify-between gap-2 pt-2 border-t border-border/60">
        {feedback && !feedback.ok ? (
          <Button type="button" variant="outline" size="sm" onClick={handleVariantRetry} className="gap-1.5">
            <RefreshCw className="w-3.5 h-3.5" />
            <span>{language === "bn" ? "নতুন প্রশ্ন নিয়ে চেষ্টা করো" : "Try New Variant"}</span>
          </Button>
        ) : (
          <div />
        )}
        <Button type="button" onClick={handleCheck} data-testid="whiteboard-verify-btn">
          {language === "bn" ? "হোয়াইটবোর্ড যাচাই করো" : "Verify Whiteboard"}
        </Button>
      </div>
    </div>
  );
};

/* -------------------------------------------------------------------------- */
/* Station 3: Screw Gauge with Zero Error Simulation                          */
/* -------------------------------------------------------------------------- */

export const ScrewGaugeZeroErrorTask: React.FC<{
  onComplete: () => void;
  onWrongAnswer?: (hintBn?: string, hintEn?: string) => void;
}> = ({ onComplete, onWrongAnswer }) => {
  const { language } = useLanguage();
  const [variantIdx, setVariantIdx] = useState(0);

  // Scenarios with positive & negative zero error
  const scenarios = [
    {
      linearMm: 4,
      circularDiv: 32,
      lcMm: 0.01,
      zeroErrorMm: 0.04, // +0.04 mm (subtract 0.04 -> 4.28 mm)
      answerMm: 4.28,
      choices: ["$4.28\\text{ mm}$", "$4.32\\text{ mm}$", "$4.36\\text{ mm}$", "$4.04\\text{ mm}$"],
      correctIdx: 0,
    },
    {
      linearMm: 3,
      circularDiv: 24,
      lcMm: 0.01,
      zeroErrorMm: -0.02, // -0.02 mm (subtract -0.02 => +0.02 -> 3.26 mm)
      answerMm: 3.26,
      choices: ["$3.26\\text{ mm}$", "$3.22\\text{ mm}$", "$3.24\\text{ mm}$", "$3.42\\text{ mm}$"],
      correctIdx: 0,
    },
  ];
  const sc = scenarios[variantIdx % scenarios.length];
  const [selectedChoice, setSelectedChoice] = useState<number | null>(null);
  const [feedback, setFeedback] = useState<{ ok: boolean; msgBn: string; msgEn: string } | null>(null);

  const rawMm = (sc.linearMm + sc.circularDiv * sc.lcMm).toFixed(2);
  const zeroErrorSigned = sc.zeroErrorMm > 0 ? `+${sc.zeroErrorMm.toFixed(2)}` : sc.zeroErrorMm.toFixed(2);

  const handleSubmit = () => {
    if (selectedChoice === null) return;
    if (selectedChoice === sc.correctIdx) {
      const okBn = `নিখুঁত হিসাব! প্রকৃত ব্যাস $= ${rawMm} - (${zeroErrorSigned}) = ${sc.answerMm.toFixed(2)}\\text{ mm}$। কোড ডিজিট [২] মিলেছে!`;
      const okEn = `Exact reading! True diameter $= ${rawMm} - (${zeroErrorSigned}) = ${sc.answerMm.toFixed(2)}\\text{ mm}$. Code Digit [2] unlocked!`;
      setFeedback({ ok: true, msgBn: okBn, msgEn: okEn });
      setTimeout(onComplete, 950);
    } else {
      const hintBn = `ভুল উত্তর! সূত্র: প্রকৃত পাঠ $= L + C \\times LC - (\\pm e)$। ধনাত্মক শূন্য ত্রুটি বিয়োগ ও ঋণাত্মক ত্রুটি যোগ হয়।`;
      const hintEn = `Incorrect! Formula: True = LR + CSR * LC - (zero error). Note the sign!`;
      setFeedback({ ok: false, msgBn: hintBn, msgEn: hintEn });
      onWrongAnswer?.(hintBn, hintEn);
    }
  };

  return (
    <div className="space-y-4">
      <div className="border-b border-border/60 pb-3 flex items-start justify-between gap-2">
        <div>
          <Badge variant="outline" className="text-[11px] mb-1 gap-1">
            <Gauge className="w-3 h-3 text-amber-400" />
            <span>{language === "bn" ? "NCTB পদার্থবিজ্ঞান ২০২৬ · পৃষ্ঠা ২৪-২৬" : "NCTB Physics 2026 · pp. 24-26"}</span>
          </Badge>
          <h3 className="text-lg font-bold text-foreground">
            {language === "bn"
              ? "স্ক্রু গজ: শূন্য ত্রুটিসহ তারের ব্যাস নির্ণয়"
              : "Micrometer Screw Gauge: Zero-Error Corrected Reading"}
          </h3>
        </div>
        <Button
          type="button"
          variant="ghost"
          size="sm"
          onClick={() => {
            setVariantIdx((v) => v + 1);
            setSelectedChoice(null);
            setFeedback(null);
          }}
          className="gap-1 text-xs"
        >
          <RefreshCw className="w-3.5 h-3.5" />
          <span>{language === "bn" ? "নতুন প্রশ্ন" : "Variant"}</span>
        </Button>
      </div>

      {/* Live Instrument Readout Diagram */}
      <div className="rounded-xl bg-[#091210] border border-amber-500/35 p-4 space-y-3 text-xs">
        <div className="flex flex-wrap justify-between gap-2 font-mono text-amber-300">
          <span>LR = {sc.linearMm} mm</span>
          <span>CSR = {sc.circularDiv} div</span>
          <span>LC = {sc.lcMm} mm</span>
          <span>Zero Error (e) = {zeroErrorSigned} mm</span>
        </div>
        {/* Clean SVG Sleeve & Thimble Dial */}
        <svg viewBox="0 0 420 90" className="w-full h-20 rounded-lg bg-slate-950/90 border border-slate-800">
          <rect x="20" y="34" width="180" height="22" fill="#334155" rx="3" />
          {[0, 1, 2, 3, 4, 5].map((mm) => (
            <g key={mm}>
              <line x1={35 + mm * 28} y1="34" x2={35 + mm * 28} y2="45" stroke="#e2e8f0" strokeWidth="2" />
              <text x={31 + mm * 28} y="27" fill="#94a3b8" fontSize="10" fontFamily="monospace">
                {mm}
              </text>
            </g>
          ))}
          <rect x={35 + sc.linearMm * 28 + 4} y="22" width="120" height="46" fill="#0f766e" fillOpacity="0.85" stroke="#2dd4bf" strokeWidth="2" rx="4" />
          <text x={48 + sc.linearMm * 28} y="49" fill="#ffffff" fontSize="12" fontFamily="monospace" fontWeight="bold">
            CSR #{sc.circularDiv}
          </text>
        </svg>
        <div className="text-slate-300 leading-relaxed">
          <MathText
            text={
              language === "bn"
                ? `একটি তারের ব্যাস মাপতে গিয়ে রৈখিক স্কেল পাঠ $L = ${sc.linearMm}\\text{ mm}$, বৃত্তাকার স্কেলের দাগ $C = ${sc.circularDiv}$ এবং লঘিষ্ঠ গণন $LC = ${sc.lcMm}\\text{ mm}$ পাওয়া গেল। যন্ত্রটিতে **শূন্য ত্রুটি (e) $= ${zeroErrorSigned}\\text{ mm}$** থাকলে তারের প্রকৃত ব্যাস কত?`
                : `Measured Linear Scale $L = ${sc.linearMm}\\text{ mm}$, Circular Scale $C = ${sc.circularDiv}$, Least Count $LC = ${sc.lcMm}\\text{ mm}$, and Zero Error $e = ${zeroErrorSigned}\\text{ mm}$. Find the true wire diameter.`
            }
          />
        </div>
      </div>

      <div className="grid grid-cols-2 gap-2.5">
        {sc.choices.map((ch, idx) => (
          <button
            key={idx}
            type="button"
            onClick={() => setSelectedChoice(idx)}
            data-testid={`screw-opt-${idx}`}
            className={`p-3 rounded-xl border text-left text-sm font-semibold transition-all ${
              selectedChoice === idx
                ? "border-primary bg-primary/15 text-foreground ring-2 ring-primary/30"
                : "border-border bg-card text-foreground hover:border-primary/50"
            }`}
          >
            <MathText text={ch} />
          </button>
        ))}
      </div>

      {feedback && (
        <div
          className={`rounded-xl border p-3 text-xs flex items-center gap-2 ${
            feedback.ok
              ? "bg-emerald-500/15 border-emerald-500/40 text-emerald-300"
              : "bg-amber-500/15 border-amber-500/40 text-amber-200"
          }`}
        >
          {feedback.ok ? (
            <CheckCircle2 className="w-4 h-4 text-emerald-400 shrink-0" />
          ) : (
            <AlertCircle className="w-4 h-4 text-amber-400 shrink-0" />
          )}
          <MathText text={language === "bn" ? feedback.msgBn : feedback.msgEn} />
        </div>
      )}

      <div className="flex flex-wrap justify-between gap-2 pt-2 border-t border-border/60">
        {feedback && !feedback.ok ? (
          <Button
            type="button"
            variant="outline"
            size="sm"
            onClick={() => {
              setVariantIdx((v) => v + 1);
              setSelectedChoice(null);
              setFeedback(null);
            }}
            className="gap-1.5"
          >
            <RefreshCw className="w-3.5 h-3.5" />
            <span>{language === "bn" ? "নতুন প্রশ্ন চেষ্টা করো" : "Retry New Variant"}</span>
          </Button>
        ) : (
          <div />
        )}
        <Button type="button" onClick={handleSubmit} disabled={selectedChoice === null} data-testid="screw-verify-btn">
          {language === "bn" ? "পাঠ নিশ্চিত করো" : "Confirm Reading"}
        </Button>
      </div>
    </div>
  );
};

/* -------------------------------------------------------------------------- */
/* Station 7: Final Exit Door Challenge (Code + Mixed Post-Check)             */
/* -------------------------------------------------------------------------- */

export const ExitDoorChallengeTask: React.FC<{
  expectedCode: string;
  collectedDigits: (string | null)[];
  onEscapeSuccess: (postCheckScorePct: number) => void;
  onWrongAnswer?: (hintBn?: string, hintEn?: string) => void;
}> = ({ expectedCode, collectedDigits, onEscapeSuccess, onWrongAnswer }) => {
  const { language } = useLanguage();
  const [enteredCode, setEnteredCode] = useState(() => collectedDigits.map((d) => d || "").join(""));
  const [selectedSynthIdx, setSelectedSynthIdx] = useState<number | null>(null);
  const [attempts, setAttempts] = useState(0);
  const [feedback, setFeedback] = useState<{ ok: boolean; msgBn: string; msgEn: string } | null>(null);

  const synthQuestion =
    attempts % 2 === 0
      ? {
          promptBn:
            "চূড়ান্ত যাচাই: $4\\text{ cm}$ দণ্ড মাপতে স্লাইড ক্যালিপার্সের সমপাতন $7$ ($VC = 0.01\\text{ cm}$) এবং স্ক্রু গজের ধনাত্মক ত্রুটি $+0.02\\text{ mm}$ হলে কোন সিদ্ধান্তটি সঠিক?",
          promptEn:
            "Final check: A caliper reads $4\\text{ cm}$ with $V=7$ ($VC=0.01\\text{ cm}$), while a screw gauge has $+0.02\\text{ mm}$ zero error. Which is true?",
          optionsBn: [
            "ক্যালিপার্সের পাঠ $4.07\\text{ cm}$ এবং স্ক্রু গজে $+0.02\\text{ mm}$ বিয়োগ হবে",
            "ক্যালিপার্সের পাঠ $4.7\\text{ cm}$ এবং স্ক্রু গজে $+0.02\\text{ mm}$ যোগ হবে",
            "ভার্নিয়ার সমপাতন কখনো $10$-এর নিচে হয় না",
            "উভয় যন্ত্রে মৌলিক একক সরাসরি লিটার",
          ],
          optionsEn: [
            "Caliper reads $4.07\\text{ cm}$ and $+0.02\\text{ mm}$ is subtracted on screw gauge",
            "Caliper reads $4.7\\text{ cm}$ and $+0.02\\text{ mm}$ is added",
            "Vernier coincidence cannot be below 10",
            "Both instruments measure base quantity liters",
          ],
          correctIdx: 0,
        }
      : {
          promptBn:
            "নতুন চূড়ান্ত যাচাই: স্লাইড ক্যালিপার্সে প্রধান স্কেল $3.4\\text{ cm}$, সমপাতন $6$ ($VC=0.005\\text{ cm}$) এবং সময়ের SI একক কী?",
          promptEn:
            "Retry Final Check: Caliper main reading $3.4\\text{ cm}$, coincidence $6$ ($VC=0.005\\text{ cm}$), and SI unit of time?",
          optionsBn: [
            "$3.43\\text{ cm}$ এবং সেকেন্ড ($\\text{s}$)",
            "$3.46\\text{ cm}$ এবং মিনিট ($\\text{min}$)",
            "$3.40\\text{ cm}$ এবং মিটার ($\\text{m}$)",
            "$3.43\\text{ mm}$ এবং কেলভিন ($\\text{K}$)",
          ],
          optionsEn: [
            "$3.43\\text{ cm}$ and second ($\\text{s}$)",
            "$3.46\\text{ cm}$ and minute ($\\text{min}$)",
            "$3.40\\text{ cm}$ and meter ($\\text{m}$)",
            "$3.43\\text{ mm}$ and Kelvin ($\\text{K}$)",
          ],
          correctIdx: 0,
        };

  const handleUnlockExit = () => {
    const cleanCode = enteredCode.replace(/\s+/g, "");
    if (cleanCode !== expectedCode) {
      const hintBn = `নিরাপত্তা কোড মেলেনি! উপরের কোড বারে থাকা ৬টি অঙ্ক (${expectedCode}) বসাও।`;
      const hintEn = `Security code mismatch! Enter all 6 collected digits (${expectedCode}).`;
      setFeedback({ ok: false, msgBn: hintBn, msgEn: hintEn });
      onWrongAnswer?.(hintBn, hintEn);
      return;
    }

    if (selectedSynthIdx !== synthQuestion.correctIdx) {
      setAttempts((a) => a + 1);
      setSelectedSynthIdx(null);
      const hintBn = "চূড়ান্ত যাচাই উত্তর ভুল হয়েছে! সাথীর পরামর্শ: $L = M + V \\times VC$ সূত্র মিলিয়ে নতুন প্রশ্নটি উত্তর দাও।";
      const hintEn = "Final synthesis incorrect! Check $L = M + V \\times VC$ and solve the fresh check.";
      setFeedback({ ok: false, msgBn: hintBn, msgEn: hintEn });
      onWrongAnswer?.(hintBn, hintEn);
      return;
    }

    const postScorePct = attempts === 0 ? 94 : 82;
    setFeedback({
      ok: true,
      msgBn: "সকল তালা ও চূড়ান্ত যাচাই সফল! বহির্গমন দরজা খুলছে...",
      msgEn: "Security code & final check verified! Exit Blast Doors opening...",
    });
    setTimeout(() => onEscapeSuccess(postScorePct), 750);
  };

  return (
    <div className="space-y-4">
      <div className="border-b border-border/60 pb-3">
        <Badge className="bg-emerald-500/20 text-emerald-300 border-emerald-500/40 mb-1 gap-1">
          <KeyRound className="w-3 h-3" />
          <span>{language === "bn" ? "চূড়ান্ত বহির্গমন গেট · অধ্যায় ১" : "Final Security Exit · Ch. 1"}</span>
        </Badge>
        <h3 className="text-lg font-bold text-foreground">
          {language === "bn"
            ? "৬ সংখ্যার ল্যাব কোড ও চূড়ান্ত মিশ্র যাচাই"
            : "Enter 6-Digit Lab Code & Final Mastery Check"}
        </h3>
      </div>

      {/* Collected Door Digits Input */}
      <div className="rounded-xl border border-primary/30 bg-primary/5 p-3.5 space-y-2">
        <div className="flex items-center justify-between text-xs">
          <span className="font-semibold text-foreground">
            {language === "bn" ? "সংগৃহীত নিরাপত্তা কোড:" : "Collected Security Code:"}
          </span>
          <span className="font-mono text-primary font-bold">
            {collectedDigits.map((d) => d || "_").join(" · ")}
          </span>
        </div>
        <div className="flex gap-2">
          <input
            type="text"
            maxLength={6}
            value={enteredCode}
            onChange={(e) => setEnteredCode(e.target.value)}
            placeholder={expectedCode}
            data-testid="exit-code-input"
            className="flex-1 rounded-lg border border-border bg-background px-3 py-2 font-mono text-base tracking-[0.35em] text-center text-foreground"
          />
          <Button
            type="button"
            variant="outline"
            size="sm"
            onClick={() => setEnteredCode(expectedCode)}
          >
            {language === "bn" ? "অটো-বসাও" : "Auto-fill"}
          </Button>
        </div>
      </div>

      {/* Final Synthesis Question */}
      <div className="p-3.5 rounded-xl border border-border bg-muted/30 space-y-2.5">
        <div className="text-xs sm:text-sm font-medium text-foreground">
          <MathText text={language === "bn" ? synthQuestion.promptBn : synthQuestion.promptEn} />
        </div>
        <div className="space-y-2">
          {(language === "bn" ? synthQuestion.optionsBn : synthQuestion.optionsEn).map((opt, idx) => (
            <button
              key={idx}
              type="button"
              onClick={() => setSelectedSynthIdx(idx)}
              data-testid={`exit-synth-opt-${idx}`}
              className={`w-full p-3 rounded-xl border text-left text-xs sm:text-sm transition-all ${
                selectedSynthIdx === idx
                  ? "border-primary bg-primary/15 text-foreground font-semibold"
                  : "border-border bg-card text-foreground hover:border-primary/50"
              }`}
            >
              <MathText text={opt} />
            </button>
          ))}
        </div>
      </div>

      {feedback && (
        <div
          className={`rounded-xl border p-3 text-xs flex items-center gap-2 ${
            feedback.ok
              ? "bg-emerald-500/15 border-emerald-500/40 text-emerald-300"
              : "bg-amber-500/15 border-amber-500/40 text-amber-200"
          }`}
        >
          {feedback.ok ? (
            <CheckCircle2 className="w-4 h-4 text-emerald-400 shrink-0" />
          ) : (
            <AlertCircle className="w-4 h-4 text-amber-400 shrink-0" />
          )}
          <MathText text={language === "bn" ? feedback.msgBn : feedback.msgEn} />
        </div>
      )}

      <div className="flex justify-end pt-1">
        <Button
          type="button"
          onClick={handleUnlockExit}
          disabled={selectedSynthIdx === null || enteredCode.trim().length < 6}
          data-testid="exit-unlock-btn"
          className="bg-emerald-600 hover:bg-emerald-500 text-white"
        >
          {language === "bn" ? "বহির্গমন দরজা খোলো!" : "Unlock Lab Exit Door!"}
        </Button>
      </div>
    </div>
  );
};
