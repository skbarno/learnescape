/**
 * Resumable 366-Page NCTB Class 9-10 Physics Vision OCR + Chunking + Vector Index Builder
 * Reads GEMINI_API_KEY strictly from process.env.GEMINI_API_KEY (never persisted to disk).
 *
 * Usage (PowerShell):
 *   $env:GEMINI_API_KEY = "YOUR_KEY"
 *   node scripts/ingest-nctb-physics.mjs
 *
 * Optional flags:
 *   --finalize-only   Build public/data/nctb-physics-index.json from already-saved OCR pages only
 *   --delay-ms=4200   Throttle between API calls (default 4200ms ~ 14 RPM for free tier safety)
 */

import fs from "node:fs";
import path from "node:path";

const PAGES_IMG_DIR =
  "C:\\Users\\USERAS\\.gemini\\antigravity\\brain\\4bcb5f4d-e244-4f14-90c5-6e81cba0b48f\\scratch\\nctb_phy_2026_all";
const OCR_OUT_DIR = path.join(PAGES_IMG_DIR, "ocr_pages");
const EXISTING_SEED_FILE =
  "C:\\Users\\USERAS\\.gemini\\antigravity\\brain\\4bcb5f4d-e244-4f14-90c5-6e81cba0b48f\\scratch\\nctb_phy_2026\\ocr_ch1_ch2.json";
const INDEX_OUT_PATH = path.resolve("public/data/nctb-physics-index.json");

const CHAPTER_RANGES = [
  { chapterNumber: 1, titleBn: "ভৌত রাশি এবং তাদের পরিমাপ", titleEn: "Physical Quantities And Their Measurement", startBookPage: 1, endBookPage: 31 },
  { chapterNumber: 2, titleBn: "গতি", titleEn: "Motion", startBookPage: 32, endBookPage: 61 },
  { chapterNumber: 3, titleBn: "বল", titleEn: "Force", startBookPage: 62, endBookPage: 97 },
  { chapterNumber: 4, titleBn: "কাজ, ক্ষমতা ও শক্তি", titleEn: "Work, Power and Energy", startBookPage: 98, endBookPage: 126 },
  { chapterNumber: 5, titleBn: "পদার্থের অবস্থা ও চাপ", titleEn: "State of Matter and Pressure", startBookPage: 127, endBookPage: 158 },
  { chapterNumber: 6, titleBn: "বস্তুর ওপর তাপের প্রভাব", titleEn: "Effect of Heat on Matter", startBookPage: 159, endBookPage: 185 },
  { chapterNumber: 7, titleBn: "তরঙ্গ ও শব্দ", titleEn: "Waves and Sound", startBookPage: 186, endBookPage: 209 },
  { chapterNumber: 8, titleBn: "আলোর প্রতিফলন", titleEn: "Reflection of Light", startBookPage: 210, endBookPage: 240 },
  { chapterNumber: 9, titleBn: "আলোর প্রতিসরণ", titleEn: "Refraction of Light", startBookPage: 241, endBookPage: 269 },
  { chapterNumber: 10, titleBn: "স্থির বিদ্যুৎ", titleEn: "Static Electricity", startBookPage: 270, endBookPage: 297 },
  { chapterNumber: 11, titleBn: "চল বিদ্যুৎ", titleEn: "Current Electricity", startBookPage: 298, endBookPage: 328 },
  { chapterNumber: 12, titleBn: "বিদ্যুতের চৌম্বক ক্রিয়া", titleEn: "Magnetic Effect of Current", startBookPage: 329, endBookPage: 345 },
  { chapterNumber: 13, titleBn: "তেজস্ক্রিয়তা ও ইলেকট্রনিকস", titleEn: "Radioactivity and Electronics", startBookPage: 346, endBookPage: 361 },
];

function mapBookPageToChapter(bookPage) {
  if (bookPage < 1) {
    return { chapterNumber: 0, titleBn: "সূচনা ও সূচিপত্র", titleEn: "Front Matter & TOC" };
  }
  const hit = CHAPTER_RANGES.find((c) => bookPage >= c.startBookPage && bookPage <= c.endBookPage);
  return hit || { chapterNumber: 13, titleBn: "তেজস্ক্রিয়তা ও ইলেকট্রনিকস", titleEn: "Radioactivity and Electronics" };
}

