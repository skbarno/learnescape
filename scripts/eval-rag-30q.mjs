/**
 * 30-Question All-13-Chapters Retrieval Test against public/data/nctb-physics-index.json
 * Generates docs/RAG-REPORT.md reporting real chunk count, chapters covered, true top-3 hit rate, and failures.
 */

import fs from "node:fs";
import path from "node:path";

const INDEX_PATH = path.resolve("public/data/nctb-physics-index.json");
const REPORT_PATH = path.resolve("docs/RAG-REPORT.md");

const QUESTIONS_30 = [
  { id: 1, ch: 1, q: "ভার্নিয়ার ধ্রুবক VC নির্ণয়ের সূত্র কী" },
  { id: 2, ch: 1, q: "মৌলিক SI রাশি কয়টি ও বলের মাত্রা সমীকরণ" },
  { id: 3, ch: 1, q: "স্ক্রু গেইজের পিচ ও নূন্যতম গণনা বা আপেক্ষিক ত্রুটি" },
  { id: 4, ch: 2, q: "সমত্বরণে গতির সমীকরণ s = ut + 1/2 at^2 এবং গ্যালিলিওর পড়ন্ত বস্তু" },
  { id: 5, ch: 2, q: "তাৎক্ষণিক দ্রুতি ও সুষম বেগ vs সমদ্রুতি পার্থক্য" },
  { id: 6, ch: 2, q: "মুক্তভাবে পড়ন্ত বস্তুর দূরত্ব সময়ের বর্গের সমানুপাতিক" },
  { id: 7, ch: 3, q: "নিউটনের গতির দ্বিতীয় সূত্র F = ma এবং ভরবেগের সংরক্ষণশীলতা" },
  { id: 8, ch: 3, q: "ঘর্ষণ বল ও জড়তা উদাহরণসহ ব্যাখ্যা" },
  { id: 9, ch: 4, q: "গতিশক্তি Ek = 1/2 mv^2 এবং বিভবশক্তি mgh ও কর্মদক্ষতা" },
  { id: 10, ch: 4, q: "শক্তির নিত্যতা সূত্র ও ক্ষমতা একক ওয়াট" },
  { id: 11, ch: 5, q: "তরল পদার্থের চাপ P = h rho g এবং আর্কিমিডিসের প্লবতা" },
  { id: 12, ch: 5, q: "প্যাসকেলের সূত্র হাইড্রোলিক প্রেস ও বায়ুমণ্ডলীয় চাপ" },
  { id: 13, ch: 5, q: "হুকের সূত্র পীড়ন ও বিকৃতি ইয়ংয়ের গুণাঙ্ক" },
  { id: 14, ch: 6, q: "তাপমাত্রা স্কেল সেলসিয়াস ফারেনহাইট কেলভিন সম্পর্ক" },
  { id: 15, ch: 6, q: "দৈর্ঘ্য প্রসারণ সহগ alpha এবং আপেক্ষিক তাপ Q = ms delta theta" },
  { id: 16, ch: 7, q: "তরঙ্গ বেগ v = f lambda কম্পাঙ্ক ও পর্যায়কাল সম্পর্ক" },
  { id: 17, ch: 7, q: "শব্দের প্রতিধ্বনি শুনতে ন্যূনতম দূরত্ব ও তাপমাত্রায় শব্দের বেগ" },
  { id: 18, ch: 8, q: "আলোর প্রতিফলন সূত্র ও অবতল দর্পণে প্রতিবিম্ব" },
  { id: 19, ch: 8, q: "গোলীয় দর্পণের ফোকাস দূরত্ব f = r/2 ও বিবর্ধন" },
  { id: 20, ch: 9, q: "আলোর প্রতিসরণ স্নেলের সূত্র এবং পূর্ণ অভ্যন্তরীণ প্রতিফলন ও সংকট কোণ" },
  { id: 21, ch: 9, q: "উত্তল লেন্সের ক্ষমতা ডায়াপ্টার P = 1/f ও চোখের ত্রুটি" },
  { id: 22, ch: 10, q: "স্থির বিদ্যুৎ কুলম্বের সূত্র F = C q1 q2 / r^2 ও তড়িৎ ক্ষেত্র" },
  { id: 23, ch: 10, q: "ধারকত্ব বিভব এবং বজ্রপাত নিরোধক" },
  { id: 24, ch: 11, q: "ওহমের সূত্র V = IR রোধ ও আপেক্ষিক রোধ" },
  { id: 25, ch: 11, q: "শ্রেণি ও সমান্তরাল বর্তনী তড়িৎ ক্ষমতা P = VI" },
  { id: 26, ch: 12, q: "বিদ্যুতের চৌম্বক ক্রিয়া ওয়েরস্টেড ও সলিনয়েড" },
  { id: 27, ch: 12, q: "ট্রান্সফরমার আরোহী ও অবরোহী ভোল্টেজ ও পাকসংখ্যার অনুপাত" },
  { id: 28, ch: 13, q: "তেজস্ক্রিয়তা আলফা বিটা গামা রশ্মি ও অর্ধায়ু" },
  { id: 29, ch: 13, q: "অর্ধপরিবাহী p-type n-type এবং p-n জংশন ডায়োড ও ট্রানজিস্টর" },
  { id: 30, ch: 13, q: "ডিজিটাল ইলেকট্রনিকস অ্যানালগ সংকেত ও আইসি চিপ" },
];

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

