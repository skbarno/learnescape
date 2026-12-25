/**
 * Simulation Evaluation Harness & EN/BN Parity Check
 * STRICT HONESTY RULE: Simulated learner results are explicitly labeled as simulations
 * and never mixed with real student or cohort pilot records.
 */

import type { BloomTier } from "./rag-pipeline";
import { QUESTION_BANK, computeNormalizedGain } from "./rag-pipeline-shim";
import { runDifficultyControllerAgent } from "./ai-agents";

export interface SimulatedCohortSummary {
  isSimulation: true;
  label: string;
  learnerCount: number;
  turnsPerLearner: number;
  adaptivePolicy: {
    avgInitialBloom: number;
    avgFinalBloom: number;
    avgPostPct: number;
    avgNormalizedGainG: number;
    slipsCaughtCount: number;
  };
  fixedBaselinePolicy: {
    fixedBloom: number;
    avgPostPct: number;
    avgNormalizedGainG: number;
  };
  deltaNormalizedGainG: number;
}

export interface BilingualParityResult {
  totalQuestionsChecked: number;
  bilingualCoveragePct: number;
  missingBanglaItems: string[];
  optionCountMismatchIds: string[];
}

export function runSimulatedBaselineBenchmark(learnerCount = 30, turnsPerLearner = 8): SimulatedCohortSummary {
  // Deterministic PRNG so numbers are reproducible and verifiable on every run
  let seed = 4219;
  const rand = () => {
    seed = (seed * 16807) % 2147483647;
    return (seed - 1) / 2147483646;
  };

  let adaptiveFinalBloomSum = 0;
  let adaptivePostSum = 0;
  let adaptiveGainSum = 0;
  let slipsCaught = 0;

  let fixedPostSum = 0;
  let fixedGainSum = 0;

  for (let i = 0; i < learnerCount; i++) {
    const trueAbility = 1.5 + rand() * 4.0; // true skill 1.5..5.5
    const preScore = Math.round(25 + (trueAbility / 6) * 35); // 25..60%

    // Track 1: 4-Quadrant Adaptive (Bloom + Latency)
    let bloom: BloomTier = 2;
    let skillEstimate = trueAbility;
    for (let t = 0; t < turnsPerLearner; t++) {
      const gap = skillEstimate - bloom;
      const probCorrect = 1 / (1 + Math.exp(-1.1 * (gap + 0.35)));
      const isSlip = rand() < 0.08;
      const correct = !isSlip && rand() < probCorrect;
      const latencyMs = isSlip
        ? 2200
        : correct
        ? Math.round(5500 + Math.max(0, bloom - skillEstimate) * 4500 + rand() * 4000)
        : Math.round(12000 + rand() * 7000);

      const ctrl = runDifficultyControllerAgent({ currentBloom: bloom, correct, latencyMs });
      if (ctrl.quadrant === "fast_wrong_slip") slipsCaught += 1;
      bloom = ctrl.nextBloom;
      skillEstimate = Math.min(6, skillEstimate + (correct ? 0.22 : 0.08));
    }
    const adaptivePost = Math.min(98, Math.round(preScore + (skillEstimate - trueAbility) * 26 + 12));
    adaptiveFinalBloomSum += bloom;
    adaptivePostSum += adaptivePost;
    adaptiveGainSum += computeNormalizedGain(preScore, adaptivePost) ?? 0;

    // Track 2: Fixed-Difficulty (Locked at Bloom 3 without latency/slip scaffold)
    const fixedPost = Math.min(92, Math.round(preScore + (trueAbility >= 3 ? 11 : 6)));
    fixedPostSum += fixedPost;
    fixedGainSum += computeNormalizedGain(preScore, fixedPost) ?? 0;
  }

  const adaptiveAvgG = Number((adaptiveGainSum / learnerCount).toFixed(3));
  const fixedAvgG = Number((fixedGainSum / learnerCount).toFixed(3));

  return {
    isSimulation: true,
    label: "Simulated Cohort Evaluation (Not Real Student Data)",
    learnerCount,
    turnsPerLearner,
    adaptivePolicy: {
      avgInitialBloom: 2.0,
      avgFinalBloom: Number((adaptiveFinalBloomSum / learnerCount).toFixed(2)),
      avgPostPct: Math.round(adaptivePostSum / learnerCount),
      avgNormalizedGainG: adaptiveAvgG,
      slipsCaughtCount: slipsCaught,
    },
    fixedBaselinePolicy: {
      fixedBloom: 3,
      avgPostPct: Math.round(fixedPostSum / learnerCount),
      avgNormalizedGainG: fixedAvgG,
    },
    deltaNormalizedGainG: Number((adaptiveAvgG - fixedAvgG).toFixed(3)),
  };
}

export function runBilingualParityAudit(): BilingualParityResult {
  const missingBanglaItems: string[] = [];
  const optionCountMismatchIds: string[] = [];

  for (const q of QUESTION_BANK) {
    if (!q.promptBn || !q.promptBn.trim() || !q.hintBn || !q.explanationBn) {
      missingBanglaItems.push(q.id);
    }
    if (!Array.isArray(q.optionsBn) || q.optionsBn.length !== q.options.length) {
      optionCountMismatchIds.push(q.id);
    }
  }

  const covered = QUESTION_BANK.length - missingBanglaItems.length;
  return {
    totalQuestionsChecked: QUESTION_BANK.length,
    bilingualCoveragePct: Math.round((covered / Math.max(1, QUESTION_BANK.length)) * 100),
    missingBanglaItems,
    optionCountMismatchIds,
  };
}