const STOP_WORDS_BN_EN = new Set([
  "কী", "কয়টি", "কোন", "কোনটি", "কেন", "কীভাবে", "এবং", "ও", "বা", "হলো", "হয়", "হবে", "থেকে",
  "সাথে", "নিয়ে", "করে", "করা", "জন্য", "এর", "একটি", "এই", "যে", "তা", "তথা", "পদার্থবিজ্ঞান",
  "অধ্যায়", "সূত্র", "সমীকরণ", "সম্পর্ক", "নির্ণয়ের", "পার্থক্য", "উদাহরণসহ", "ব্যাখ্যা",
  "the", "is", "are", "of", "in", "to", "for", "and", "or", "vs", "with", "formula", "equation",
]);

function tokenize(text) {
  return String(text || "")
    .toLowerCase()
    .replace(/[^\p{L}\p{N}\s^=+\-/*]/gu, " ")
    .split(/\s+/)
    .map((t) => t.trim())
    .filter((t) => t.length >= 2 && !STOP_WORDS_BN_EN.has(t));
}

function buildNormalizedTfIdf(tokens, idfMap) {
  const tf = {};
  for (const t of tokens) tf[t] = (tf[t] || 0) + 1;
  const weighted = {};
  for (const [k, v] of Object.entries(tf)) {
    const idf = idfMap[k] ?? 1.5;
    weighted[k] = v * idf;
  }
  const norm = Math.sqrt(Object.values(weighted).reduce((s, v) => s + v * v, 0)) || 1;
  const out = {};
  for (const [k, v] of Object.entries(weighted)) out[k] = Number((v / norm).toFixed(4));
  return out;
}

function detectSectionHeading(text, fallbackTitle) {
  const match = text.match(/(?:^|\n)[#*\s]*([০-৯\d]{1,2}\.[০-৯\d]{1,2}(?:\.[০-৯\d]{1,2})?\s+[^\n]{4,70})/);
  return match ? match[1].replace(/\u2014/g, " - ").trim() : fallbackTitle;
}

function chunkPageText(text, maxChars = 480) {
  const clean = String(text || "").replace(/\u2014/g, " - ").trim();
  if (!clean) return [];
  const blocks = clean.split(/\n{2,}/).map((b) => b.trim()).filter(Boolean);
  const chunks = [];
  let buf = "";
  for (const b of blocks) {
    if ((buf + "\n\n" + b).length > maxChars && buf.length > 0) {
      chunks.push(buf);
      buf = b;
    } else {
      buf = buf ? `${buf}\n\n${b}` : b;
    }
  }
  if (buf) chunks.push(buf);
  return chunks;
}

async function discoverStableModels(apiKey) {
  const res = await fetch(`https://generativelanguage.googleapis.com/v1beta/models?key=${encodeURIComponent(apiKey)}`, {
    signal: AbortSignal.timeout(10000),
  });
  if (!res.ok) throw new Error(`Model list failed HTTP ${res.status}`);
  const data = await res.json();
  const names = (data.models || [])
    .filter((m) => (m.supportedGenerationMethods || []).includes("generateContent"))
    .map((m) => String(m.name || "").replace(/^models\//, ""))
    .filter(
      (n) =>
        n.startsWith("gemini-") &&
        !n.includes("preview") &&
        !n.includes("exp") &&
        !n.includes("tts") &&
        !n.includes("image")
    );
  const priority = ["gemini-flash-lite-latest", "gemini-flash-latest", "gemini-pro-latest"];
  return [...priority.filter((p) => names.includes(p)), ...names.filter((n) => !priority.includes(n))];
}

async function ocrSinglePage(apiKey, models, pngPath, pdfPage, bookPage) {
  const b64 = fs.readFileSync(pngPath).toString("base64");
  const prompt = `এই NCTB ৯ম-১০ম শ্রেণি পদার্থবিজ্ঞান (২০২৬ সংস্করণ, পৃষ্ঠা ${bookPage}) পৃষ্ঠাটির সম্পূর্ণ লেখা নিখুঁত Unicode বাংলা ও ইংরেজিতে বের করো। সেকশন নম্বর (যেমন ১.৫, ২.৭) ও শিরোনাম থাকলে রাখো, এবং সব গাণিতিক সূত্র $...$ বা $$...$$ (LaTeX) দিয়ে লেখো। কখনো em-dash ব্যবহার করবে না।`;

  let delay = 2000;
  const dead = new Set();

  for (let retry = 0; retry < 5; retry++) {
    const candidates = models.filter((m) => !dead.has(m)).slice(0, 3);
    for (const model of candidates) {
      const url = `https://generativelanguage.googleapis.com/v1beta/models/${model}:generateContent?key=${encodeURIComponent(apiKey)}`;
      try {
        const res = await fetch(url, {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          signal: AbortSignal.timeout(15000),
          body: JSON.stringify({
            contents: [{ role: "user", parts: [{ inline_data: { mime_type: "image/png", data: b64 } }, { text: prompt }] }],
            generationConfig: { temperature: 0.1, maxOutputTokens: 1400 },
          }),
        });
        if (!res.ok) {
          if (res.status === 404) dead.add(model);
          if (res.status === 401 || res.status === 403) throw new Error(`API key auth failed (${res.status})`);
          continue;
        }
        const json = await res.json();
        const text = (json?.candidates?.[0]?.content?.parts || []).map((p) => p.text || "").join("").trim();
        if (text) return { text: text.replace(/\u2014/g, " - "), model };
      } catch (e) {
        if (String(e?.message || "").includes("auth failed")) throw e;
      }
    }
    await new Promise((r) => setTimeout(r, delay + Math.floor(Math.random() * 800)));
    delay = Math.min(30000, delay * 2);
  }
  return null;
}

function buildFinalIndex() {
  const files = fs.readdirSync(OCR_OUT_DIR).filter((f) => /^page_\d{3}\.json$/.test(f)).sort();
  const rawChunks = [];
  const chaptersCovered = new Set();

  for (const file of files) {
    const rec = JSON.parse(fs.readFileSync(path.join(OCR_OUT_DIR, file), "utf8"));
    if (!rec.text || rec.bookPage < 1) continue;
    const ch = mapBookPageToChapter(rec.bookPage);
    chaptersCovered.add(ch.chapterNumber);
    const section = detectSectionHeading(rec.text, ch.titleBn);
    const pieces = chunkPageText(rec.text, 480);
    pieces.forEach((piece, idx) => {
      const tokens = tokenize(`${ch.titleBn} ${ch.titleEn} ${section} ${piece}`);
      rawChunks.push({
        id: `nctb26-phy-c${ch.chapterNumber}-p${rec.bookPage}-${idx + 1}`,
        book: "পদার্থবিজ্ঞান: নবম ও দশম শ্রেণি (NCTB)",
        editionYear: 2026,
        chapterNumber: ch.chapterNumber,
        chapterTitleBn: ch.titleBn,
        chapterTitleEn: ch.titleEn,
        section,
        bookPage: String(rec.bookPage),
        modelUsed: rec.model || "vision-ocr",
        text: piece,
        tokens,
      });
    });
  }

  // Compute true corpus IDF weights
  const docFreq = {};
  for (const rc of rawChunks) {
    for (const tok of new Set(rc.tokens)) {
      docFreq[tok] = (docFreq[tok] || 0) + 1;
    }
  }
  const N = rawChunks.length || 1;
  const idfMap = {};
  for (const [tok, df] of Object.entries(docFreq)) {
    idfMap[tok] = Number((Math.log((N + 1) / (df + 1)) + 1).toFixed(4));
  }

  const chunks = rawChunks.map(({ tokens, ...rest }) => ({
    ...rest,
    embedding: buildNormalizedTfIdf(tokens, idfMap),
  }));

  fs.mkdirSync(path.dirname(INDEX_OUT_PATH), { recursive: true });
  const outObj = {
    book: "NCTB Class 9-10 Physics (2026 Revised Edition)",
    totalPdfPagesOcred: files.length,
    totalChunks: chunks.length,
    chaptersCovered: Array.from(chaptersCovered).sort((a, b) => a - b),
    generatedAt: new Date().toISOString(),
    idfMap,
    chunks,
  };
  fs.writeFileSync(INDEX_OUT_PATH, JSON.stringify(outObj), "utf8");
  console.log(`INDEX BUILT -> ${INDEX_OUT_PATH} (${files.length} pages OCR'd, ${chunks.length} chunks, chapters covered: ${outObj.chaptersCovered.join(",")})`);
}

async function main() {
  fs.mkdirSync(OCR_OUT_DIR, { recursive: true });
  const finalizeOnly = process.argv.includes("--finalize-only");
  const delayArg = process.argv.find((a) => a.startsWith("--delay-ms="));
  const delayMs = delayArg ? Number(delayArg.split("=")[1]) : 4200;

  // Seed any previously verified Ch1/Ch2 OCR pages if missing on disk
  if (fs.existsSync(EXISTING_SEED_FILE)) {
    const seeded = JSON.parse(fs.readFileSync(EXISTING_SEED_FILE, "utf8"));
    for (const s of seeded) {
      if (s.status === 200 && s.extractedText && s.pdfPage) {
        const fp = path.join(OCR_OUT_DIR, `page_${String(s.pdfPage).padStart(3, "0")}.json`);
        if (!fs.existsSync(fp)) {
          fs.writeFileSync(fp, JSON.stringify({ pdfPage: s.pdfPage, bookPage: s.bookPage, model: s.model, text: s.extractedText }, null, 2), "utf8");
        }
      }
    }
  }

  if (finalizeOnly) {
    buildFinalIndex();
    return;
  }

  const apiKey = process.env.GEMINI_API_KEY;
  if (!apiKey) {
    console.error("ERROR: GEMINI_API_KEY environment variable is not set.");
    console.error("Run in PowerShell:  $env:GEMINI_API_KEY = 'YOUR_KEY_HERE'");
    console.error("Then re-run:        node scripts/ingest-nctb-physics.mjs");
    process.exit(1);
  }

  const models = await discoverStableModels(apiKey);
  console.log("Discovered stable Gemini models (zero preview/404):", models.slice(0, 5).join(", "));

  const allPngs = fs.readdirSync(PAGES_IMG_DIR).filter((f) => /^page_\d{3}\.png$/.test(f)).sort();
  let completed = 0;
  let skipped = 0;
  let failed = 0;

  for (const pngFile of allPngs) {
    const pdfPage = Number(pngFile.match(/\d{3}/)[0]);
    const bookPage = pdfPage - 5;
    const outJson = path.join(OCR_OUT_DIR, `page_${String(pdfPage).padStart(3, "0")}.json`);
    if (fs.existsSync(outJson)) {
      skipped++;
      continue;
    }

    const res = await ocrSinglePage(apiKey, models, path.join(PAGES_IMG_DIR, pngFile), pdfPage, bookPage);
    if (res) {
      fs.writeFileSync(outJson, JSON.stringify({ pdfPage, bookPage, model: res.model, text: res.text }, null, 2), "utf8");
      completed++;
      console.log(`[OK] PDF p.${pdfPage}/366 (Book p.${bookPage}) via ${res.model} [${completed + skipped}/${allPngs.length}]`);
    } else {
      failed++;
      console.warn(`[FAIL] PDF p.${pdfPage}/366 failed after retries; resume anytime to retry remaining pages.`);
    }
    await new Promise((r) => setTimeout(r, delayMs));
  }

  buildFinalIndex();
  console.log(JSON.stringify({ completed, skippedAlreadyPresent: skipped, failed, totalPngs: allPngs.length }));
}

main().catch((err) => {
  console.error(err);
  process.exit(1);
});
