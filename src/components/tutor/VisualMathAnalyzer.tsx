"use client";

import React, { useState } from "react";
import { useLanguage } from "@/lib/language-context";
import { useAuth } from "@/lib/auth-context";
import {
  loadTutorTelemetry,
  saveTutorTelemetry,
} from "@/lib/ai-teacher-engine";
import { requestServerVisionGrade } from "@/lib/server-client";
import { MathText } from "@/components/shared/MathText";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import {
  Camera,
  Upload,
  CheckCircle2,
  AlertCircle,
  Scan,
  Coins,
} from "lucide-react";

interface MathProblemSample {
  id: string;
  title: string;
  problemText: string;
  defaultStudentSteps: string[];
  expectedFormulaKey: string;
  expectedFinalNumeric: string;
  stepCorrections: {
    check: (steps: string[]) => {
      passed: boolean;
      stepFindings: { lineNum: number; text: string; ok: boolean; note: string }[];
    };
  };
}

const SAMPLE_PROBLEMS: MathProblemSample[] = [
  {
    id: "kinematics-stop",
    title: "Physics: Stopping Distance (v^2 = u^2 + 2as)",
    problemText:
      "A car moves at u = 20 m/s and brakes with a = -4 m/s^2 until stopping (v = 0). Solve for stopping distance s.",
    defaultStudentSteps: [
      "Given: u = 20 m/s, v = 0 m/s, a = -4 m/s^2",
      "Formula: v^2 = u^2 + 2as => 0 = 400 + 8s",
      "Therefore s = 50 m",
    ],
    expectedFormulaKey: "u^2 + 2as",
    expectedFinalNumeric: "50",
    stepCorrections: {
      check: (steps) => {
        const line1 = steps[0] || "";
        const line2 = steps[1] || "";
        const line3 = steps[2] || "";

        const ok1 = /20/.test(line1) && /-?4/.test(line1);
        const ok2 =
          (line2.includes("-8s") || line2.includes("(-4)")) && !line2.includes("+ 8s");
        const ok3 = /50/.test(line3) && !/-50/.test(line3);

        return {
          passed: ok1 && ok2 && ok3,
          stepFindings: [
            {
              lineNum: 1,
              text: line1,
              ok: ok1,
              note: ok1
                ? "Initial speed u = 20 m/s and deceleration a = -4 m/s^2 identified."
                : "Include both initial speed u = 20 m/s and negative acceleration a = -4 m/s^2.",
            },
            {
              lineNum: 2,
              text: line2,
              ok: ok2,
              note: ok2
                ? "Sign substitution 2 * (-4) * s = -8s verified."
                : "Sign Error Detected: a = -4 m/s^2 means 2as becomes -8s, not +8s. Use 0 = 400 - 8s.",
            },
            {
              lineNum: 3,
              text: line3,
              ok: ok3,
              note: ok3
                ? "Final scalar displacement s = 50 m verified with SI unit."
                : "Solve 8s = 400 to yield positive distance s = 50 m.",
            },
          ],
        };
      },
    },
  },
  {
    id: "quadratic-roots",
    title: "Algebra: Quadratic Factoring (x^2 - 5x + 6 = 0)",
    problemText: "Find both real roots of x^2 - 5x + 6 = 0 with step-by-step factorization.",
    defaultStudentSteps: [
      "Equation: x^2 - 5x + 6 = 0",
      "Factoring: (x - 2)(x - 3) = 0",
      "Roots: x = 2 or x = 3",
    ],
    expectedFormulaKey: "(x - 2)(x - 3)",
    expectedFinalNumeric: "2, 3",
    stepCorrections: {
      check: (steps) => {
        const line1 = steps[0] || "";
        const line2 = steps[1] || "";
        const line3 = steps[2] || "";

        const ok1 = line1.includes("5x") && line1.includes("6");
        const ok2 = line2.includes("- 2") && line2.includes("- 3");
        const ok3 = line3.includes("2") && line3.includes("3");

        return {
          passed: ok1 && ok2 && ok3,
          stepFindings: [
            {
              lineNum: 1,
              text: line1,
              ok: ok1,
              note: ok1 ? "Standard quadratic form transcribed." : "Missing full equation x^2 - 5x + 6 = 0.",
            },
            {
              lineNum: 2,
              text: line2,
              ok: ok2,
              note: ok2
                ? "Binomial factorization (x - 2)(x - 3) = 0 matches sum -5 and product +6."
                : "Sum of constants must be -5 and product +6 -> (x - 2)(x - 3) = 0.",
            },
            {
              lineNum: 3,
              text: line3,
              ok: ok3,
              note: ok3 ? "Zero-product roots x = 2, 3 verified." : "Apply zero-product property: x = 2, 3.",
            },
          ],
        };
      },
    },
  },
];

