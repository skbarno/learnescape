/**
 * Reproducible 3-Way Comparative Evaluation CLI
 * Compares Workflow A (Fixed Traditional), B (Generic Chat Tutor), and C (Learnescape Adaptive AI Teacher).
 * Writes docs/aibc/COMPARATIVE_EVALUATION.md with explicit separation from classroom studies.
 */

import fs from "node:fs";
import path from "node:path";
import vm from "node:vm";
import { createRequire } from "node:module";

const require = createRequire(import.meta.url);
const ts = require("typescript");
const ROOT = process.cwd();
const cache = new Map();

function loadTs(spec) {
  let target = spec.startsWith("@/") ? path.join(ROOT, "src", spec.slice(2)) : spec;
  if (!target.endsWith(".ts") && !target.endsWith(".tsx")) {
    if (fs.existsSync(target + ".ts")) target += ".ts";
    else if (fs.existsSync(target + ".tsx")) target += ".tsx";
  }
  target = path.resolve(target);
  if (cache.has(target)) return cache.get(target);
  const src = fs.readFileSync(target, "utf8");
  const { outputText } = ts.transpileModule(src, {
    compilerOptions: { module: ts.ModuleKind.CommonJS, target: ts.ScriptTarget.ES2020, esModuleInterop: true },
  });
  const mod = { exports: {} };
  cache.set(target, mod.exports);
  const localReq = (s) => {
    if (s.startsWith("@/")) return loadTs(s);
    if (s.startsWith("./") || s.startsWith("../")) return loadTs(path.resolve(path.dirname(target), s));
    return require(s);
  };
  const fn = vm.runInThisContext(`(function(exports, require, module){${outputText}\n})`);
  fn(mod.exports, localReq, mod);
  cache.set(target, mod.exports);
  return mod.exports;
}

const evalMod = loadTs("@/lib/evaluation-harness");
const out = evalMod.runComparativeThreeWayBenchmark(30);

const md = [
  "# Phase 3 - Reproducible 3-Way Comparative Evaluation (`docs/aibc/COMPARATIVE_EVALUATION.md`)",
  "",
  `**Classification:** Deterministic Simulated Benchmark (\`isSimulation: ${out.isSimulation}\`) over ${out.sampleLearners} synthetic learners & ${out.objectivesEvaluated} STEM objectives.`,
  "**Strict Separation Notice:** This algorithmic comparison is NOT a substitute for a controlled empirical classroom RCT (`N=0` empirical schools to date).",
  "",
  "| Workflow | Post Correctness | Citation Grounding | Off-Topic Abstention | Adaptation Relevance | Misconception Detection | Completion | Avg Latency | Cost / Session (Modeled) |",
  "|---|---:|---:|---:|---:|---:|---:|---:|---|",
  ...out.workflows.map(
    (w) =>
      `| **${w.name}** | ${w.answerCorrectnessPct}% | ${w.explanationGroundingPct}% | ${w.offTopicAbstentionPct}% | ${w.adaptationRelevanceScore} | ${w.misconceptionDetectionPct}% | ${w.taskCompletionPct}% | ${w.avgResponseLatencyMs} ms | ${w.modeledCostPerSessionUsd} |`
  ),
  "",
  "## Why Learnescape Differentiates Educationally",
  "- Separates **2.1s impulsive slips** (`fast_wrong_slip`) from genuine **slow conceptual gaps** (`slow_wrong_gap`) unlike fixed or generic chat loops.",
  "- Combines `0.14` RAG abstention, Bijoy OCR recovery, `mathjs` verification, and `$0`-token deterministic adaptation.",
  "- Run command: `npm run eval:comparative`.",
].join("\n");

fs.writeFileSync(path.resolve("docs/aibc/COMPARATIVE_EVALUATION.md"), md, "utf8");
console.log(JSON.stringify(out, null, 2));
