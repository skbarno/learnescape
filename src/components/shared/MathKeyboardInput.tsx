"use client";

import React, { useRef } from "react";
import { MathText } from "@/components/shared/MathText";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { useLanguage } from "@/lib/language-context";
import { Delete } from "lucide-react";

const MATH_KEYS: { label: string; snippet: string; title: string }[] = [
  { label: "x²", snippet: "^2", title: "Square" },
  { label: "a/b", snippet: "\\frac{}{}", title: "Fraction" },
  { label: "√", snippet: "\\sqrt{}", title: "Square root" },
  { label: "xₙ", snippet: "_", title: "Subscript" },
  { label: "→v", snippet: "\\vec{}", title: "Vector" },
  { label: "∫", snippet: "\\int ", title: "Integral" },
  { label: "sinθ", snippet: "\\sin\\theta", title: "Trig" },
  { label: "π", snippet: "\\pi", title: "Pi" },
  { label: "m/s²", snippet: "\\text{m/s}^2", title: "Acceleration unit" },
  { label: "H₂O", snippet: "\\ce{H2O}", title: "Chemical formula" },
  { label: "→", snippet: "\\ce{->}", title: "Reaction arrow" },
];

export const MathKeyboardInput: React.FC<{
  value: string;
  onChange: (next: string) => void;
  placeholder?: string;
  ariaLabel?: string;
}> = ({ value, onChange, placeholder, ariaLabel }) => {
  const { language } = useLanguage();
  const inputRef = useRef<HTMLInputElement | null>(null);

  const insertSnippet = (snippet: string) => {
    const el = inputRef.current;
    if (!el) {
      onChange(value + snippet);
      return;
    }
    const start = el.selectionStart ?? value.length;
    const end = el.selectionEnd ?? value.length;
    const next = value.slice(0, start) + snippet + value.slice(end);
    onChange(next);
    setTimeout(() => {
      el.focus();
      const cursor = snippet.includes("{}") ? start + snippet.indexOf("{}") + 1 : start + snippet.length;
      el.setSelectionRange(cursor, cursor);
    }, 0);
  };

  const previewTex = value.trim()
    ? value.includes("$")
      ? value
      : `$${value}$`
    : "";

  return (
    <div className="space-y-2.5">
      <div className="flex gap-2">
        <Input
          ref={inputRef}
          value={value}
          onChange={(e) => onChange(e.target.value)}
          placeholder={
            placeholder ||
            (language === "bn"
              ? "উত্তর বা সমীকরণ লিখুন (যেমন: 4.07 অথবা v = u + at)"
              : "Type numeric answer or use symbol keypad below")
          }
          aria-label={ariaLabel || "Math answer input"}
          className="font-mono text-sm"
        />
        <Button
          type="button"
          variant="outline"
          size="icon"
          onClick={() => onChange("")}
          aria-label={language === "bn" ? "মুছে ফেলুন" : "Clear math input"}
        >
          <Delete className="h-4 w-4" />
        </Button>
      </div>

      {/* On-screen math & chemistry keypad */}
      <div className="flex flex-wrap gap-1.5" role="group" aria-label="Math symbol keyboard">
        {MATH_KEYS.map((k) => (
          <Button
            key={k.label}
            type="button"
            variant="outline"
            size="sm"
            title={k.title}
            onClick={() => insertSnippet(k.snippet)}
            className="h-8 px-2.5 text-xs font-mono"
          >
            {k.label}
          </Button>
        ))}
      </div>

      {previewTex && (
        <div className="rounded-lg border border-border bg-muted/40 px-3 py-2 text-sm flex items-center gap-2">
          <span className="text-[11px] text-muted-foreground shrink-0">
            {language === "bn" ? "প্রিভিউ:" : "Preview:"}
          </span>
          <MathText text={previewTex} className="text-foreground" />
        </div>
      )}
    </div>
  );
};
