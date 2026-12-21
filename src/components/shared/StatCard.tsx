import * as React from "react";
import { Card, CardContent } from "@/components/ui/card";
import { cn } from "@/lib/utils";

export interface StatCardProps {
  label: string;
  value: string | number;
  hint?: string;
  icon?: React.ReactNode;
  accent?: boolean;
  className?: string;
}

export function StatCard({
  label,
  value,
  hint,
  icon,
  accent = false,
  className,
}: StatCardProps) {
  return (
    <Card className={cn("overflow-hidden", className)}>
      <CardContent className="p-4 sm:p-5 flex items-start justify-between gap-3">
        <div className="min-w-0 space-y-1">
          <p className="text-xs font-medium text-muted-foreground truncate">{label}</p>
          <p
            className={cn(
              "text-xl sm:text-2xl font-bold tracking-tight",
              accent ? "text-primary" : "text-foreground"
            )}
          >
            {value}
          </p>
          {hint && <p className="text-[11px] text-muted-foreground truncate">{hint}</p>}
        </div>
        {icon && (
          <div className="shrink-0 rounded-lg border border-border bg-muted/50 p-2 text-primary">
            {icon}
          </div>
        )}
      </CardContent>
    </Card>
  );
}
