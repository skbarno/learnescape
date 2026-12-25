/**
 * Deterministic numeric and algebraic answer verification powered by mathjs.
 * Used alongside rubric checks for Chambers 2, 4, and written-on-paper problems.
 */

import { evaluate, parse } from "mathjs";

export interface MathCheckResult {
  matched: boolean;
  normalizedUser: string;
  normalizedExpected: string;
  detailBn: string;
  detailEn: string;
}

const BANG_TO_LATIN_DIGITS: Record<string, string> = {
  "০": "0",
  "১": "1",
  "২": "2",
  "৩": "3",
  "৪": "4",
  "৫": "5",
  "৬": "6",
  "৭": "7",
  "৮": "8",
  "৯": "9",
};

/**
 * Normalizes Bangla digits, common LaTeX commands, and whitespace into a mathjs expression.
 */
export function normalizeMathExpression(raw: string): string {
  let expr = raw.trim();

  // Convert Bengali digits (০-৯) to ASCII 0-9
  expr = expr.replace(/[০-৯]/g, (ch) => BANG_TO_LATIN_DIGITS[ch] ?? ch);

  // Strip surrounding LaTeX math delimiters and variable assignment prefix (e.g., "v = ")
  expr = expr.replace(/^\$\$?|\$\$?$/g, "").trim();
  const eqParts = expr.split("=");
  if (eqParts.length === 2 && eqParts[0].trim().length <= 8) {
    expr = eqParts[1].trim();
  }

  // Convert common LaTeX constructs into mathjs syntax
  expr = expr
    .replace(/\\frac\{([^{}]+)\}\{([^{}]+)\}/g, "(($1)/($2))")
    .replace(/\\sqrt\{([^{}]+)\}/g, "sqrt($1)")
    .replace(/\\times/g, "*")
    .replace(/\\cdot/g, "*")
    .replace(/\\div/g, "/")
    .replace(/\\pi/g, "pi")
    .replace(/×/g, "*")
    .replace(/÷/g, "/")
    .replace(/²/g, "^2")
    .replace(/³/g, "^3")
    .replace(/\\text\{[^}]*\}/g, "")
    .replace(/\s+/g, " ")
    .trim();

  // Strip trailing common SI units if a pure numeric value is expected downstream
  return expr;
}

function stripTrailingUnits(expr: string): string {
  return expr
    .replace(
      /\s*(m\/s\^?2|m\/s|km\/h|m|cm|kg|g|s|N|J|W|mol|L|°C|K|Hz|Pa|Ω|V|A)$/i,
      ""
    )
    .trim();
}

/**
 * Deterministically compares a student's numeric or algebraic expression against an expected value.
 * Supports tolerance for decimal approximations and symbolic equivalence at sample points.
 */
export function verifyDeterministicMathAnswer(
  userInput: string,
  expectedAnswer: string,
  tolerance = 1e-3
): MathCheckResult {
  const normUser = stripTrailingUnits(normalizeMathExpression(userInput));
  const normExpected = stripTrailingUnits(normalizeMathExpression(expectedAnswer));

  if (!normUser) {
    return {
      matched: false,
      normalizedUser: "",
      normalizedExpected: normExpected,
      detailBn: "কোনো গাণিতিক উত্তর পাওয়া যায়নি।",
      detailEn: "No mathematical expression entered.",
    };
  }

  if (normUser.toLowerCase() === normExpected.toLowerCase()) {
    return {
      matched: true,
      normalizedUser: normUser,
      normalizedExpected: normExpected,
      detailBn: "গাণিতিক মান ও ফরম্যাট হুবহু সঠিক হয়েছে।",
      detailEn: "Exact mathematical match verified.",
    };
  }

  try {
    const userVal = evaluate(normUser);
    const expectedVal = evaluate(normExpected);

    if (typeof userVal === "number" && typeof expectedVal === "number" && Number.isFinite(userVal)) {
      const diff = Math.abs(userVal - expectedVal);
      const scale = Math.max(1, Math.abs(expectedVal));
      const matched = diff <= tolerance * scale;
      return {
        matched,
        normalizedUser: String(userVal),
        normalizedExpected: String(expectedVal),
        detailBn: matched
          ? `সংখ্যাত্মক যাচাইয়ে সঠিক (${userVal})।`
          : `তোমার মান ${userVal}, কিন্তু সঠিক মান ${expectedVal} হওয়া উচিত।`,
        detailEn: matched
          ? `Numeric verification passed (${userVal}).`
          : `Evaluated to ${userVal}, expected ${expectedVal}.`,
      };
    }
  } catch {
    // Fall back to symbolic evaluation across sample test points for algebraic expressions
  }

  try {
    const nodeUser = parse(normUser);
    const nodeExp = parse(normExpected);
    const testPoints = [
      { x: 2, y: 3, u: 4, a: 2, t: 3, v: 10 },
      { x: 5, y: 7, u: 1, a: 5, t: 4, v: 21 },
    ];
    let allMatched = true;
    for (const scope of testPoints) {
      const uEval = nodeUser.evaluate(scope);
      const eEval = nodeExp.evaluate(scope);
      if (
        typeof uEval !== "number" ||
        typeof eEval !== "number" ||
        !Number.isFinite(uEval) ||
        Math.abs(uEval - eEval) > tolerance
      ) {
        allMatched = false;
        break;
      }
    }
    if (allMatched) {
      return {
        matched: true,
        normalizedUser: normUser,
        normalizedExpected: normExpected,
        detailBn: "বীজগাণিতিক সমতা নির্ভুলভাবে যাচাই হয়েছে।",
        detailEn: "Algebraic equivalence verified across test points.",
      };
    }
  } catch {
    // Expression could not be parsed cleanly
  }

  return {
    matched: false,
    normalizedUser: normUser,
    normalizedExpected: normExpected,
    detailBn: "উত্তরটি প্রদত্ত সূত্র বা মানের সাথে মেলেনি। ধাপগুলো আবার দেখে নাও।",
    detailEn: "Expression did not match expected formula or value.",
  };
}
