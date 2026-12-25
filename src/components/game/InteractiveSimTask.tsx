"use client";

import React, { useState } from "react";
import { useLanguage } from "@/lib/language-context";
import { MathText } from "@/components/shared/MathText";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { CheckCircle2, Ruler, RotateCcw, AlertCircle } from "lucide-react";

interface InteractiveSimTaskProps {
  chapterId: string;
  onComplete: () => void;
  onWrongAnswer?: (hintBn?: string, hintEn?: string) => void;
}

/**
 * Interactive Visual Simulation Station for 3D Escape Rooms.
 * Replaces static text with tactile measurement / equation alignment:
 * - Class 9 Physics Ch. 1: Interactive Slide Calipers Vernier Scale Alignment ($L = M + V \times VC$)
 * - Kinematics / General Physics: Acceleration distance slider ($s = \frac{1}{2}at^2$)
 * - Chemistry: Ionic Valence Electron Transfer slider
 */
export const InteractiveSimTask: React.FC<InteractiveSimTaskProps> = ({
  chapterId,
  onComplete,
  onWrongAnswer,
}) => {
  const { language } = useLanguage();
  const mode = chapterId.includes("ch01")
    ? "vernier"
    : chapterId.includes("chem")
    ? "chemistry"
    : "kinematics";

  // Vernier state: Target length 2.35 cm (Main = 2.3 cm, Vernier mark = 5, VC = 0.01 cm)
  const [mainReadingMm, setMainReadingMm] = useState<number>(20);
  const [vernierMark, setVernierMark] = useState<number>(2);

  // Kinematics state: Target s = 45 m when u=0, t=3 s -> need a = 10 m/s^2
  const [accel, setAccel] = useState<number>(4);

  // Chemistry state: Target Na -> Cl electron transfer count = 1
  const [transferredElectrons, setTransferredElectrons] = useState<number>(0);

  const [feedback, setFeedback] = useState<{ ok: boolean; msgBn: string; msgEn: string } | null>(null);

  const handleCheck = () => {
    if (mode === "vernier") {
      const lengthCm = Number((mainReadingMm / 10 + vernierMark * 0.01).toFixed(2));
      if (Math.abs(lengthCm - 2.35) < 0.005) {
        setFeedback({
          ok: true,
          msgBn: `সঠিক পরিমাপ! $L = 2.3 + 5 \\times 0.01 = 2.35\\text{ cm}$ মিলে গেছে।`,
          msgEn: `Exact alignment! $L = 2.3 + 5 \\times 0.01 = 2.35\\text{ cm}$.`,
        });
        setTimeout(onComplete, 1100);
      } else {
        const msgBn = `তোমার বর্তমান স্কেল পাঠ ${lengthCm} cm। লক্ষ্যমাত্রা 2.35 cm (মূল স্কেল 23 mm এবং ভার্নিয়ার সমপাতন 5) সেট করো।`;
        const msgEn = `Current reading is ${lengthCm} cm. Align main scale to 23 mm and vernier mark to 5 for 2.35 cm.`;
        setFeedback({ ok: false, msgBn, msgEn });
        onWrongAnswer?.(msgBn, msgEn);
      }
      return;
    }

    if (mode === "chemistry") {
      if (transferredElectrons === 1) {
        setFeedback({
          ok: true,
          msgBn: `চমৎকার! $\\text{Na} \\to \\text{Na}^+ + e^-$ এবং $\\text{Cl} + e^- \\to \\text{Cl}^-$ স্থিতিশীল অষ্টক পূর্ণ হয়েছে।`,
          msgEn: `Balanced! $\\text{Na}$ donates 1 electron to $\\text{Cl}$ completing both octets.`,
        });
        setTimeout(onComplete, 1100);
      } else {
        setFeedback({
          ok: false,
          msgBn: `সোডিয়ামের শেষ কক্ষপথে ১টি এবং ক্লোরিনে ৭টি ইলেকট্রন আছে। অষ্টক পূর্ণ করতে ১টি ইলেকট্রন স্থানান্তর করো।`,
          msgEn: `Sodium has 1 valence electron and Chlorine has 7. Transfer 1 electron.`,
        });
      }
      return;
    }

    // Kinematics
    const dist = 0.5 * accel * 9; // t = 3s
    if (Math.abs(dist - 45) < 0.5) {
      setFeedback({
        ok: true,
        msgBn: `নিখুঁত! $s = \\frac{1}{2} \\times 10 \\times 3^2 = 45\\text{ m}$ গেট আনলক হয়েছে।`,
        msgEn: `Exact match! $s = \\frac{1}{2} \\times 10 \\times 3^2 = 45\\text{ m}$.`,
      });
      setTimeout(onComplete, 1100);
    } else {
      setFeedback({
        ok: false,
        msgBn: `বর্তমান দূরত্ব ${dist} m। ৩ সেকেন্ডে $45\\text{ m}$ অতিক্রম করতে ত্বরণ কত ($m/s^2$) হতে হবে?`,
        msgEn: `Current distance is ${dist} m. Adjust acceleration to cover 45 m in 3 seconds.`,
      });
    }
  };

  return (
    <div className="space-y-4">
      <div className="flex items-center justify-between border-b border-border/60 pb-3">
        <div>
          <Badge variant="outline" className="text-[11px] mb-1">
            <Ruler className="w-3 h-3 mr-1" />
            <span>{language === "bn" ? "৩ডি ইন্টারঅ্যাক্টিভ ল্যাব মিশন" : "Interactive Lab Mission"}</span>
          </Badge>
          <h3 className="text-lg font-bold text-foreground">
            <MathText
              text={
                mode === "vernier"
                  ? language === "bn"
                    ? "ভার্নিয়ার ক্যালিপার্স স্কেল সেট করো ($2.35\\text{ cm}$)"
                    : "Align Vernier Calipers to $2.35\\text{ cm}$"
                  : mode === "chemistry"
                  ? language === "bn"
                    ? "আয়নিক বন্ধন ইলেকট্রন স্থানান্তর"
                    : "Ionic Bond Electron Transfer"
                  : language === "bn"
                  ? "ত্বরণ সেট করে ৪৫ মিটার দূরের গেট খোলো ($t = 3\\text{ s}$)"
                  : "Set Acceleration to Reach 45 m Gate ($t = 3\\text{ s}$)"
              }
            />
          </h3>
        </div>
        <Button
          type="button"
          variant="ghost"
          size="sm"
          onClick={() => {
            setMainReadingMm(20);
            setVernierMark(2);
            setAccel(4);
            setTransferredElectrons(0);
            setFeedback(null);
          }}
        >
          <RotateCcw className="w-3.5 h-3.5 mr-1" />
          <span className="text-xs">{language === "bn" ? "রিসেট" : "Reset"}</span>
        </Button>
      </div>

      {mode === "vernier" && (
        <div className="space-y-4 rounded-xl border border-border bg-muted/20 p-4">
          <div className="text-xs text-muted-foreground">
            <MathText
              text={
                language === "bn"
                  ? "একটি ধাতব সিলিন্ডারের ব্যাস ঠিক $2.35\\text{ cm}$। নিচের স্লাইডার ব্যবহার করে মূল স্কেল (mm) ও ভার্নিয়ার সমপাতন ($VC = 0.01\\text{ cm}$) ঠিক করে যন্ত্রটি সেট করো।"
                  : "Set the slide calipers to measure an exact $2.35\\text{ cm}$ cylinder using Main Scale (mm) and Vernier Coincidence ($VC = 0.01\\text{ cm}$)."
              }
            />
          </div>

          {/* Interactive SVG Ruler Visual */}
          <div className="rounded-lg bg-[#091210] border border-primary/30 p-3 space-y-2">
            <div className="flex justify-between text-[11px] font-mono text-primary">
              <span>Main Scale: {(mainReadingMm / 10).toFixed(1)} cm</span>
              <span>Vernier Match: #{vernierMark}</span>
              <span>Total: {(mainReadingMm / 10 + vernierMark * 0.01).toFixed(2)} cm</span>
            </div>
            <div className="relative h-10 bg-slate-900 rounded border border-slate-700 overflow-hidden">
              <div className="absolute inset-x-0 top-0 h-4 flex items-end justify-between px-2 border-b border-slate-600 text-[9px] text-slate-400 font-mono">
                {[18, 19, 20, 21, 22, 23, 24, 25, 26].map((mm) => (
                  <span key={mm}>{mm}</span>
                ))}
              </div>
              <div
                className="absolute bottom-0 h-5 w-24 rounded-t bg-primary/40 border border-primary transition-all flex items-center justify-center text-[10px] text-white font-mono"
                style={{ left: `${Math.min(78, Math.max(4, (mainReadingMm - 18) * 11))}%` }}
              >
                V+{vernierMark}
              </div>
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 text-xs">
            <label className="space-y-1">
              <span className="font-semibold">
                {language === "bn" ? `মূল স্কেল: ${mainReadingMm} mm` : `Main Scale: ${mainReadingMm} mm`}
              </span>
              <input
                type="range"
                min={18}
                max={26}
                step={1}
                value={mainReadingMm}
                onChange={(e) => setMainReadingMm(Number(e.target.value))}
                className="w-full accent-primary"
              />
            </label>
            <label className="space-y-1">
              <span className="font-semibold">
                {language === "bn" ? `ভার্নিয়ার সমপাতন: ${vernierMark}` : `Vernier Coincidence: ${vernierMark}`}
              </span>
              <input
                type="range"
                min={0}
                max={9}
                step={1}
                value={vernierMark}
                onChange={(e) => setVernierMark(Number(e.target.value))}
                className="w-full accent-primary"
              />
            </label>
          </div>
        </div>
      )}

      {mode === "chemistry" && (
        <div className="space-y-3 rounded-xl border border-border bg-muted/20 p-4 text-xs">
          <MathText
            text={
              language === "bn"
                ? "$\\text{NaCl}$ গঠনে সোডিয়াম ($\\text{Na}$) থেকে ক্লোরিন ($\\text{Cl}$) পরমাণুতে কয়টি ইলেকট্রন স্থানান্তর করতে হবে?"
                : "How many electrons transfer from $\\text{Na}$ to $\\text{Cl}$ to form $\\text{NaCl}$?"
            }
          />
          <label className="block space-y-1">
            <span className="font-semibold">
              {language === "bn"
                ? `স্থানান্তরিত ইলেকট্রন সংখ্যা: ${transferredElectrons}`
                : `Transferred Electrons: ${transferredElectrons}`}
            </span>
            <input
              type="range"
              min={0}
              max={4}
              step={1}
              value={transferredElectrons}
              onChange={(e) => setTransferredElectrons(Number(e.target.value))}
              className="w-full accent-primary"
            />
          </label>
        </div>
      )}

      {mode === "kinematics" && (
        <div className="space-y-3 rounded-xl border border-border bg-muted/20 p-4 text-xs">
          <MathText
            text={
              language === "bn"
                ? "স্থির অবস্থান ($u = 0$) থেকে $3\\text{ s}$ সময়ে $45\\text{ m}$ পথ অতিক্রম করতে ত্বরণ ($a$) কত হতে হবে?"
                : "From rest ($u = 0$), adjust acceleration $a$ so the capsule travels $45\\text{ m}$ in $t = 3\\text{ s}$."
            }
          />
          <div className="font-mono text-primary">
            s = 0.5 x {accel} x 3² = {(0.5 * accel * 9).toFixed(1)} m
          </div>
          <input
            type="range"
            min={2}
            max={16}
            step={1}
            value={accel}
            onChange={(e) => setAccel(Number(e.target.value))}
            className="w-full accent-primary"
          />
        </div>
      )}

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

      <div className="flex justify-end">
        <Button type="button" onClick={handleCheck}>
          {language === "bn" ? "সিমুলেশন যাচাই করো" : "Verify Lab Setting"}
        </Button>
      </div>
    </div>
  );
};
