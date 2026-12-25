"use client";

import React, { useState, useEffect } from "react";
import { RAG_CURRICULUM_BANK } from "@/lib/rag-knowledge-base";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Volume2, Square, Mic, MicOff, Globe } from "lucide-react";

type PersonaId = "coach" | "explorer" | "strategist";
type VoiceLangMode = "banglish" | "english" | "bangla";

const PERSONAS: { id: PersonaId; name: string; pitch: number; rate: number; styleNote: string }[] = [
  {
    id: "coach",
    name: "Patient ESL Mentor",
    pitch: 1.0,
    rate: 0.92,
    styleNote: "Slower pace aligned with Common Voice Bengali/South Asian ESL prosody notes.",
  },
  {
    id: "explorer",
    name: "Intuition Coach",
    pitch: 1.08,
    rate: 1.02,
    styleNote: "Clear conceptual examples and code-switched emphasis.",
  },
  {
    id: "strategist",
    name: "Exam Strategist",
    pitch: 0.95,
    rate: 0.96,
    styleNote: "Formula-focused pacing highlighting unit and sign pitfalls.",
  },
];

export const BilingualVoiceTutor: React.FC = () => {
  const [topicId, setTopicId] = useState<string>(RAG_CURRICULUM_BANK[0].id);
  const [personaId, setPersonaId] = useState<PersonaId>("coach");
  const [langMode, setLangMode] = useState<VoiceLangMode>("banglish");
  const [isSpeaking, setIsSpeaking] = useState(false);
  const [ttsSupported, setTtsSupported] = useState(true);
  const [sttSupported, setSttSupported] = useState(false);
  const [isListening, setIsListening] = useState(false);
  const [spokenInput, setSpokenInput] = useState("");

  const topic = RAG_CURRICULUM_BANK.find((c) => c.id === topicId) || RAG_CURRICULUM_BANK[0];
  const persona = PERSONAS.find((p) => p.id === personaId) || PERSONAS[0];

  const scriptText =
    langMode === "banglish"
      ? topic.eslVoiceScript.banglish
      : langMode === "bangla"
      ? topic.eslVoiceScript.bangla
      : topic.eslVoiceScript.english;

  useEffect(() => {
    if (typeof window === "undefined") return;
    if (!("speechSynthesis" in window)) setTtsSupported(false);
    const w = window as unknown as { SpeechRecognition?: unknown; webkitSpeechRecognition?: unknown };
    setSttSupported(Boolean(w.SpeechRecognition || w.webkitSpeechRecognition));
    return () => {
      if ("speechSynthesis" in window) window.speechSynthesis.cancel();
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

  const handleVoiceInput = () => {
    if (!sttSupported) return;
    const w = window as unknown as {
      SpeechRecognition?: new () => {
        lang: string;
        onresult: (e: { results: { [i: number]: { [j: number]: { transcript: string } } } }) => void;
        onerror: () => void;
        onend: () => void;
        start: () => void;
      };
      webkitSpeechRecognition?: new () => {
        lang: string;
        onresult: (e: { results: { [i: number]: { [j: number]: { transcript: string } } } }) => void;
        onerror: () => void;
        onend: () => void;
        start: () => void;
      };
    };
    const Rec = w.SpeechRecognition || w.webkitSpeechRecognition;
    if (!Rec) return;

    const rec = new Rec();
    rec.lang = langMode === "english" ? "en-US" : "bn-BD";
    setIsListening(true);
    rec.onresult = (event) => {
      const text = event.results?.[0]?.[0]?.transcript || "";
      setSpokenInput(text);
    };
    rec.onerror = () => setIsListening(false);
    rec.onend = () => setIsListening(false);
    rec.start();
  };

  return (
    <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
      <Card className="lg:col-span-5">
        <CardHeader>
          <div className="flex items-center justify-between gap-2">
            <CardTitle className="text-base flex items-center gap-2">
              <Mic className="w-4 h-4 text-primary" />
              <span>Bangla / English Voice Agent</span>
            </CardTitle>
            <Badge variant="outline">Web Speech API</Badge>
          </div>
          <CardDescription className="text-xs">
            Browser voice input/output with clean text fallback whenever browser speech APIs are unavailable.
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
              className="w-full h-9 rounded-lg border border-input bg-background px-3 text-xs"
            >
              {RAG_CURRICULUM_BANK.map((c) => (
                <option key={c.id} value={c.id}>
                  {c.subject}: {c.topic}
                </option>
              ))}
            </select>
          </div>

          <div className="space-y-1.5">
            <label className="text-xs font-medium text-foreground block">Language Mode</label>
            <div className="grid grid-cols-3 gap-2">
              {(["banglish", "bangla", "english"] as VoiceLangMode[]).map((m) => (
                <Button
                  key={m}
                  size="sm"
                  variant={langMode === m ? "default" : "outline"}
                  onClick={() => {
                    handleStop();
                    setLangMode(m);
                  }}
                >
                  {m === "banglish" ? "Banglish" : m === "bangla" ? "বাংলা" : "English"}
                </Button>
              ))}
            </div>
          </div>

          <div className="space-y-1.5">
            <label className="text-xs font-medium text-foreground block">Voice Cadence</label>
            <div className="space-y-2">
              {PERSONAS.map((p) => (
                <button
                  key={p.id}
                  type="button"
                  onClick={() => {
                    handleStop();
                    setPersonaId(p.id);
                  }}
                  className={`w-full text-left p-2.5 rounded-lg border text-xs ${
                    personaId === p.id
                      ? "border-primary bg-primary/10"
                      : "border-border bg-card hover:bg-muted/50"
                  }`}
                >
                  <div className="font-semibold text-foreground">{p.name}</div>
                  <div className="text-[11px] text-muted-foreground">{p.styleNote}</div>
                </button>
              ))}
            </div>
          </div>
        </CardContent>
      </Card>

      <Card className="lg:col-span-7 flex flex-col justify-between">
        <CardHeader>
          <CardTitle className="text-base flex items-center gap-2">
            <Globe className="w-4 h-4 text-primary" />
            <span>Code-Switched Explanation &amp; Voice Practice</span>
          </CardTitle>
          <CardDescription className="text-xs">
            {topic.eslVoiceScript.commonVoiceAccentNote}
          </CardDescription>
        </CardHeader>
        <CardContent className="space-y-4">
          <div className="p-4 rounded-xl border border-border bg-muted/30 text-sm leading-relaxed text-foreground">
            {scriptText}
          </div>

          <div className="flex flex-wrap gap-2">
            {isSpeaking ? (
              <Button size="sm" variant="destructive" onClick={handleStop} className="gap-1.5">
                <Square className="h-3.5 w-3.5" />
                <span>Stop Speech</span>
              </Button>
            ) : (
              <Button size="sm" disabled={!ttsSupported} onClick={handleSpeak} className="gap-1.5">
                <Volume2 className="h-3.5 w-3.5" />
                <span>{ttsSupported ? "Listen Explanation" : "Speech Output Unavailable (Text Shown)"}</span>
              </Button>
            )}

            <Button
              size="sm"
              variant="outline"
              disabled={!sttSupported || isListening}
              onClick={handleVoiceInput}
              className="gap-1.5"
            >
              {sttSupported ? <Mic className="h-3.5 w-3.5" /> : <MicOff className="h-3.5 w-3.5" />}
              <span>
                {!sttSupported
                  ? "Mic Input Unavailable (Use Text Box)"
                  : isListening
                  ? "Listening..."
                  : "Speak Question"}
              </span>
            </Button>
          </div>

          <div className="space-y-1.5 pt-2 border-t border-border">
            <label className="text-xs font-medium text-foreground block">
              Voice Transcript / Text Fallback Practice:
            </label>
            <textarea
              rows={2}
              value={spokenInput}
              onChange={(e) => setSpokenInput(e.target.value)}
              placeholder="Voice transcript appears here, or type your explanation..."
              className="w-full rounded-lg border border-input bg-background px-3 py-2 text-xs"
            />
          </div>
        </CardContent>
      </Card>
    </div>
  );
};
