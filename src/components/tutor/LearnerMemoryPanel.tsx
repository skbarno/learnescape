"use client";

import React, { useState } from "react";
import { useLanguage } from "@/lib/language-context";
import { BLOOM_MAP, TOPIC_GRAPH } from "@/lib/rag-pipeline";
import { LearnerMemory, deleteLearnerMemory } from "@/lib/learner-memory";
import { useToast } from "@/components/shared/ToastProvider";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Database, Download, Trash2, CheckCircle2, XCircle } from "lucide-react";

export function LearnerMemoryPanel({
  memory,
  onMemoryReset,
}: {
  memory: LearnerMemory;
  onMemoryReset: (fresh: LearnerMemory) => void;
}) {
  const { language } = useLanguage();
  const { toast } = useToast();
  const [confirmDelete, setConfirmDelete] = useState(false);

  const handleExport = () => {
    const blob = new Blob([JSON.stringify(memory, null, 2)], { type: "application/json" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = `learnescape-memory-${memory.handle}.json`;
    a.click();
    URL.revokeObjectURL(url);
    toast({
      title: language === "bn" ? "ডাটা এক্সপোর্ট সম্পন্ন" : "Learner memory exported",
      variant: "success",
    });
  };

  const handleDelete = () => {
    const cleared = deleteLearnerMemory(memory.isSynthetic);
    onMemoryReset(cleared);
    setConfirmDelete(false);
    toast({
      title: language === "bn" ? "মেমোরি মুছে ফেলা হয়েছে" : "Learner memory deleted",
      description: "Semantic & episodic history reset cleanly.",
      variant: "success",
    });
  };

  return (
    <div className="space-y-6">
      <Card>
        <CardHeader className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
          <div>
            <div className="flex items-center gap-2 mb-1">
              <Badge variant={memory.isSynthetic ? "warning" : "success"}>
                {memory.isSynthetic ? "Synthetic demo data" : "Real Learner Storage"}
              </Badge>
              <Badge variant="outline" className="font-mono">
                Cohort: {memory.cohortCode}
              </Badge>
            </div>
            <CardTitle className="text-base flex items-center gap-2">
              <Database className="h-4 w-4 text-primary" />
              <span>
                {language === "bn"
                  ? "পরিদর্শনযোগ্য ও অপসারণযোগ্য লার্নার মেমোরি"
                  : "Inspectable Semantic & Episodic Learner Memory"}
              </span>
            </CardTitle>
            <CardDescription className="text-xs">
              {language === "bn"
                ? "আপনার শেখার সমস্ত রেকর্ড এখানে সংরক্ষিত থাকে; যেকোনো সময় ডাউনলোড বা ডিলিট করতে পারবেন।"
                : "Your semantic profile (mastery, Bloom, language) and episodic attempt trace. Export or delete anytime."}
            </CardDescription>
          </div>
          <div className="flex flex-wrap gap-2">
            <Button size="sm" variant="outline" onClick={handleExport} className="gap-1.5">
              <Download className="h-3.5 w-3.5 text-primary" />
              <span>Export JSON</span>
            </Button>
            {confirmDelete ? (
              <Button size="sm" variant="destructive" onClick={handleDelete} className="gap-1.5">
                <Trash2 className="h-3.5 w-3.5" />
                <span>Confirm Delete Data</span>
              </Button>
            ) : (
              <Button size="sm" variant="outline" onClick={() => setConfirmDelete(true)} className="gap-1.5 text-destructive">
                <Trash2 className="h-3.5 w-3.5" />
                <span>Delete My Data</span>
              </Button>
            )}
          </div>
        </CardHeader>

        <CardContent className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          {/* Semantic Memory */}
          <div className="space-y-3">
            <div className="text-xs font-semibold uppercase tracking-wider text-muted-foreground">
              Semantic Memory (Topic Mastery &amp; Bloom Tier)
            </div>
            <div className="space-y-2">
              {TOPIC_GRAPH.map((t) => {
                const st = memory.topicStates[t.topicId];
                return (
                  <div key={t.topicId} className="flex items-center justify-between rounded-lg border border-border bg-muted/30 px-3 py-2 text-xs">
                    <div>
                      <div className="font-medium text-foreground">{t.titleEn}</div>
                      <div className="text-[11px] text-muted-foreground">
                        Prerequisites: {t.prerequisiteIds.length ? t.prerequisiteIds.join(", ") : "None"}
                      </div>
                    </div>
                    <div className="text-right font-mono">
                      <div className="text-primary font-semibold">
                        L{st?.bloomLevel || 2} {BLOOM_MAP[st?.bloomLevel || 2].name}
                      </div>
                      <div className="text-[11px] text-muted-foreground">{st?.masteryPct ?? 40}%</div>
                    </div>
                  </div>
                );
              })}
            </div>
          </div>

          {/* Episodic Memory */}
          <div className="space-y-3">
            <div className="text-xs font-semibold uppercase tracking-wider text-muted-foreground">
              Episodic Memory ({memory.episodicHistory.length} recent probes)
            </div>
            {memory.episodicHistory.length === 0 ? (
              <div className="rounded-lg border border-dashed border-border p-6 text-center text-xs text-muted-foreground">
                No episodic attempts recorded yet. Answer an adaptive or diagnostic question to populate trace.
              </div>
            ) : (
              <div className="space-y-2 max-h-[320px] overflow-y-auto pr-1">
                {memory.episodicHistory.slice(0, 12).map((ep) => (
                  <div key={ep.id} className="rounded-lg border border-border bg-card p-2.5 text-xs space-y-1">
                    <div className="flex items-center justify-between gap-2">
                      <span className="inline-flex items-center gap-1.5 font-mono font-semibold">
                        {ep.correct ? (
                          <CheckCircle2 className="h-3.5 w-3.5 text-primary" />
                        ) : (
                          <XCircle className="h-3.5 w-3.5 text-destructive" />
                        )}
                        <span>{ep.questionId}</span>
                      </span>
                      <Badge variant="outline" className="font-mono text-[10px]">
                        {ep.quadrant} &middot; {(ep.latencyMs / 1000).toFixed(1)}s
                      </Badge>
                    </div>
                    <div className="text-[11px] text-muted-foreground">{ep.whyThisQuestion}</div>
                  </div>
                ))}
              </div>
            )}
          </div>
        </CardContent>
      </Card>
    </div>
  );
}
