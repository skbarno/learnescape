/**
 * 25-Plate Khata Handwritten Solution Benchmark (Deterministic Symbolic + Live Worker Vision)
 * Tests mathjs symbolic/numeric/Bangla-digit validation across all 25 plates and optionally
 * evaluates the live Cloudflare Worker (/vision-grade) with paced rate-limit compliance.
 *
 * Usage:
 *   node scripts/benchmark-khata-vision.mjs                -> Deterministic 25-plate symbolic check + plate generation
 *   node scripts/benchmark-khata-vision.mjs --worker       -> Also calls live Cloudflare Worker /vision-grade across 12 stratified plates
 */

import assert from "node:assert/strict";
import fs from "node:fs";
import path from "node:path";
import vm from "node:vm";
import { createRequire } from "node:module";

const require = createRequire(import.meta.url);
const ts = require("typescript");
const { chromium } = require("playwright");

const ROOT = process.cwd();
const SAMPLES_DIR = path.resolve("tests/fixtures/khata_samples");
const WORKER_URL = "https://learnescape-gemini-proxy.nexmentglobal.workers.dev";

function loadMathChecker() {
  const target = path.resolve(ROOT, "src/lib/math-checker.ts");
  const source = fs.readFileSync(target, "utf8");
  const { outputText } = ts.transpileModule(source, {
    compilerOptions: { module: ts.ModuleKind.CommonJS, target: ts.ScriptTarget.ES2020, esModuleInterop: true },
    fileName: target,
  });
  const mod = { exports: {} };
  const wrapper = vm.runInThisContext(
    `(function(exports, require, module) { ${outputText}\n})`,
    { filename: target }
  );
  wrapper(mod.exports, require, mod);
  return mod.exports;
}

