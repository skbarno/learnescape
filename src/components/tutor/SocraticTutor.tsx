"use client";

import React, { useState } from "react";
import { useAuth } from "@/lib/auth-context";
import { useLanguage } from "@/lib/language-context";
import { RAG_CURRICULUM_BANK } from "@/lib/rag-knowledge-base";
import { loadTutorTelemetry, saveTutorTelemetry } from "@/lib/ai-teacher-engine";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { MessageSquare, Send, CheckCircle2, Lightbulb } from "lucide-react";

interface ChatTurn {
  role: "ai" | "student";
  text: string;
}

export const SocraticTutor: React.FC = () => {
  const { addReward } = useAuth();
  const { language } = useLanguage();
  const [topicId, setTopicId] = useState<string>(RAG_CURRICULUM_BANK[0].id);
  const topic = RAG_CURRICULUM_BANK.find((c) => c.id === topicId) || RAG_CURRICULUM_BANK[0];

  const [turns, setTurns] = useState<ChatTurn[]>([
    { role: "ai", text: topic.socraticPrompt.openingQuestion },
  ]);
  const [replyInput, setReplyInput] = useState("");
  const [hintRung, setHintRung] = useState<number>(0); // 3-tier hint ladder: 0..3
  const [dialogueScore, setDialogueScore] = useState<number>(0);
  const [masteryAwarded, setMasteryAwarded] = useState(false);

  const hintLadder = [
    `Hint Rung 1 (Concept Cue): Focus on what physical quantities change vs remain constant here.`,
    `Hint Rung 2 (Key Terms): Connect these ideas in your own words: ${topic.socraticPrompt.expectedConceptKeywords
      .slice(0, 3)
      .join(", ")}.`,
    `Hint Rung 3 (Core Scaffold): ${topic.conceptSummaryEn}`,
  ];

  const handleResetTopic = (nextId: string) => {
    const nextTopic = RAG_CURRICULUM_BANK.find((c) => c.id === nextId) || RAG_CURRICULUM_BANK[0];
    setTopicId(nextId);
    setTurns([{ role: "ai", text: nextTopic.socraticPrompt.openingQuestion }]);
    setReplyInput("");
    setHintRung(0);
    setDialogueScore(0);
    setMasteryAwarded(false);
  };

  const handleNextHint = () => {
    if (hintRung >= 3) return;
    const nextIdx = hintRung + 1;
    setHintRung(nextIdx);
    setTurns((prev) => [...prev, { role: "ai", text: hintLadder[nextIdx - 1] }]);
  };

  const handleSend = (e: React.FormEvent) => {
    e.preventDefault();
    if (!replyInput.trim() || masteryAwarded) return;

    const studentText = replyInput.trim();
    const lower = studentText.toLowerCase();
    const matchedKeywords = topic.socraticPrompt.expectedConceptKeywords.filter((kw) =>
      lower.includes(kw.toLowerCase())
    );

    const turnScore = Math.min(100, matchedKeywords.length * 35);
    const updatedScore = Math.min(100, Math.max(dialogueScore, turnScore));
    setDialogueScore(updatedScore);

    const nextTurns: ChatTurn[] = [...turns, { role: "student", text: studentText }];

    if (matchedKeywords.length >= 2 || turns.filter((t) => t.role === "student").length >= 1) {
      if (matchedKeywords.length < 2 && turns.filter((t) => t.role === "student").length === 1) {
        nextTurns.push({ role: "ai", text: topic.socraticPrompt.followUpProbe });
      } else {
        const finalDialogueMastery = Math.max(70, updatedScore);
        setDialogueScore(finalDialogueMastery);
        nextTurns.push({
          role: "ai",
          text: `Dialogue Mastery Recorded (${finalDialogueMastery}% · ${matchedKeywords.length} conceptual markers). Synthesis: ${topic.socraticPrompt.modelInsight}`,
        });
        setMasteryAwarded(true);
        const snap = loadTutorTelemetry();
        saveTutorTelemetry({ ...snap, socraticPasses: snap.socraticPasses + 1 });
        addReward(50, 20);
      }
    } else {
      nextTurns.push({
        role: "ai",
        text: `Look closer: explain how "${topic.socraticPrompt.expectedConceptKeywords
          .slice(0, 2)
          .join('" and "')}" interact here (or use the Hint Ladder).`,
      });
    }

    setTurns(nextTurns);
    setReplyInput("");
  };

  return (
    <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
      <Card className="lg:col-span-4">
        <CardHeader>
          <CardTitle className="text-base">
            {language === "bn" ? "সক্র্যাটিক মোড ও হিন্ট ল্যাডার" : "Socratic Tutor & Hint Ladder"}
          </CardTitle>
          <CardDescription className="text-xs">
            No multiple-choice options. Mastery is scored transparently from conceptual reasoning markers in your dialogue.
          </CardDescription>
        </CardHeader>
        <CardContent className="space-y-3">
          <div className="flex items-center justify-between text-xs">
            <span className="text-muted-foreground">Dialogue Score:</span>
            <Badge variant={masteryAwarded ? "success" : "outline"} className="font-mono">
              {dialogueScore}%
            </Badge>
          </div>
          <div className="space-y-2">
            {RAG_CURRICULUM_BANK.map((c) => (
              <button
                key={c.id}
                type="button"
                onClick={() => handleResetTopic(c.id)}
                className={`w-full text-left p-3 rounded-lg border text-xs transition-colors ${
                  topicId === c.id
                    ? "border-primary bg-primary/10 font-medium"
                    : "border-border bg-card hover:bg-muted/50"
                }`}
              >
                <div className="text-foreground">{c.topic}</div>
                <div className="text-[11px] text-muted-foreground mt-0.5">
                  {c.subject} &middot; {c.source}
                </div>
              </button>
            ))}
          </div>
        </CardContent>
      </Card>

      <Card className="lg:col-span-8 flex flex-col justify-between">
        <CardHeader className="border-b border-border py-4 flex flex-row items-center justify-between gap-2">
          <div className="flex items-center gap-2">
            <MessageSquare className="h-4 w-4 text-primary" />
            <CardTitle className="text-base">{topic.topic}</CardTitle>
          </div>
          <Button
            type="button"
            size="sm"
            variant="outline"
            disabled={hintRung >= 3 || masteryAwarded}
            onClick={handleNextHint}
            className="gap-1.5"
          >
            <Lightbulb className="h-3.5 w-3.5 text-amber-500" />
            <span>Hint Ladder ({hintRung}/3)</span>
          </Button>
        </CardHeader>

        <CardContent className="p-5 space-y-3 flex-1 min-h-[280px] max-h-[380px] overflow-y-auto">
          {turns.map((turn, i) => (
            <div
              key={i}
              className={`p-3.5 rounded-xl text-xs leading-relaxed ${
                turn.role === "ai"
                  ? "bg-muted/50 border border-border text-foreground"
                  : "bg-primary/15 border border-primary/30 text-foreground ml-6"
              }`}
            >
              <div className="font-semibold text-[11px] uppercase tracking-wider text-muted-foreground mb-1">
                {turn.role === "ai" ? "SocraticTutorAgent" : "Student"}
              </div>
              {turn.text}
            </div>
          ))}
        </CardContent>

        <div className="border-t border-border p-4">
          {masteryAwarded ? (
            <div className="flex items-center justify-between text-xs font-medium text-primary">
              <span className="inline-flex items-center gap-1.5">
                <CheckCircle2 className="h-4 w-4" />
                Dialogue mastery scored ({dialogueScore}%) and saved to profile.
              </span>
              <Button size="sm" variant="outline" onClick={() => handleResetTopic(topicId)}>
                Practice Again
              </Button>
            </div>
          ) : (
            <form onSubmit={handleSend} className="flex gap-2">
              <input
                type="text"
                value={replyInput}
                onChange={(e) => setReplyInput(e.target.value)}
                placeholder="Explain the underlying rule in your own words..."
                className="flex-1 rounded-lg border border-input bg-background px-3 py-2 text-xs"
              />
              <Button type="submit" size="sm" className="gap-1.5">
                <Send className="h-3.5 w-3.5" />
                <span>Send</span>
              </Button>
            </form>
          )}
        </div>
      </Card>
    </div>
  );
};
