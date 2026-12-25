"use client";

import React, { useEffect, useState } from "react";
import { EXAM_MCQS, EXAM_CREATIVE_QUESTIONS } from "@/lib/task-schemas";
import { speakGuideLine, stopVoiceSpeech, VOICE_STATUS_EVENT, VoiceStatusDetail } from "@/lib/voice-guide";
import { MathText } from "@/components/shared/MathText";
import { Tabs, TabsList, TabsTrigger, TabsContent } from "@/components/ui/tabs";
import { Card, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Volume2, VolumeX, CheckCircle2, AlertCircle, Camera } from "lucide-react";

interface TryItNowSectionProps {
  language: "bn" | "en";
}

export const TryItNowSection: React.FC<TryItNowSectionProps> = ({ language }) => {
  const sampleMcq = EXAM_MCQS[1] || EXAM_MCQS[0];
  const sampleCq = EXAM_CREATIVE_QUESTIONS[0];

  const [mcqChoice, setMcqChoice] = useState<number | null>(null);
  const [cqPartIdx, setCqPartIdx] = useState<number>(0);
  const [cqRevealed, setCqRevealed] = useState<boolean>(false);
  const [khataChecked, setKhataChecked] = useState<boolean>(false);
  const [voiceCaption, setVoiceCaption] = useState<string | null>(null);
  const [isSpeaking, setIsSpeaking] = useState<boolean>(false);
  const [voiceNotice, setVoiceNotice] = useState<string | null>(null);

  useEffect(() => {
    const onStatus = (e: Event) => {
      const detail = (e as CustomEvent<VoiceStatusDetail>).detail;
      if (!detail) return;
      if (detail.status === "speaking") {
        setIsSpeaking(true);
        setVoiceNotice(null);
      } else if (detail.status === "ended") {
        setIsSpeaking(false);
      } else if (detail.status === "unavailable" || detail.status === "autoplay_blocked") {
        setIsSpeaking(false);
        setVoiceNotice(language === "bn" ? detail.messageBn || null : detail.messageEn || null);
      }
    };
    window.addEventListener(VOICE_STATUS_EVENT, onStatus);
    return () => window.removeEventListener(VOICE_STATUS_EVENT, onStatus);
  }, [language]);

  const handleSpeakSathi = (lineBn: string, lineEn: string) => {
    const text = language === "bn" ? lineBn : lineEn;
    setVoiceCaption(text);
    setVoiceNotice(null);
    setIsSpeaking(true);
    speakGuideLine(
      text,
      language,
      { muted: false, rate: 1.0, volume: 0.95 },
      () => setIsSpeaking(true),
      () => setIsSpeaking(false)
    );
  };

  return (
    <section id="try-it-now" className="mx-auto max-w-6xl px-4 py-16 sm:px-6 lg:px-8">
      <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 mb-8">
        <div className="space-y-2 max-w-2xl">
          <Badge variant="outline" className="border-primary/40 bg-primary/10 text-primary">
            {language === "bn" ? "নমুনা প্রশ্ন · সাইন আপ ছাড়াই" : "Live Sample Preview"}
          </Badge>
          <h2 className="type-h1 text-foreground">
            {language === "bn" ? "সাইন আপ ছাড়াই এক্ষুনি চেষ্টা করো" : "Try a Real Task Right Now"}
          </h2>
          <p className="text-sm text-muted-foreground">
            {language === "bn"
              ? "যেকোনো শ্রেণি বা বিষয়ের নমুনা প্রশ্ন, পরিষ্কার গণিত সমাধান ও সাথীর বাংলা ভয়েস গাইড নিচেই পরখ করে দেখো।"
              : "Test a sample question with clean math formatting, creative steps, notebook checks, and Sathi voice guide."}
          </p>
        </div>

        <Button
          type="button"
          variant="outline"
          size="sm"
          onClick={() => {
            if (isSpeaking) {
              stopVoiceSpeech();
              setIsSpeaking(false);
              return;
            }
            handleSpeakSathi(
              "হ্যালো! আমি সাথী। নিচের যেকোনো প্রশ্ন সমাধান করো, ভুল করলে আমি ধাপে ধাপে বুঝিয়ে দেব।",
              "Hello! I am Sathi. Try any question below and I will guide you step by step."
            );
          }}
          className="gap-2 border-primary/40 text-primary hover:bg-primary/10 shrink-0"
        >
          {isSpeaking ? <VolumeX className="h-4 w-4 animate-pulse" /> : <Volume2 className="h-4 w-4" />}
          <span>
            {isSpeaking
              ? language === "bn"
                ? "শোনাচ্ছে · থামাও"
                : "Speaking · Stop"
              : language === "bn"
              ? "সাথীর কথা শোনো"
              : "Listen to Sathi"}
          </span>
        </Button>
      </div>

      {voiceCaption && (
        <div className="mb-5 rounded-xl border border-primary/40 bg-primary/10 px-4 py-2.5 text-xs text-foreground space-y-1">
          <div className="flex items-center gap-2">
            <Volume2 className={`h-4 w-4 text-primary shrink-0 ${isSpeaking ? "animate-pulse" : ""}`} />
            <span>{voiceCaption}</span>
          </div>
          {voiceNotice && <div className="text-[11px] text-amber-300 pl-6">{voiceNotice}</div>}
        </div>
      )}

      <Tabs defaultValue="mcq" className="space-y-4">
        <TabsList className="w-full justify-start">
          <TabsTrigger value="mcq">
            {language === "bn" ? "নৈর্ব্যক্তিক (MCQ)" : "MCQ"}
          </TabsTrigger>
          <TabsTrigger value="cq">
            {language === "bn" ? "সৃজনশীল প্রশ্ন (CQ)" : "Creative Question"}
          </TabsTrigger>
          <TabsTrigger value="khata">
            {language === "bn" ? "খাতার ছবি যাচাই" : "Handwritten Khata"}
          </TabsTrigger>
        </TabsList>

        <TabsContent value="mcq">
          <Card className="border-border/80 bg-card/80 backdrop-blur-md">
            <CardContent className="p-6 space-y-4 text-sm">
              <div className="flex flex-wrap items-center justify-between gap-2 text-xs text-muted-foreground">
                <span>{language === "bn" ? `নমুনা প্রশ্ন · ${sampleMcq.sourceBookBn} · পৃ. ${sampleMcq.pageNumber}` : `Sample · ${sampleMcq.sourceBookEn} · p. ${sampleMcq.pageNumber}`}</span>
                <Badge variant="secondary">{language === "bn" ? "গণিত ফরম্যাট" : "Formatted Math"}</Badge>
              </div>
              {sampleMcq.stemBn && (
                <div className="rounded-lg border border-border bg-muted/30 p-3 text-xs text-muted-foreground">
                  <MathText text={language === "bn" ? sampleMcq.stemBn : sampleMcq.stemEn || ""} />
                </div>
              )}
              <div className="font-semibold text-foreground">
                <MathText text={language === "bn" ? sampleMcq.promptBn : sampleMcq.promptEn} />
              </div>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                {(language === "bn" ? sampleMcq.optionsBn : sampleMcq.optionsEn).map((opt, idx) => (
                  <button
                    key={idx}
                    type="button"
                    onClick={() => setMcqChoice(idx)}
                    className={`rounded-xl border px-4 py-3 text-left text-xs transition-colors ${
                      mcqChoice === null
                        ? "border-border bg-background hover:border-primary/60"
                        : idx === sampleMcq.correctIndex
                        ? "border-emerald-500 bg-emerald-500/15 text-foreground font-semibold"
                        : mcqChoice === idx
                        ? "border-rose-500 bg-rose-500/15 text-foreground"
                        : "border-border bg-background opacity-70"
                    }`}
                  >
                    <MathText text={opt} />
                  </button>
                ))}
              </div>
              {mcqChoice !== null && (
                <div className="rounded-lg border border-primary/30 bg-primary/10 px-4 py-2.5 text-xs text-foreground">
                  <MathText
                    text={
                      mcqChoice === sampleMcq.correctIndex
                        ? `সঠিক! ${sampleMcq.hintLadderBn[sampleMcq.hintLadderBn.length - 1]}`
                        : sampleMcq.hintLadderBn[0]
                    }
                  />
                </div>
              )}
            </CardContent>
          </Card>
        </TabsContent>

        <TabsContent value="cq">
          <Card className="border-border/80 bg-card/80 backdrop-blur-md">
            <CardContent className="p-6 space-y-4 text-xs">
              <div className="flex flex-wrap items-center justify-between gap-2 text-muted-foreground">
                <span className="font-mono">{sampleCq.sourceBookBn} · পৃ. {sampleCq.pageNumber}</span>
                <Badge variant="secondary">ক · খ · গ · ঘ</Badge>
              </div>
              <div className="rounded-lg border border-border bg-muted/30 p-3.5 text-sm leading-relaxed text-foreground">
                <MathText text={language === "bn" ? sampleCq.stemBn : sampleCq.stemEn} />
              </div>
              <div className="flex flex-wrap gap-1.5">
                {sampleCq.parts.map((pt, i) => (
                  <Button
                    key={pt.partKey}
                    type="button"
                    size="sm"
                    variant={cqPartIdx === i ? "default" : "outline"}
                    onClick={() => {
                      setCqPartIdx(i);
                      setCqRevealed(false);
                    }}
                  >
                    {language === "bn" ? pt.labelBn : pt.labelEn}
                  </Button>
                ))}
              </div>
              <div className="space-y-3 rounded-xl border border-border p-4 bg-background/50">
                <div className="text-sm font-semibold text-foreground">
                  <MathText
                    text={
                      language === "bn"
                        ? sampleCq.parts[cqPartIdx].promptBn
                        : sampleCq.parts[cqPartIdx].promptEn
                    }
                  />
                </div>
                <Button size="sm" variant="secondary" onClick={() => setCqRevealed((r) => !r)}>
                  {cqRevealed
                    ? language === "bn"
                      ? "আদর্শ উত্তর লুকাও"
                      : "Hide Model Answer"
                    : language === "bn"
                    ? "রুব্রিক ও উত্তর দেখো"
                    : "Reveal Rubric & Answer"}
                </Button>
                {cqRevealed && (
                  <div className="rounded-lg border border-emerald-500/30 bg-emerald-500/10 p-3 text-foreground leading-relaxed">
                    <MathText
                      text={
                        language === "bn"
                          ? sampleCq.parts[cqPartIdx].modelAnswerBn
                          : sampleCq.parts[cqPartIdx].modelAnswerEn
                      }
                    />
                  </div>
                )}
              </div>
            </CardContent>
          </Card>
        </TabsContent>

        <TabsContent value="khata">
          <Card className="border-border/80 bg-card/80 backdrop-blur-md">
            <CardContent className="p-6 grid grid-cols-1 md:grid-cols-2 gap-5 items-center text-xs">
              <div className="space-y-2">
                <div className="flex items-center gap-2 text-muted-foreground font-semibold">
                  <Camera className="h-4 w-4 text-primary" />
                  <span>{language === "bn" ? "নমুনা খাতার ছবি" : "Sample Handwritten Notebook"}</span>
                </div>
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img
                  src="/media/khata_sample_02.png"
                  alt="Sample physics braking equation notebook solution"
                  className="w-full rounded-xl border border-border object-cover"
                />
              </div>

              <div className="space-y-3">
                <div className="text-sm font-semibold text-foreground">
                  {language === "bn"
                    ? "শিক্ষার্থী লাইন ২-এ চিহ্নের ভুল করেছে কি না যাচাই করো"
                    : "Check whether Line 2 contains a deceleration sign error"}
                </div>
                <Button size="sm" onClick={() => setKhataChecked(true)}>
                  {language === "bn" ? "লাইন যাচাই করো" : "Inspect Notebook Steps"}
                </Button>
                {khataChecked && (
                  <div className="space-y-2">
                    <div className="flex items-center gap-2 rounded-lg border border-emerald-500/30 bg-emerald-500/10 p-2.5 text-emerald-400">
                      <CheckCircle2 className="h-4 w-4 shrink-0" />
                      <MathText text="Line 1: $u = 20\text{ m/s}, a = -4\text{ m/s}^2$ সঠিক।" />
                    </div>
                    <div className="flex items-start gap-2 rounded-lg border border-amber-500/40 bg-amber-500/10 p-2.5 text-amber-300">
                      <AlertCircle className="h-4 w-4 shrink-0 mt-0.5" />
                      <MathText
                        text={
                          language === "bn"
                            ? "লাইন ২-এ চিহ্নের ভুল: $a = -4$ হওয়ায় $0 = 400 + 8s$ নয়, বরং $0 = 400 - 8s \\implies s = 50\\text{ m}$ হবে।"
                            : "Sign error on Line 2: with $a = -4$, use $0 = 400 - 8s$ instead of $+8s$."
                        }
                      />
                    </div>
                  </div>
                )}
              </div>
            </CardContent>
          </Card>
        </TabsContent>
      </Tabs>
    </section>
  );
};