const SAMPLES = [
  { id: "khata_01", topic: "Kinematics", lines: ["Given: u = 20 m/s, v = 0 m/s, a = -4 m/s^2", "v^2 = u^2 + 2as => 0 = 400 - 8s", "s = 50 m"], finalInput: "50 m", expectedExpr: "50", expectedCorrect: true, desc: "Valid braking distance (50 m)" },
  { id: "khata_02", topic: "Kinematics", lines: ["Given: u = 20 m/s, v = 0 m/s, a = -4 m/s^2", "v^2 = u^2 + 2as => 0 = 400 + 8s", "s = -50 m (sign error)"], finalInput: "-50 m", expectedExpr: "50", expectedCorrect: false, desc: "Sign error (+8s instead of -8s)" },
  { id: "khata_03", topic: "Vernier", lines: ["Main scale L = 4 cm, VC = 0.01 cm, V = 7", "Total = 4 + 7 * 0.01 = 4.07 cm"], finalInput: "4.07 cm", expectedExpr: "4.07", expectedCorrect: true, desc: "Valid Vernier reading (4.07 cm)" },
  { id: "khata_04", topic: "Vernier", lines: ["Main scale L = 4 cm, VC = 0.1 mm, V = 7", "Total = 4 + 7 * 0.1 = 4.7 cm"], finalInput: "4.7 cm", expectedExpr: "4.07", expectedCorrect: false, desc: "Unit mismatch error (mm added directly to cm)" },
  { id: "khata_05", topic: "Work & Energy", lines: ["Mass m = 2 kg, height h = 10 m, g = 9.8 m/s^2", "Ep = mgh = 2 * 9.8 * 10 = 196 J"], finalInput: "196 J", expectedExpr: "196", expectedCorrect: true, desc: "Valid potential energy (196 J)" },
  { id: "khata_06", topic: "Work & Energy", lines: ["Speed v = 10 m/s, m = 4 kg", "Ek = 0.5 * m * v = 0.5 * 4 * 10 = 20 J"], finalInput: "20 J", expectedExpr: "200", expectedCorrect: false, desc: "Missing v^2 exponent in kinetic energy" },
  { id: "khata_07", topic: "Algebra", lines: ["x^2 - 5x + 6 = 0", "(x - 2)(x - 3) = 0", "At x=3: (3-2)*(3-3) = 0"], finalInput: "(x - 2)*(x - 3)", expectedExpr: "x^2 - 5*x + 6", expectedCorrect: true, desc: "Valid quadratic factorization equivalence" },
  { id: "khata_08", topic: "Algebra", lines: ["x^2 - 5x + 6 = 0", "(x + 2)(x + 3) = 0 (sign error)"], finalInput: "(x + 2)*(x + 3)", expectedExpr: "x^2 - 5*x + 6", expectedCorrect: false, desc: "Sign error in factoring signs" },
  { id: "khata_09", topic: "Measurement", lines: ["Cube side L = 10 cm +- 0.2 cm (2% error)", "Volume V = L^3 => % error = 3 * 2 = 6"], finalInput: "3 * 2", expectedExpr: "6", expectedCorrect: true, desc: "Valid volume relative error (6%)" },
  { id: "khata_10", topic: "Circuits", lines: ["I = 2 A, R = 12 Ohm", "V = I / R = 2 / 12 = 0.167 V"], finalInput: "2 / 12", expectedExpr: "24", expectedCorrect: false, desc: "Inverted Ohm's Law formula (I/R instead of IR)" },
  { id: "khata_11", topic: "Waves", lines: ["f = 50 Hz, lambda = 6.8 m", "v = f * lambda = 50 * 6.8 = 340 m/s"], finalInput: "340 m/s", expectedExpr: "340", expectedCorrect: true, desc: "Valid wave speed (340 m/s)" },
  { id: "khata_12", topic: "Waves", lines: ["f = 50 Hz, lambda = 6.8 m", "v = f / lambda = 50 / 6.8 = 7.35 m/s"], finalInput: "7.35", expectedExpr: "340", expectedCorrect: false, desc: "Divided frequency by wavelength" },
  { id: "khata_13", topic: "Optics", lines: ["Convex lens focal length f = 25 cm = 0.25 m", "Power P = 1 / 0.25 = 4 D"], finalInput: "1 / 0.25", expectedExpr: "4", expectedCorrect: true, desc: "Valid lens power (+4 D)" },
  { id: "khata_14", topic: "Optics", lines: ["Convex lens focal length f = 25 cm", "Power P = 1 / 25 = 0.04 D (forgot cm -> m)"], finalInput: "1 / 25", expectedExpr: "4", expectedCorrect: false, desc: "Unit conversion omitted (cm vs m)" },
  { id: "khata_15", topic: "Force", lines: ["m = 12 kg, a = 3.5 m/s^2", "F = ma = 12 * 3.5 = 42 N"], finalInput: "42 N", expectedExpr: "42", expectedCorrect: true, desc: "Valid Newton 2nd Law (42 N)" },
  { id: "khata_16", topic: "Power", lines: ["W = 2400 J, t = 40 s", "P = W / t = 2400 / 40 = 60 W"], finalInput: "60 W", expectedExpr: "60", expectedCorrect: true, desc: "Valid mechanical power (60 W)" },
  { id: "khata_17", topic: "Power", lines: ["W = 2400 J, t = 40 s", "P = W * t = 96000 W (multiplied instead of divided)"], finalInput: "96000", expectedExpr: "60", expectedCorrect: false, desc: "Multiplied W * t error" },
  { id: "khata_18", topic: "Thermal", lines: ["Q = m * s * dT, m = 2 kg, s = 4200, dT = 10", "Q = 2 * 4200 * 10 = 84000 J"], finalInput: "84000 J", expectedExpr: "84000", expectedCorrect: true, desc: "Valid thermal heat capacity (84000 J)" },
  { id: "khata_19", topic: "Circuits", lines: ["Two equal resistors R1 = 6 Ohm, R2 = 6 Ohm in parallel", "Req = (6*6)/(6+6) = 3 Ohm"], finalInput: "(6*6)/(6+6)", expectedExpr: "3", expectedCorrect: true, desc: "Valid parallel resistance (3 Ohm)" },
  { id: "khata_20", topic: "Circuits", lines: ["Two resistors R1 = 6, R2 = 6 in parallel", "Req = 6 + 6 = 12 Ohm (applied series rule)"], finalInput: "6 + 6", expectedExpr: "3", expectedCorrect: false, desc: "Series sum applied to parallel circuit" },
  { id: "khata_21", topic: "Kinematics (BN)", lines: ["বেগ v = ১৫ m/s, সময় t = ৪ s", "অতিক্রান্ত দূরত্ব s = ১৫ * ৪ = ৬০ m"], finalInput: "৬০ m", expectedExpr: "60", expectedCorrect: true, desc: "Valid Bangla numerals (৬০ m = 60)" },
  { id: "khata_22", topic: "LaTeX Energy", lines: ["Ek = \\frac{1}{2} * m * v^2, m = 4, v = 10", "Ek = 200 J"], finalInput: "\\frac{1}{2}*4*10^2", expectedExpr: "200", expectedCorrect: true, desc: "Valid LaTeX \\frac{1}{2}*4*10^2 normalization" },
  { id: "khata_23", topic: "Density", lines: ["Mass m = 500 g = 0.5 kg, V = 0.0002 m^3", "rho = m / V = 0.5 / 0.0002 = 2500 kg/m^3"], finalInput: "0.5 / 0.0002", expectedExpr: "2500", expectedCorrect: true, desc: "Valid density calculation (2500)" },
  { id: "khata_24", topic: "Momentum", lines: ["m = 5 kg, v1 = 2 m/s, v2 = 8 m/s", "dp = m*(v2 - v1) = 5*(8 - 2) = 30 kg m/s"], finalInput: "5*(8-2)", expectedExpr: "30", expectedCorrect: true, desc: "Valid impulse momentum delta (30)" },
  { id: "khata_25", topic: "Momentum", lines: ["m = 5 kg, v1 = 2, v2 = 8", "dp = 5*(8 + 2) = 50 (added velocities)"], finalInput: "5*(8+2)", expectedExpr: "30", expectedCorrect: false, desc: "Added velocities instead of delta" },
];