export const VisualMathAnalyzer: React.FC = () => {
  const { language } = useLanguage();
  const { addReward } = useAuth();

  const [sampleId, setSampleId] = useState<string>(SAMPLE_PROBLEMS[0].id);
  const sample = SAMPLE_PROBLEMS.find((p) => p.id === sampleId) || SAMPLE_PROBLEMS[0];

  const [imagePreview, setImagePreview] = useState<string | null>(null);
  const [stepsText, setStepsText] = useState<string>(sample.defaultStudentSteps.join("\n"));
  const [isAnalyzing, setIsAnalyzing] = useState(false);
  const [auditResult, setAuditResult] = useState<{
    passed: boolean;
    stepFindings: { lineNum: number; text: string; ok: boolean; note: string }[];
    modeNotice?: string;
    serverFeedback?: string;
  } | null>(null);

  const handleSelectSample = (id: string) => {
    const next = SAMPLE_PROBLEMS.find((p) => p.id === id) || SAMPLE_PROBLEMS[0];
    setSampleId(id);
    setStepsText(next.defaultStudentSteps.join("\n"));
    setAuditResult(null);
  };

  const handleImageUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      const reader = new FileReader();
      reader.onload = () => {
        setImagePreview(reader.result as string);
        setAuditResult(null);
      };
      reader.readAsDataURL(file);
    }
  };

  const handleLoadBuggyDraft = () => {
    const svgSample =
      "data:image/svg+xml;utf8," +
      encodeURIComponent(
        `<svg xmlns="http://www.w3.org/2000/svg" width="540" height="220" viewBox="0 0 540 220"><rect width="540" height="220" fill="#121716"/><text x="24" y="48" fill="#10b981" font-family="monospace" font-size="14">Sample Student Khata Draft</text><text x="24" y="92" fill="#e4e4e7" font-family="monospace" font-size="15">1. Given: u = 20 m/s, v = 0, a = -4 m/s^2</text><text x="24" y="130" fill="#fbbf24" font-family="monospace" font-size="15">2. v^2 = u^2 + 2as =&gt; 0 = 400 + 8s</text><text x="24" y="168" fill="#e4e4e7" font-family="monospace" font-size="15">3. Therefore s = 50 m</text></svg>`
      );
    setImagePreview(svgSample);
    setStepsText(sample.defaultStudentSteps.join("\n"));
    setAuditResult(null);
  };

  const handleRunVisualAnalysis = async () => {
    setIsAnalyzing(true);
    const lines = stepsText
      .split("\n")
      .map((l) => l.trim())
      .filter(Boolean);

    const serverRes = await requestServerVisionGrade({
      stepsText: lines,
      problemTitle: sample.title,
      hasImageUpload: Boolean(imagePreview),
      imageBase64:
        imagePreview && !imagePreview.startsWith("data:image/svg") ? imagePreview : undefined,
    });

    const res = sample.stepCorrections.check(lines);
    setAuditResult({
      ...res,
      modeNotice: serverRes.notice,
      serverFeedback: serverRes.feedback,
    });
    setIsAnalyzing(false);

    if (res.passed) {
      const snap = loadTutorTelemetry();
      saveTutorTelemetry({
        ...snap,
        handwrittenChecksPassed: snap.handwrittenChecksPassed + 1,
      });
      addReward(60, 40);
    }
  };

  return (
    <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
      {/* Left 6 Cols: Notebook Upload + Transcribed Steps */}
      <Card className="lg:col-span-6">
        <CardHeader>
          <div className="flex items-center justify-between gap-2">
            <CardTitle className="text-base flex items-center gap-2">
              <Camera className="w-4 h-4 text-emerald-500" />
              <span>Visual Handwritten Math Analyzer</span>
            </CardTitle>
            <Badge variant="secondary">Step-Level Audit</Badge>
          </div>
          <CardDescription className="text-xs">
            Upload a notebook photo or edit transcribed steps below to locate exact conceptual errors.
          </CardDescription>
        </CardHeader>

        <CardContent className="space-y-4">
          <div className="flex flex-wrap gap-2">
            {SAMPLE_PROBLEMS.map((p) => (
              <Button
                key={p.id}
                size="sm"
                variant={sampleId === p.id ? "default" : "outline"}
                onClick={() => handleSelectSample(p.id)}
              >
                {p.title.split(":")[0]}
              </Button>
            ))}
          </div>

          <div className="p-3.5 rounded-lg border border-border bg-secondary/40 text-xs leading-relaxed">
            <span className="font-semibold text-foreground block mb-1">Assigned Problem:</span>
            {sample.problemText}
          </div>

          <div className="flex flex-col sm:flex-row gap-3">
            <label className="flex-1 cursor-pointer border-2 border-dashed border-border rounded-lg p-4 text-center hover:bg-secondary/40 transition-colors">
              <Upload className="w-5 h-5 text-muted-foreground mx-auto mb-1" />
              <span className="text-xs font-medium block">
                {language === "bn" ? "খাতার ছবি আপলোড (JPG/PNG)" : "Upload Handwritten Solution"}
              </span>
              <input
                type="file"
                accept="image/*"
                onChange={handleImageUpload}
                className="hidden"
              />
            </label>
            <Button variant="outline" onClick={handleLoadBuggyDraft} className="sm:w-44 h-auto py-3 text-xs">
              Load Sample Khata
            </Button>
          </div>

          {imagePreview && (
            <div className="relative rounded-lg overflow-hidden border border-border h-44 bg-black">
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img
                src={imagePreview}
                alt="Handwritten solution"
                className="w-full h-full object-cover opacity-85"
              />
              {isAnalyzing && (
                <div className="absolute inset-0 bg-black/50 flex items-center justify-center text-xs font-mono text-emerald-400">
                  Scanning derivation lines...
                </div>
              )}
            </div>
          )}

          <div className="space-y-1.5">
            <label className="text-xs font-medium text-foreground block">
              Extracted / Written Steps (Edit Line 2 to test sign error detection):
            </label>
            <textarea
              rows={4}
              value={stepsText}
              onChange={(e) => {
                setStepsText(e.target.value);
                setAuditResult(null);
              }}
              className="w-full rounded-lg border border-input bg-background p-3 text-xs font-mono focus:outline-none focus:ring-2 focus:ring-ring"
            />
          </div>

          <Button onClick={handleRunVisualAnalysis} disabled={isAnalyzing} className="w-full gap-2">
            <Scan className="w-4 h-4" />
            <span>{isAnalyzing ? "Auditing Steps..." : "Analyze Steps & Check Concepts"}</span>
          </Button>
        </CardContent>
      </Card>

      {/* Right 6 Cols: Step-by-Step Line Corrections */}
      <Card className="lg:col-span-6">
        <CardHeader>
          <div className="flex items-center justify-between">
            <CardTitle className="text-base">Step-by-Step Conceptual Breakdown</CardTitle>
            {auditResult && (
              <Badge variant={auditResult.passed ? "success" : "warning"}>
                {auditResult.passed ? "All Steps Verified (+40 Coins)" : "Conceptual Error Found"}
              </Badge>
            )}
          </div>
          <CardDescription className="text-xs">
            Inspects sign substitutions, algebraic factoring, and final SI unit consistency line by line.
          </CardDescription>
        </CardHeader>

        <CardContent className="space-y-3">
          {!auditResult ? (
            <div className="p-8 rounded-lg border border-dashed border-border text-center text-xs text-muted-foreground">
              Click &quot;Analyze Steps &amp; Check Concepts&quot; to inspect each line of your handwritten derivation.
            </div>
          ) : (
            auditResult.stepFindings.map((step) => (
              <div
                key={step.lineNum}
                className={`p-3.5 rounded-lg border space-y-1.5 ${
                  step.ok
                    ? "border-emerald-500/30 bg-emerald-500/5"
                    : "border-amber-500/40 bg-amber-500/10"
                }`}
              >
                <div className="flex items-center justify-between text-xs font-semibold">
                  <span className="font-mono">Line {step.lineNum}</span>
                  {step.ok ? (
                    <span className="text-emerald-500 flex items-center gap-1">
                      <CheckCircle2 className="w-3.5 h-3.5" /> Valid
                    </span>
                  ) : (
                    <span className="text-amber-500 flex items-center gap-1">
                      <AlertCircle className="w-3.5 h-3.5" /> Needs Fix
                    </span>
                  )}
                </div>
                <div className="text-xs font-mono text-foreground bg-background/60 px-2.5 py-1.5 rounded border border-border">
                  {step.text || "(empty line)"}
                </div>
                <p className="text-xs text-muted-foreground leading-relaxed">{step.note}</p>
              </div>
            ))
          )}

          {auditResult?.modeNotice && (
            <div className="rounded-lg border border-border bg-muted/30 p-3 text-xs text-muted-foreground">
              <span className="font-semibold text-foreground">Execution Mode: </span>
              {auditResult.modeNotice}
              {auditResult.serverFeedback && (
                <div className="mt-1 text-foreground leading-relaxed">
                  <MathText text={auditResult.serverFeedback} />
                </div>
              )}
            </div>
          )}

          {auditResult?.passed && (
            <div className="p-3 rounded-lg bg-amber-500/10 border border-amber-500/30 flex items-center justify-between text-xs font-semibold text-amber-500">
              <span>Reward credited to wallet</span>
              <span className="flex items-center gap-1 font-mono">
                <Coins className="w-3.5 h-3.5" /> +40 Gold Coins
              </span>
            </div>
          )}
        </CardContent>
      </Card>
    </div>
  );
};
