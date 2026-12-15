"use client";

import React, { useState } from "react";
import { useAuth } from "@/lib/auth-context";
import { RAG_CURRICULUM_BANK } from "@/lib/rag-knowledge-base";
import { loadTutorTelemetry, saveTutorTelemetry } from "@/lib/ai-teacher-engine";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { MessageSquare, Send, CheckCircle2, Coins } from "lucide-react";

interface ChatTurn {
  role: "ai" | "student";
  text: string;
}

export const SocraticTutor: React.FC = () => {
  const { addReward } = useAuth();
  const [topicId, setTopicId] = useState<string>(RAG_CURRICULUM_BANK[0].id);
  const topic = RAG_CURRICULUM_BANK.find((c) => c.id === topicId) || RAG_CURRICULUM_BANK[0];

  const [turns, setTurns] = useState<ChatTurn[]>([
    { role: "ai", text: topic.socraticPrompt.openingQuestion },
  ]);
  const [replyInput, setReplyInput] = useState("");
  const [stage, setStage] = useState<number>(1);
  const [masteryAwarded, setMasteryAwarded] = useState(false);

  const handleResetTopic = (nextId: string) => {
    const nextTopic = RAG_CURRICULUM_BANK.find((c) => c.id === nextId) || RAG_CURRICULUM_BANK[0];
    setTopicId(nextId);
    setTurns([{ role: "ai", text: nextTopic.socraticPrompt.openingQuestion }]);
    setReplyInput("");
    setStage(1);
    setMasteryAwarded(false);
  };

  const handleSend = (e: React.FormEvent) => {
    e.preventDefault();
    if (!replyInput.trim() || masteryAwarded) return;

    const studentText = replyInput.trim();
    const lower = studentText.toLowerCase();
    const matchedKeywords = topic.socraticPrompt.expectedConceptKeywords.filter((kw) =>
      lower.includes(kw.toLowerCase())
    );

    const nextTurns: ChatTurn[] = [...turns, { role: "student", text: studentText }];

    if (matchedKeywords.length >= 2 || stage >= 2) {
      if (stage === 1) {
        nextTurns.push({ role: "ai", text: topic.socraticPrompt.followUpProbe });
        setStage(2);
      } else {
        nextTurns.push({
          role: "ai",
          text: `Mastery Confirmed (${matchedKeywords.length} conceptual markers detected). Key takeaway: ${topic.socraticPrompt.modelInsight}`,
        });
        setStage(3);
        setMasteryAwarded(true);
        const snap = loadTutorTelemetry();
        saveTutorTelemetry({ ...snap, socraticPasses: snap.socraticPasses + 1 });
        addReward(70, 50);
      }
    } else {
      nextTurns.push({
        role: "ai",
        text: `Explain your reasoning further without guessing: think about ${topic.socraticPrompt.expectedConceptKeywords
          .slice(0, 3)
          .join(", ")}. What physical rule connects them here?`,
      });
    }

    setTurns(nextTurns);
    setReplyInput("");
  };

  return (
    <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
      <Card className="lg:col-span-4">
        <CardHeader>
          <CardTitle className="text-base">Flipped Classroom Socratic Mode</CardTitle>
          <CardDescription className="text-xs">
            No multiple-choice options. Explain your reasoning in plain words so the tutor can probe conceptual gaps.
          </CardDescription>
        </CardHeader>
        <CardContent className="space-y-3">
          <div className="text-xs font-medium text-foreground">Choose Socratic Topic</div>
          <div className="space-y-2">
            {RAG_CURRICULUM_BANK.map((c) => (
              <button
                key={c.id}
                onClick={() => handleResetTopic(c.id)}
                className={`w-full text-left p-3 rounded-lg border text-xs transition-colors ${
                  topicId === c.id
                    ? "border-primary bg-secondary font-medium"
                    : "border-border bg-background hover:bg-secondary/40"
                }`}
              >
                <div className="text-foreground">{c.topic}</div>
                <div className="text-[11px] text-muted-foreground">{c.source}</div>
              </button>
            ))}
          </div>
        </CardContent>
      </Card>

      <Card className="lg:col-span-8 flex flex-col justify-between">
        <CardHeader className="border-b border-border pb-4 flex flex-row items-center justify-between">
          <div>
            <CardTitle className="text-base flex items-center gap-2">
              <MessageSquare className="w-4 h-4 text-emerald-500" />
              <span>{topic.topic}</span>
            </CardTitle>
            <CardDescription className="text-xs mt-0.5">
              Expected reasoning signals: {topic.socraticPrompt.expectedConceptKeywords.slice(0, 4).join(", ")}
            </CardDescription>
          </div>
          {masteryAwarded ? (
            <Badge variant="success" className="gap-1">
              <CheckCircle2 className="w-3 h-3" /> Passed (+50 Coins)
            </Badge>
          ) : (
            <Badge variant="secondary">Turn {stage} of 2</Badge>
          )}
        </CardHeader>

        <CardContent className="p-6 space-y-4 max-h-[380px] overflow-y-auto">
          {turns.map((t, i) => (
            <div
              key={i}
              className={`p-3.5 rounded-lg text-xs leading-relaxed ${
                t.role === "ai"
                  ? "bg-secondary/50 border border-border text-foreground"
                  : "bg-primary text-primary-foreground ml-8"
              }`}
            >
              <div className="text-[10px] font-semibold uppercase opacity-70 mb-1">
                {t.role === "ai" ? "Socratic Tutor" : "Your Explanation"}
              </div>
              {t.text}
            </div>
          ))}
        </CardContent>

        <div className="p-4 border-t border-border">
          {masteryAwarded ? (
            <div className="flex items-center justify-between text-xs font-medium text-emerald-500">
              <span className="flex items-center gap-1.5">
                <Coins className="w-4 h-4 text-amber-500" /> +50 Gold Coins credited for causal explanation
              </span>
              <Button size="sm" variant="outline" onClick={() => handleResetTopic(topicId)}>
                Restart Dialogue
              </Button>
            </div>
          ) : (
            <form onSubmit={handleSend} className="flex gap-2">
              <input
                type="text"
                value={replyInput}
                onChange={(e) => setReplyInput(e.target.value)}
                placeholder="Type your explanation here (use scientific reasoning)..."
                className="flex-1 h-10 px-3 rounded-lg border border-input bg-background text-xs focus:outline-none focus:ring-2 focus:ring-ring"
              />
              <Button type="submit" className="gap-1.5">
                <Send className="w-3.5 h-3.5" />
                <span>Respond</span>
              </Button>
            </form>
          )}
        </div>
      </Card>
    </div>
  );
};