async function ensureSamplePlates() {
  fs.mkdirSync(SAMPLES_DIR, { recursive: true });
  const missing = SAMPLES.filter((s) => !fs.existsSync(path.join(SAMPLES_DIR, `${s.id}.png`)));
  if (missing.length === 0) return;

  const browser = await chromium.launch({ headless: true });
  const page = await browser.newPage({ viewport: { width: 640, height: 240 } });
  for (let i = 0; i < SAMPLES.length; i++) {
    const s = SAMPLES[i];
    const outPath = path.join(SAMPLES_DIR, `${s.id}.png`);
    if (fs.existsSync(outPath)) continue;
    await page.setContent(`
      <html><body style="margin:0;background:#f8f5ec;font-family:'Noto Sans Bengali','Comic Sans MS',sans-serif;padding:20px;">
        <div style="border-bottom:1px solid #cbd5e1;padding-bottom:6px;margin-bottom:10px;color:#475569;font-size:13px;">Khata Plate #${i + 1} (${s.topic})</div>
        ${s.lines.map((l, idx) => `<div style="font-size:18px;color:#1e293b;margin:8px 0;transform:rotate(${idx % 2 === 0 ? -0.35 : 0.35}deg);">${l}</div>`).join("")}
      </body></html>
    `);
    await page.screenshot({ path: outPath });
  }
  await browser.close();
}

