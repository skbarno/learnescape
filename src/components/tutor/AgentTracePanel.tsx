"use client";

import React, { useState } from "react";
import { AgentTraceStep } from "@/lib/learner-memory";
import { Badge } from "@/components/ui/badge";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Activity, ChevronDown, ChevronUp } from "lucide-react";

export function AgentTracePanel({
  traces,
  title = "Live 9-Agent Execution Trace",
}: {
  traces: AgentTraceStep[];
  title?: string;
}) {
  const [open, setOpen] = useState(true);

  if (!traces || traces.length === 0) return null;

  return (
    <Card className="border-primary/25 bg-card/80">
      <CardHeader className="py-3 px-4 flex flex-row items-center justify-between gap-2">
        <div className="flex items-center gap-2">
          <Activity className="h-4 w-4 text-primary" />
          <CardTitle className="text-xs font-semibold uppercase tracking-wider">
            {title} ({traces.length} steps)
          </CardTitle>
        </div>
        <Button
          type="button"
          size="sm"
          variant="ghost"
          onClick={() => setOpen((v) => !v)}
          className="h-7 px-2 text-xs"
        >
          {open ? <ChevronUp className="h-3.5 w-3.5" /> : <ChevronDown className="h-3.5 w-3.5" />}
        </Button>
      </CardHeader>
      {open && (
        <CardContent className="px-4 pb-4 pt-0 space-y-2">
          {traces.map((step) => (
            <div
              key={step.id}
              className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 rounded-lg border border-border bg-muted/30 p-2.5 text-xs"
            >
              <div className="space-y-0.5 min-w-0">
                <div className="flex items-center gap-2 flex-wrap">
                  <Badge variant="outline" className="font-mono text-[10px] text-primary border-primary/30">
                    {step.agent}Agent
                  </Badge>
                  <span className="font-medium text-foreground">{step.action}</span>
                </div>
                <div className="text-[11px] text-muted-foreground">{step.decision}</div>
              </div>
              <div className="flex items-center gap-2 shrink-0">
                <Badge
                  variant={step.executionMode === "server" ? "success" : "secondary"}
                  className="text-[10px] font-mono"
                >
                  {step.executionMode === "server" ? "server" : "local_grounded"}
                </Badge>
                <span className="text-[11px] font-mono text-muted-foreground">
                  {step.durationMs}ms
                </span>
              </div>
            </div>
          ))}
        </CardContent>
      )}
    </Card>
  );
}