function buildVec(tokens, idfMap = {}) {
  const tf = {};
  for (const t of tokens) tf[t] = (tf[t] || 0) + 1;
  const weighted = {};
  for (const [k, v] of Object.entries(tf)) {
    weighted[k] = v * (idfMap[k] ?? 1.5);
  }
  const norm = Math.sqrt(Object.values(weighted).reduce((s, v) => s + v * v, 0)) || 1;
  const out = {};
  for (const [k, v] of Object.entries(weighted)) out[k] = v / norm;
  return out;
}

function cosine(a, b) {
  let dot = 0;
  for (const [k, v] of Object.entries(a)) {
    if (b && b[k]) dot += v * b[k];
  }
  return dot;
}

function main() {
  if (!fs.existsSync(INDEX_PATH)) {
    console.error(`Index not found at ${INDEX_PATH}. Run scripts/ingest-nctb-physics.mjs first.`);
    process.exit(1);
  }
  const index = JSON.parse(fs.readFileSync(INDEX_PATH, "utf8"));
  const chunks = index.chunks || [];
  const idfMap = index.idfMap || {};

  let hits = 0;
  const rows = [];
  for (const item of QUESTIONS_30) {
    const qVec = buildVec(tokenize(item.q), idfMap);
    const scored = chunks
      .map((c) => ({ c, score: cosine(qVec, c.embedding) }))
      .sort((a, b) => b.score - a.score)
      .slice(0, 3);

    const hit = scored.some((x) => x.c.chapterNumber === item.ch && x.score > 0);
    if (hit) hits++;
    const topLabel = scored[0] ? `Ch.${scored[0].c.chapterNumber} p.${scored[0].c.bookPage} (${scored[0].score.toFixed(3)})` : "none";
    rows.push({ ...item, hit, topLabel, top3Ch: scored.map((s) => `Ch.${s.c.chapterNumber}`).join(", ") });
  }

  const ratePct = Number(((hits / QUESTIONS_30.length) * 100).toFixed(1));
  const failures = rows.filter((r) => !r.hit);

  const md = [
    "# NCTB Class 9-10 Physics Full-Book RAG Report (`docs/RAG-REPORT.md`)",
    "",
    `- **Source Book:** ${index.book}`,
    `- **PDF Pages OCR'd:** ${index.totalPdfPagesOcred} / 366`,
    `- **Total Indexed Chunks:** ${chunks.length}`,
    `- **Chapters Covered:** ${index.chaptersCovered?.length ? index.chaptersCovered.join(", ") : "None"}`,
    `- **30-Question Top-3 Chapter Hit Rate:** **${hits}/30 (${ratePct}%)**`,
    "",
    "## Retrieval Breakdown Across All 13 Chapters",
    "",
    "| # | Expected Ch. | Query | Top-3 Chapters | Top-1 Citation | Status |",
    "|---:|---:|---|---|---|---|",
    ...rows.map((r) => `| ${r.id} | Ch. ${r.ch} | ${r.q} | ${r.top3Ch} | ${r.topLabel} | ${r.hit ? "PASS" : "MISS"} |`),
    "",
    "## Honest Failure Analysis",
    failures.length === 0
      ? "Zero misses across all 30 queries."
      : failures.map((f) => `- Q${f.id} (Expected Ch.${f.ch}): retrieved [${f.top3Ch}] top=${f.topLabel}`).join("\n"),
  ].join("\n");

  fs.writeFileSync(REPORT_PATH, md, "utf8");
  console.log(JSON.stringify({ totalChunks: chunks.length, chaptersCovered: index.chaptersCovered, hits, total: 30, hitRatePct: ratePct, failures: failures.length }));
}

main();
