"use client";

import React, { useMemo } from "react";
import katex from "katex";
import "katex/contrib/mhchem";
import { sanitizeAiTextForStudent } from "@/lib/safe-render";

interface MathSegment {
  kind: "text" | "inline" | "display";
  value: string;
}

function splitMathSegments(input: string): MathSegment[] {
  const sanitized = sanitizeAiTextForStudent(input);
  const segments: MathSegment[] = [];
  const regex = /\$\$([\s\S]+?)\$\$|\$([^$\n]+?)\$/g;
  let lastIndex = 0;
  let match: RegExpExecArray | null;

  while ((match = regex.exec(sanitized)) !== null) {
    if (match.index > lastIndex) {
      segments.push({ kind: "text", value: sanitized.slice(lastIndex, match.index) });
    }
    if (match[1] !== undefined) {
      segments.push({ kind: "display", value: match[1].trim() });
    } else if (match[2] !== undefined) {
      segments.push({ kind: "inline", value: match[2].trim() });
    }
    lastIndex = regex.lastIndex;
  }

  if (lastIndex < sanitized.length) {
    segments.push({ kind: "text", value: sanitized.slice(lastIndex) });
  }
  return segments;
}

export function renderLatexToHtml(tex: string, displayMode = false): string {
  try {
    return katex.renderToString(tex, {
      displayMode,
      throwOnError: false,
      strict: false,
      trust: false,
    });
  } catch {
    return tex;
  }
}

export const MathText: React.FC<{
  text: string;
  className?: string;
}> = ({ text, className = "" }) => {
  const segments = useMemo(() => splitMathSegments(text), [text]);

  return (
    <span className={className}>
      {segments.map((seg, idx) => {
        if (seg.kind === "text") {
          return <React.Fragment key={idx}>{seg.value}</React.Fragment>;
        }
        const html = renderLatexToHtml(seg.value, seg.kind === "display");
        if (seg.kind === "display") {
          return (
            <span
              key={idx}
              className="block my-2 overflow-x-auto py-1"
              dangerouslySetInnerHTML={{ __html: html }}
            />
          );
        }
        return (
          <span
            key={idx}
            className="inline-block align-middle mx-0.5"
            dangerouslySetInnerHTML={{ __html: html }}
          />
        );
      })}
    </span>
  );
};
