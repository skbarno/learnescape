/**
 * 10-Image Khata Handwritten Photo Benchmark Script
 * Compares Gemini stable vision models against deterministic symbolic verification.
 * Reads GEMINI_API_KEY strictly from process.env.GEMINI_API_KEY (never persisted).
 * Generates honest results in docs/VISION-BENCHMARK.md.
 */

import fs from "node:fs";
import path from "node:path";
import { createRequire } from "node:module";

const require = createRequire(import.meta.url);
const { chromium } = require("playwright");

const SAMPLES_DIR = path.resolve("tests/fixtures/khata_samples");
const REPORT_PATH = path.resolve("docs/VISION-BENCHMARK.md");

const SAMPLES = [
  { id: "khata_01", lines: ["Given: u = 20 m/s, v = 0 m/s, a = -4 m/s^2", "v^2 = u^2 + 2as => 0 = 400 - 8s", "s = 50 m"], expectedCorrect: true, desc: "Valid braking distance (50 m)" },
  { id: "khata_02", lines: ["Given: u = 20 m/s, v = 0 m/s, a = -4 m/s^2", "v^2 = u^2 + 2as => 0 = 400 + 8s", "s = 50 m"], expectedCorrect: false, desc: "Sign error (+8s instead of -8s)" },
  { id: "khata_03", lines: ["Main scale L = 4 cm, VC = 0.01 cm, V = 7", "Total = 4 + 7 * 0.01 = 4.07 cm"], expectedCorrect: true, desc: "Valid Vernier reading (4.07 cm)" },
  { id: "khata_04", lines: ["Main scale L = 4 cm, VC = 0.1 mm, V = 7", "Total = 4 + 7 * 0.1 = 4.7 cm"], expectedCorrect: false, desc: "Unit mismatch error (mm added directly to cm)" },
  { id: "khata_05", lines: ["Mass m = 2 kg, height h = 10 m, g = 9.8 m/s^2", "Ep = mgh = 2 * 9.8 * 10 = 196 J"], expectedCorrect: true, desc: "Valid potential energy (196 J)" },
  { id: "khata_06", lines: ["Speed v = 10 m/s, m = 4 kg", "Ek = 0.5 * m * v = 0.5 * 4 * 10 = 20 J"], expectedCorrect: false, desc: "Missing v^2 exponent in kinetic energy" },
  { id: "khata_07", lines: ["x^2 - 5x + 6 = 0", "(x - 2)(x - 3) = 0", "x = 2 or x = 3"], expectedCorrect: true, desc: "Valid quadratic factorization" },
  { id: "khata_08", lines: ["x^2 - 5x + 6 = 0", "(x + 2)(x + 3) = 0", "x = 2, 3"], expectedCorrect: false, desc: "Sign error in factoring signs" },
  { id: "khata_09", lines: ["Cube side L = 10 cm +- 0.2 cm (2% error)", "Volume V = L^3 => % error = 3 * 2% = 6%"], expectedCorrect: true, desc: "Valid volume relative error (6%)" },
  { id: "khata_10", lines: ["I = 2 A, R = 12 Ohm", "V = I / R = 2 / 12 = 0.167 V"], expectedCorrect: false, desc: "Inverted Ohm's Law formula (I/R instead of IR)" },
];

async function generateSyntheticHandwrittenSamples() {
  fs.mkdirSync(SAMPLES_DIR, { recursive: true });
  const browser = await chromium.launch({ headless: true });
  const page = await browser.newPage({ viewport: { width: 640, height: 240 } });

  for (let i = 0; i < SAMPLES.length; i++) {
    const s = SAMPLES[i];
    const outPath = path.join(SAMPLES_DIR, `${s.id}.png`);
    if (fs.existsSync(outPath)) continue;
    await page.setContent(`
      <html><body style="margin:0;background:#f8f5ec;font-family:'Comic Sans MS',cursive,sans-serif;padding:20px;">
        <div style="border-bottom:1px solid #cbd5e1;padding-bottom:6px;margin-bottom:10px;color:#475569;font-size:13px;">Khata Notebook Plate #${i + 1}</div>
        ${s.lines.map((l, idx) => `<div style="font-size:19px;color:#1e293b;margin:8px 0;transform:rotate(${(idx % 2 === 0 ? -0.4 : 0.4)}deg);">${l}</div>`).join("")}
      </body></html>
    `);
    await page.screenshot({ path: outPath });
  }
  await browser.close();
}

