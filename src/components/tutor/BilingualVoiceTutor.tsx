"use client";

import React, { useState, useEffect } from "react";
import { RAG_CURRICULUM_BANK } from "@/lib/rag-knowledge-base";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Volume2, Square, Mic, Globe } from "lucide-react";

type PersonaId = "coach" | "explorer" | "strategist";
type VoiceLangMode = "banglish" | "english" | "bangla";

const PERSONAS: { id: PersonaId; name: string; pitch: number; rate: number; styleNote: string }[] = [
  {
    id: "coach",
    name: "Patient ESL Mentor",
    pitch: 1.0,
    rate: 0.92,
    styleNote: "Slower pace calibrated with Common Voice South Asian ESL readability norms.",
  },
  {
    id: "explorer",
    name: "Energetic Lab Partner",
    pitch: 1.12,
    rate: 1.05,
    styleNote: "Upbeat intuition-first analogies for active engagement.",
  },
  {
    id: "strategist",
    name: "Board Exam Strategist",
    pitch: 0.94,
    rate: 0.96,
    styleNote: "Focused, formula-precise cadence highlighting common exam pitfalls.",
  },
];

export const BilingualVoiceTutor: React.FC = () => {
  const [topicId, setTopicId] = useState<string>(RAG_CURRICULUM_BANK[0].id);
  const [personaId, setPersonaId] = useState<PersonaId>("coach");
  const [langMode, setLangMode] = useState<VoiceLangMode>("banglish");
  const [isSpeaking, setIsSpeaking] = useState(false);
  const [speechSupported, setSpeechSupported] = useState(true);

  const topic = RAG_CURRICULUM_BANK.find((c) => c.id === topicId) || RAG_CURRICULUM_BANK[0];
  const persona = PERSONAS.find((p) => p.id === personaId) || PERSONAS[0];

  const scriptText =
    langMode === "banglish"
      ? topic.eslVoiceScript.banglish
      : langMode === "bangla"
      ? topic.eslVoiceScript.bangla
      : topic.eslVoiceScript.english;

  useEffect(() => {
    if (typeof window === "undefined" || !("speechSynthesis" in window)) {
      setSpeechSupported(false);
      return;
    }
    return () => {
      window.speechSynthesis.cancel();
    };
  }, []);

  const handleSpeak = () => {
    if (typeof window === "undefined" || !("speechSynthesis" in window)) return;
    window.speechSynthesis.cancel();

    const utter = new SpeechSynthesisUtterance(scriptText);
    utter.rate = persona.rate;
    utter.pitch = persona.pitch;
    utter.lang = langMode === "english" ? "en-US" : "bn-BD";

    const voices = window.speechSynthesis.getVoices();
    const matched = voices.find((v) =>
      langMode === "english" ? v.lang.startsWith("en") : v.lang.startsWith("bn")
    );
    if (matched) utter.voice = matched;

    utter.onstart = () => setIsSpeaking(true);
    utter.onend = () => setIsSpeaking(false);
    utter.onerror = () => setIsSpeaking(false);

    window.speechSynthesis.speak(utter);
  };

  const handleStop = () => {
    if (typeof window !== "undefined" && "speechSynthesis" in window) {
      window.speechSynthesis.cancel();
    }
    setIsSpeaking(false);
  };

  return (
    <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
      <Card className="lg:col-span-5">
        <CardHeader>
          <div className="flex items-center justify-between">
            <CardTitle className="text-base flex items-center gap-2">
              <Mic className="w-4 h-4 text-emerald-500" />
              <span>Code-Switching ESL Voice Agent</span>
            </CardTitle>
            <Badge variant="outline">Common Voice Spec</Badge>
          </div>
          <CardDescription className="text-xs">
            Switch personas and code-switch seamlessly between Bangla and English scientific explanations.
          </CardDescription>
        </CardHeader>

        <CardContent className="space-y-4">
          <div className="space-y-1.5">
            <label className="text-xs font-medium text-foreground block">Select Concept</label>
            <select
              value={topicId}
              onChange={(e) => {
                handleStop();
                setTopicId(e.target.value);
              }}
              className="w-full h-9 px-3 rounded-lg border border-input bg-background text-xs"
            >
              {RAG_CURRICULUM_BANK.map((c) => (
                <option key={c.id} value={c.id}>
                  {c.subject}: {c.topic}
                </option>
              ))}
            </select>
          </div>

          <div className="space-y-2">
            <span className="text-xs font-medium text-foreground block">Tutor Persona</span>
            <div className="space-y-2">
              {PERSONAS.map((p) => (
                <button
                  key={p.id}
                  onClick={() => setPersonaId(p.id)}
                  className={`w-full text-left p-3 rounded-lg border text-xs transition-colors ${
                    personaId === p.id
                      ? "border-primary bg-secondary"
                      : "border-border bg-background hover:bg-secondary/40"
                  }`}
                >
                  <div className="font-semibold text-foreground">{p.name}</div>
                  <div className="text-[11px] text-muted-foreground mt-0.5">{p.styleNote}</div>
                </button>
              ))}
            </div>
          </div>
        </CardContent>
      </Card>

      <Card className="lg:col-span-7 flex flex-col justify-between">
        <CardHeader className="border-b border-border pb-4">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <CardTitle className="text-base flex items-center gap-2">
              <Globe className="w-4 h-4 text-muted-foreground" />
              <span>{topic.topic}</span>
            </CardTitle>
            <div className="flex gap-1.5">
              {(
                [
                  { id: "banglish", label: "Code-Switch (BN+EN)" },
                  { id: "english", label: "English" },
                  { id: "bangla", label: "বাংলা" },
                ] as { id: VoiceLangMode; label: string }[]
              ).map((m) => (
                <Button
                  key={m.id}
                  size="sm"
                  variant={langMode === m.id ? "default" : "outline"}
                  onClick={() => {
                    handleStop();
                    setLangMode(m.id);
                  }}
                >
                  {m.label}
                </Button>
              ))}
            </div>
          </div>
        </CardHeader>

        <CardContent className="p-6 space-y-5 flex-1">
          <div className="p-5 rounded-xl border border-border bg-secondary/40 space-y-2">
            <div className="text-[11px] font-mono uppercase text-muted-foreground">
              Spoken Tutor Transcript ({persona.name})
            </div>
            <p className="text-sm sm:text-base leading-relaxed text-foreground">{scriptText}</p>
          </div>

          <div className="p-3.5 rounded-lg border border-border bg-card text-xs text-muted-foreground">
            <span className="font-semibold text-foreground">Common Voice Prosody Profile: </span>
            {topic.eslVoiceScript.commonVoiceAccentNote}
          </div>

          <div className="flex items-center gap-3">
            {!isSpeaking ? (
              <Button onClick={handleSpeak} disabled={!speechSupported} className="gap-2">
                <Volume2 className="w-4 h-4" />
                <span>
                  {speechSupported ? "Speak Explanation Aloud" : "Speech API Unavailable"}
                </span>
              </Button>
            ) : (
              <Button variant="destructive" onClick={handleStop} className="gap-2">
                <Square className="w-4 h-4" />
                <span>Stop Speaking</span>
              </Button>
            )}
          </div>
        </CardContent>
      </Card>
    </div>
  );
};
