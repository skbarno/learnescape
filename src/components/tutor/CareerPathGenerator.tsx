"use client";

import React, { useState } from "react";
import { CAREER_PRESETS } from "@/lib/rag-knowledge-base";
import { fetchLiveArxivPapers, ArxivPaper } from "@/lib/ai-teacher-engine";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Progress } from "@/components/ui/progress";
import { Briefcase, CheckCircle2, Circle, ExternalLink } from "lucide-react";

export const CareerPathGenerator: React.FC = () => {
  const [selectedPresetId, setSelectedPresetId] = useState<string>(CAREER_PRESETS[0].id);
  const preset = CAREER_PRESETS.find((c) => c.id === selectedPresetId) || CAREER_PRESETS[0];

  const [customJd, setCustomJd] = useState<string>(preset.jobDescription);
  const [completedDays, setCompletedDays] = useState<string[]>([]);
  const [livePaper, setLivePaper] = useState<ArxivPaper | null>(null);
  const [extractedModules, setExtractedModules] = useState(preset.mappedSkills);

  const handleSelectPreset = (id: string) => {
    const next = CAREER_PRESETS.find((c) => c.id === id) || CAREER_PRESETS[0];
    setSelectedPresetId(id);
    setCustomJd(next.jobDescription);
    setExtractedModules(next.mappedSkills);
    setCompletedDays([]);
    setLivePaper(null);
  };

  const handleGenerateFromJd = () => {
    const lower = customJd.toLowerCase();
    const matched = [];
    if (lower.includes("rag") || lower.includes("vector") || lower.includes("calculus") || lower.includes("gradient")) {
      matched.push(CAREER_PRESETS[0].mappedSkills[0], CAREER_PRESETS[0].mappedSkills[1]);
    }
    if (lower.includes("kinematic") || lower.includes("robot") || lower.includes("physics") || lower.includes("control")) {
      matched.push(CAREER_PRESETS[1].mappedSkills[0], CAREER_PRESETS[1].mappedSkills[1]);
    }
    if (lower.includes("bio") || lower.includes("chem") || lower.includes("stat") || lower.includes("model")) {
      matched.push(CAREER_PRESETS[2].mappedSkills[0], CAREER_PRESETS[2].mappedSkills[1]);
    }
    if (matched.length === 0) {
      matched.push(...preset.mappedSkills);
    }

    // Deduplicate by skillName
    const unique = matched.filter(
      (item, index, arr) => arr.findIndex((x) => x.skillName === item.skillName) === index
    );
    setExtractedModules(unique);
    setCompletedDays([]);

    fetchLiveArxivPapers(unique[0].arxivSearchQuery, 1).then((res) => {
      if (res.papers.length > 0) setLivePaper(res.papers[0]);
    });
  };

  const toggleDayDone = (skillName: string) => {
    setCompletedDays((prev) =>
      prev.includes(skillName) ? prev.filter((x) => x !== skillName) : [...prev, skillName]
    );
  };

  const readinessPct =
    extractedModules.length > 0
      ? Math.round((completedDays.length / extractedModules.length) * 100)
      : 0;

  return (
    <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
      <Card className="lg:col-span-5">
        <CardHeader>
          <CardTitle className="text-base flex items-center gap-2">
            <Briefcase className="w-4 h-4 text-emerald-500" />
            <span>Career-Integrated Micro-Learning Generator</span>
          </CardTitle>
          <CardDescription className="text-xs">
            Paste a real-world job description to map daily OpenStax, Khan Academy &amp; ArXiv study modules.
          </CardDescription>
        </CardHeader>
        <CardContent className="space-y-4">
          <div className="flex flex-wrap gap-1.5">
            {CAREER_PRESETS.map((p) => (
              <Button
                key={p.id}
                size="sm"
                variant={selectedPresetId === p.id ? "default" : "outline"}
                onClick={() => handleSelectPreset(p.id)}
              >
                {p.roleTitle.split(" ")[0]}
              </Button>
            ))}
          </div>

          <div className="space-y-1.5">
            <label className="text-xs font-medium text-foreground block">
              Target Job Description
            </label>
            <textarea
              rows={5}
              value={customJd}
              onChange={(e) => setCustomJd(e.target.value)}
              className="w-full rounded-lg border border-input bg-background p-3 text-xs leading-relaxed focus:outline-none focus:ring-2 focus:ring-ring"
            />
          </div>

          <Button onClick={handleGenerateFromJd} className="w-full">
            Generate Micro-Learning Roadmap
          </Button>
        </CardContent>
      </Card>

      <Card className="lg:col-span-7">
        <CardHeader className="border-b border-border pb-4">
          <div className="flex items-center justify-between">
            <CardTitle className="text-base">Daily Micro-Modules</CardTitle>
            <Badge variant={readinessPct === 100 ? "success" : "secondary"}>
              {readinessPct}% Complete
            </Badge>
          </div>
          <Progress value={readinessPct} className="mt-2" />
        </CardHeader>

        <CardContent className="p-6 space-y-4">
          {extractedModules.map((mod, idx) => {
            const done = completedDays.includes(mod.skillName);
            return (
              <div
                key={idx}
                onClick={() => toggleDayDone(mod.skillName)}
                className={`p-4 rounded-lg border cursor-pointer transition-colors space-y-2 ${
                  done
                    ? "border-emerald-500/40 bg-emerald-500/10"
                    : "border-border bg-secondary/20 hover:bg-secondary/40"
                }`}
              >
                <div className="flex items-center justify-between gap-2">
                  <div className="flex items-center gap-2 text-sm font-semibold text-foreground">
                    {done ? (
                      <CheckCircle2 className="w-4 h-4 text-emerald-500 shrink-0" />
                    ) : (
                      <Circle className="w-4 h-4 text-muted-foreground shrink-0" />
                    )}
                    <span>{mod.skillName}</span>
                  </div>
                  <Badge variant="outline" className="font-mono text-[10px]">
                    {mod.khanNode}
                  </Badge>
                </div>
                <p className="text-xs text-foreground">{mod.dayPlan}</p>
                <div className="text-[11px] text-muted-foreground">
                  Textbook Source: {mod.openStaxBook}
                </div>
              </div>
            );
          })}

          {livePaper && (
            <div className="p-3.5 rounded-lg border border-border bg-card space-y-1">
              <div className="text-[10px] font-mono uppercase text-emerald-500 font-semibold">
                Live ArXiv Reading Link for Role
              </div>
              <a
                href={livePaper.link}
                target="_blank"
                rel="noopener noreferrer"
                className="text-xs font-semibold text-foreground hover:underline flex items-center gap-1"
              >
                <span>{livePaper.title}</span>
                <ExternalLink className="w-3 h-3 shrink-0" />
              </a>
            </div>
          )}
        </CardContent>
      </Card>
    </div>
  );
};