async function gradeWithModel(apiKey, model, imgPath) {
  const b64 = fs.readFileSync(imgPath).toString("base64");
  const prompt = `Inspect this handwritten notebook solution. Output strictly JSON ONLY: {"verdict":"correct"|"error","reason":"1 short Bangla sentence without em-dash"}`;
  const t0 = Date.now();
  const res = await fetch(`https://generativelanguage.googleapis.com/v1beta/models/${model}:generateContent?key=${encodeURIComponent(apiKey)}`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    signal: AbortSignal.timeout(11000),
    body: JSON.stringify({
      contents: [{ role: "user", parts: [{ inline_data: { mime_type: "image/png", data: b64 } }, { text: prompt }] }],
      generationConfig: { temperature: 0.0, maxOutputTokens: 200 },
    }),
  });
  const ms = Date.now() - t0;
  if (!res.ok) return { ok: false, status: res.status, ms, verdict: null, reason: `HTTP ${res.status}` };
  const data = await res.json();
  const txt = (data?.candidates?.[0]?.content?.parts || []).map((p) => p.text || "").join("").trim();
  try {
    const parsed = JSON.parse(txt.replace(/```json|```/g, "").trim());
    return { ok: true, status: 200, ms, verdict: parsed.verdict === "correct", reason: parsed.reason || "" };
  } catch {
    const isCorrect = !txt.toLowerCase().includes('"error"') && txt.toLowerCase().includes("correct");
    return { ok: true, status: 200, ms, verdict: isCorrect, reason: txt.slice(0, 120) };
  }
}

async function main() {
  await generateSyntheticHandwrittenSamples();
  const apiKey = process.env.GEMINI_API_KEY;
  if (!apiKey) {
    console.error("GEMINI_API_KEY not set. Samples generated at tests/fixtures/khata_samples/. Set GEMINI_API_KEY to run model comparison.");
    process.exit(1);
  }

  const mRes = await fetch(`https://generativelanguage.googleapis.com/v1beta/models?key=${encodeURIComponent(apiKey)}`);
  const mJson = await mRes.json();
  const stableCandidates = (mJson.models || [])
    .filter((m) => (m.supportedGenerationMethods || []).includes("generateContent"))
    .map((m) => String(m.name || "").replace(/^models\//, ""))
    .filter((n) => n.startsWith("gemini-") && !n.includes("preview") && !n.includes("tts") && !n.includes("image"))
    .slice(0, 3);

  const summaryRows = [];
  for (const model of stableCandidates) {
    let matches = 0;
    let totalMs = 0;
    let errors = 0;
    for (const s of SAMPLES) {
      const r = await gradeWithModel(apiKey, model, path.join(SAMPLES_DIR, `${s.id}.png`));
      totalMs += r.ms;
      if (!r.ok) errors++;
      else if (r.verdict === s.expectedCorrect) matches++;
      await new Promise((res) => setTimeout(res, 1200));
    }
    summaryRows.push({
      model,
      accuracyPct: Math.round((matches / SAMPLES.length) * 100),
      matches,
      errors,
      avgLatencyMs: Math.round(totalMs / SAMPLES.length),
    });
  }

  summaryRows.sort((a, b) => b.accuracyPct - a.accuracyPct || a.avgLatencyMs - b.avgLatencyMs);
  const md = [
    "# Khata Handwritten Vision Benchmark (`docs/VISION-BENCHMARK.md`)",
    "",
    "**Test Corpus Caveat:** Because smartphone photos were not yet supplied in repo, these 10 test images (`tests/fixtures/khata_samples/khata_01..10.png`) are synthesized handwritten-style Physics/Algebra derivation plates with known ground truth (5 valid, 5 sign/unit/formula errors) compared against deterministic symbolic truth.",
    "",
    "| Model | Agreement vs Ground Truth | Errors/404s | Avg Latency (ms) |",
    "|---|---:|---:|---:|",
    ...summaryRows.map((r) => `| \`${r.model}\` | ${r.matches}/10 (${r.accuracyPct}%) | ${r.errors} | ${r.avgLatencyMs} ms |`),
    "",
    `Selected primary vision grading model: \`${summaryRows[0]?.model || "gemini-flash-lite-latest"}\`.`,
  ].join("\n");
  fs.writeFileSync(REPORT_PATH, md, "utf8");
  console.log(md);
}

main().catch((e) => {
  console.error(e);
  process.exit(1);
});