async function main() {
  await ensureSamplePlates();
  const { verifyDeterministicMathAnswer } = loadMathChecker();

  const computeConfusionMetrics = (pairs) => {
    let tp = 0, fp = 0, tn = 0, fn = 0;
    for (const p of pairs) {
      if (p.predicted && p.actual) tp++;
      else if (p.predicted && !p.actual) fp++;
      else if (!p.predicted && !p.actual) tn++;
      else fn++;
    }
    const total = Math.max(1, tp + fp + tn + fn);
    const precision = tp + fp > 0 ? Math.round((tp / (tp + fp)) * 1000) / 10 : 100;
    const recall = tp + fn > 0 ? Math.round((tp / (tp + fn)) * 1000) / 10 : 100;
    const far = fp + tn > 0 ? Math.round((fp / (fp + tn)) * 1000) / 10 : 0;
    const frr = tp + fn > 0 ? Math.round((fn / (tp + fn)) * 1000) / 10 : 0;
    return {
      total: tp + fp + tn + fn,
      confusionMatrix: { tp, fp, tn, fn },
      exactMatchAccuracyPct: Math.round(((tp + tn) / total) * 1000) / 10,
      precisionPct: precision,
      recallPct: recall,
      falseAcceptanceRatePct: far,
      falseRejectionRatePct: frr,
    };
  };

  let detPassed = 0;
  const detRows = SAMPLES.map((s) => {
    const chk = verifyDeterministicMathAnswer(s.finalInput, s.expectedExpr);
    const agreed = chk.matched === s.expectedCorrect;
    if (agreed) detPassed++;
    return { ...s, agreed, predictedValid: chk.matched, detail: chk.detailEn };
  });

  const detMetrics = computeConfusionMetrics(
    detRows.map((d) => ({ predicted: d.predictedValid, actual: d.expectedCorrect }))
  );

  const classifyWorkerProseVerdict = (text) => {
    const t = String(text || "").replace(/কোনো\s+ভুল\s+নেই|ভুল\s+নেই|no\s+errors?/gi, "");
    const firstSentence = t.split(/[।\.\n]/)[0] || t;
    if (/সম্পূর্ণ(?:\s*রূপে)?\s*সঠিক|সঠিক\s*(?:ও|এবং)\s*নির্ভুল|সঠিক\s+হয়েছে|সমাধান(?:টি)?\s+(?:সম্পূর্ণ\s+)?সঠিক/i.test(firstSentence)) {
      return true;
    }
    if (/ভুল|অসঙ্গতি|error|incorrect|wrong|missing|ব্যর্থ/i.test(t)) return false;
    if (/সঠিক|correct/i.test(t)) return true;
    return null;
  };

  const runWorker = process.argv.includes("--worker");
  const workerResults = [];
  if (runWorker) {
    // Stratified 12-item subset (6 valid, 6 errors across subjects & Bangla digits) spaced cleanly for Worker limits
    const stratifiedIds = [
      "khata_01", "khata_02", "khata_04", "khata_05", "khata_06", "khata_10",
      "khata_11", "khata_14", "khata_19", "khata_20", "khata_21", "khata_25",
    ];
    for (const id of stratifiedIds) {
      const item = SAMPLES.find((s) => s.id === id);
      const b64 = fs.readFileSync(path.join(SAMPLES_DIR, `${id}.png`)).toString("base64");
      const t0 = Date.now();
      let resStatus = 0;
      let json = {};
      try {
        const res = await fetch(`${WORKER_URL}/vision-grade`, {
          method: "POST",
          headers: {
            "Content-Type": "application/json",
            "X-Learnescape-User": "aibc-khata-bench",
          },
          signal: AbortSignal.timeout(25000),
          body: JSON.stringify({
            problemTitle: `${item.topic}: ${item.desc.replace("(sign error)", "").trim()}`,
            stepsText: item.lines,
            imageBase64: `data:image/png;base64,${b64}`,
          }),
        });
        resStatus = res.status;
        json = await res.json().catch(() => ({}));
      } catch (err) {
        resStatus = 408;
        json = { error: String(err) };
      }
      const ms = Date.now() - t0;
      const predictedValid = resStatus === 200 ? classifyWorkerProseVerdict(json.feedback) : null;
      workerResults.push({
        id,
        topic: item.topic,
        expectedCorrect: item.expectedCorrect,
        predictedValid,
        status: resStatus,
        ms,
        model: json.model || "n/a",
        feedbackSnippet: String(json.feedback || json.error || "").slice(0, 120),
      });
      await new Promise((r) => setTimeout(r, 2600));
    }
  }

  const workerEvaluable = workerResults.filter((w) => typeof w.predictedValid === "boolean");
  const workerMetrics = workerResults.length
    ? {
        ...computeConfusionMetrics(
          workerEvaluable.map((w) => ({ predicted: w.predictedValid, actual: w.expectedCorrect }))
        ),
        uncertainOrUnparsedCount: workerResults.length - workerEvaluable.length,
        avgLatencyMs: Math.round(
          workerResults.reduce((s, r) => s + r.ms, 0) / Math.max(1, workerResults.length)
        ),
      }
    : null;

  console.log(
    JSON.stringify(
      {
        status: detPassed === SAMPLES.length ? "KHATA_BENCHMARK_PASS" : "KHATA_BENCHMARK_WARN",
        totalPlates: SAMPLES.length,
        deterministicAgreement: `${detPassed}/${SAMPLES.length}`,
        deterministicMetrics: detMetrics,
        workerProbeCount: workerResults.length,
        workerMetrics,
        workerResults,
        details: detRows.map((d) => ({
          id: d.id,
          topic: d.topic,
          expectedCorrect: d.expectedCorrect,
          agreed: d.agreed,
        })),
      },
      null,
      2
    )
  );
  assert.equal(detPassed, SAMPLES.length, "All 25 deterministic checks must match ground truth");
}

main().catch((err) => {
  console.error(err);
  process.exit(1);
});
