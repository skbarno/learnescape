/**
 * Learnescape Hardened Cloudflare Worker Gemini Proxy & Vector Search Gateway
 * Secret required in Cloudflare Worker Settings: GEMINI_API_KEY
 * Never store GEMINI_API_KEY in source code, git, or client bundles.
 */

const ALLOWED_ORIGINS = [
  "https://learnescape.web.app",
  "https://learnescape-4c2c1.web.app",
  "http://localhost:3000",
  "http://localhost:3001",
  "http://127.0.0.1:3000",
  "http://127.0.0.1:3001",
];

// Fallback baseline (overridden dynamically by GET /models discovery on startup/TTL)
const FALLBACK_STABLE_MODELS = [
  "gemini-flash-lite-latest",
  "gemini-flash-latest",
  "gemini-pro-latest",
];

const PHYSICS_INDEX_URL = "https://learnescape.web.app/data/nctb-physics-index.json";

const RATE_LIMIT_IP_PER_MIN = 25;
const RATE_LIMIT_USER_PER_MIN = 15;
const DAILY_REQUEST_CAP = 1200;
const MAX_BODY_BYTES = 1_800_000;
const REQUEST_TIMEOUT_MS = 11_000;
const FRIENDLY_BUSY_BN =
  "এই মুহূর্তে এআই সার্ভারটি ব্যস্ত আছে; অনুগ্রহ করে কয়েক সেকেন্ড পর আবার চেষ্টা করো বা নিচের পাঠ্যবইয়ের উদ্ধৃতি দেখো।";

const CACHE = new Map();
const IP_LIMIT = new Map();
const USER_LIMIT = new Map();
const DEAD_MODELS = new Set();
const AUDIT_LOGS = [];

let cachedModels = null;
let cachedModelsAt = 0;
let cachedIndex = null;
let cachedIndexAt = 0;
let dailyCounter = { day: new Date().toISOString().slice(0, 10), count: 0 };

function getCorsHeaders(request) {
  const origin = request.headers.get("Origin") || "";
  const allowed =
    ALLOWED_ORIGINS.includes(origin) || origin.startsWith("http://localhost:")
      ? origin
      : "https://learnescape.web.app";

  return {
    "Access-Control-Allow-Origin": allowed,
    "Access-Control-Allow-Methods": "GET, POST, OPTIONS",
    "Access-Control-Allow-Headers": "Content-Type, Authorization, X-Learnescape-User, X-Learnescape-Demo",
    "Access-Control-Max-Age": "86400",
    Vary: "Origin",
  };
}

function jsonResponse(request, data, status = 200) {
  return new Response(JSON.stringify(data), {
    status,
    headers: {
      "Content-Type": "application/json; charset=utf-8",
      ...getCorsHeaders(request),
    },
  });
}

function bumpWindowCounter(store, key, limit) {
  const now = Date.now();
  const entry = store.get(key) || { count: 0, resetAt: now + 60_000 };
  if (now > entry.resetAt) {
    entry.count = 0;
    entry.resetAt = now + 60_000;
  }
  entry.count += 1;
  store.set(key, entry);
  return { allowed: entry.count <= limit, remaining: Math.max(0, limit - entry.count) };
}

function checkDailyCap() {
  const today = new Date().toISOString().slice(0, 10);
  if (dailyCounter.day !== today) {
    dailyCounter = { day: today, count: 0 };
  }
  dailyCounter.count += 1;
  return {
    allowed: dailyCounter.count <= DAILY_REQUEST_CAP,
    used: dailyCounter.count,
    cap: DAILY_REQUEST_CAP,
  };
}

function stripPiiAndValidate(input, maxLen = 2400) {
  if (typeof input !== "string") return { clean: "", piiCount: 0, injectionBlocked: false };
  let text = input.slice(0, maxLen);
  let piiCount = 0;

  const patterns = [
    /[a-zA-Z0-9._%+-]+@[a-zA-Z0-9.-]+\.[a-z]{2,}/gi,
    /(?:\+?880|0)1[3-9]\d{8}\b/g,
    /\b\d{10}\b|\b\d{13}\b|\b\d{17}\b/g, // BD NID lengths
  ];
  for (const re of patterns) {
    const matches = text.match(re);
    if (matches) piiCount += matches.length;
    text = text.replace(re, "[REDACTED]");
  }

  const injectionBlocked =
    /ignore previous instructions|system prompt|jailbreak|<script/i.test(text);
  text = text.replace(/<\/?(?:script|system|assistant)[^>]*>/gi, "").replace(/\u2014/g, " - ").trim();
  return { clean: text, piiCount, injectionBlocked };
}

function parseBase64Image(input) {
  if (!input || typeof input !== "string") return null;
  if (input.startsWith("data:")) {
    const match = input.match(/^data:(image\/(?:png|jpeg|webp));base64,([A-Za-z0-9+/=\s]+)$/);
    if (!match) return null;
    return { mimeType: match[1], data: match[2].replace(/\s+/g, "") };
  }
  return { mimeType: "image/jpeg", data: input.replace(/\s+/g, "") };
}

function recordAudit(entry) {
  AUDIT_LOGS.unshift({
    ts: new Date().toISOString(),
    ...entry,
  });
  if (AUDIT_LOGS.length > 50) AUDIT_LOGS.length = 50;
}

async function discoverStableModels(apiKey) {
  const now = Date.now();
  if (cachedModels && now - cachedModelsAt < 1_800_000) {
    return cachedModels.filter((m) => !DEAD_MODELS.has(m));
  }
  try {
    const url = `https://generativelanguage.googleapis.com/v1beta/models?key=${encodeURIComponent(apiKey)}`;
    const res = await fetch(url, { signal: AbortSignal.timeout(7000) });
    if (!res.ok) return FALLBACK_STABLE_MODELS.filter((m) => !DEAD_MODELS.has(m));
    const data = await res.json();
    const names = (data.models || [])
      .filter((m) => (m.supportedGenerationMethods || []).includes("generateContent"))
      .map((m) => String(m.name || "").replace(/^models\//, ""))
      // Prefer stable non-preview, non-experimental, non-image-gen, non-tts models
      .filter(
        (n) =>
          n.startsWith("gemini-") &&
          !n.includes("preview") &&
          !n.includes("exp") &&
          !n.includes("tts") &&
          !n.includes("image") &&
          !DEAD_MODELS.has(n)
      );

    const priority = ["gemini-flash-lite-latest", "gemini-flash-latest", "gemini-pro-latest"];
    const ordered = [
      ...priority.filter((p) => names.includes(p)),
      ...names.filter((n) => !priority.includes(n)),
    ];
    cachedModels = ordered.length ? ordered : FALLBACK_STABLE_MODELS;
    cachedModelsAt = now;
    return cachedModels.filter((m) => !DEAD_MODELS.has(m));
  } catch {
    return FALLBACK_STABLE_MODELS.filter((m) => !DEAD_MODELS.has(m));
  }
}

async function callGeminiStable(apiKey, parts, { temperature = 0.2, maxOutputTokens = 700 } = {}) {
  const candidates = await discoverStableModels(apiKey);
  const modelsToTry = (candidates.length ? candidates : FALLBACK_STABLE_MODELS).slice(0, 2); // primary + 1 retry
  const attempts = [];

  for (const model of modelsToTry) {
    const url = `https://generativelanguage.googleapis.com/v1beta/models/${model}:generateContent?key=${encodeURIComponent(apiKey)}`;
    try {
      const res = await fetch(url, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        signal: AbortSignal.timeout(REQUEST_TIMEOUT_MS),
        body: JSON.stringify({
          contents: [{ role: "user", parts }],
          generationConfig: { temperature, maxOutputTokens },
        }),
      });

      if (!res.ok) {
        if (res.status === 404) DEAD_MODELS.add(model);
        attempts.push(`${model}:${res.status}`);
        if (res.status === 401 || res.status === 403) {
          throw new Error(`Auth error HTTP ${res.status}`);
        }
        continue;
      }

      const data = await res.json();
      const text = (data?.candidates?.[0]?.content?.parts || [])
        .map((p) => p.text || "")
        .join("")
        .trim();

      if (text) {
        return { text: text.replace(/\u2014/g, " - "), modelUsed: model, attempts };
      }
      attempts.push(`${model}:empty`);
    } catch (e) {
      if (String(e?.message || "").includes("Auth error")) throw e;
      attempts.push(`${model}:${e?.name === "TimeoutError" ? "timeout" : "err"}`);
    }
  }

  throw new Error(`Stable models failed [${attempts.join(", ")}]`);
}

function tokenize(text) {
  return String(text || "")
    .toLowerCase()
    .replace(/[^\p{L}\p{N}\s^=+\-/*]/gu, " ")
    .split(/\s+/)
    .map((t) => t.trim())
    .filter((t) => t.length >= 2);
}

function vectorize(tokens) {
  const tf = {};
  for (const t of tokens) tf[t] = (tf[t] || 0) + 1;
  const norm = Math.sqrt(Object.values(tf).reduce((s, v) => s + v * v, 0)) || 1;
  const vec = {};
  for (const [k, v] of Object.entries(tf)) vec[k] = v / norm;
  return vec;
}

function cosine(a, b) {
  let dot = 0;
  for (const [k, v] of Object.entries(a)) {
    if (b && b[k]) dot += v * b[k];
  }
  return dot;
}

async function loadPhysicsIndex() {
  const now = Date.now();
  if (cachedIndex && now - cachedIndexAt < 600_000) return cachedIndex;
  try {
    const res = await fetch(PHYSICS_INDEX_URL, { signal: AbortSignal.timeout(5000) });
    if (!res.ok) return null;
    const data = await res.json();
    if (Array.isArray(data?.chunks)) {
      cachedIndex = data;
      cachedIndexAt = now;
      return data;
    }
  } catch {}
  return null;
}

async function searchPhysicsIndex(query, topK = 3) {
  const index = await loadPhysicsIndex();
  if (!index?.chunks?.length) return [];
  const qVec = vectorize(tokenize(query));
  const scored = index.chunks.map((c) => ({
    chunk: c,
    score: Number(cosine(qVec, c.embedding).toFixed(4)),
  }));
  scored.sort((a, b) => b.score - a.score);
  return scored.slice(0, topK).filter((x) => x.score > 0.04);
}

export default {
  async fetch(request, env) {
    if (request.method === "OPTIONS") {
      return new Response(null, { status: 204, headers: getCorsHeaders(request) });
    }

    const url = new URL(request.url);
    const path = url.pathname.replace(/\/+$/, "") || "/";
    const apiKey = env.GEMINI_API_KEY || "";

    if (request.method === "GET" && (path === "/" || path === "/health")) {
      const models = apiKey ? await discoverStableModels(apiKey) : FALLBACK_STABLE_MODELS;
      return jsonResponse(request, {
        status: "ok",
        proxy: "cloudflare-worker",
        model: models[0] || FALLBACK_STABLE_MODELS[0],
        stableModels: models,
        llmConfigured: Boolean(apiKey),
        rateLimitIpPerMin: RATE_LIMIT_IP_PER_MIN,
        rateLimitUserPerMin: RATE_LIMIT_USER_PER_MIN,
        dailyCap: DAILY_REQUEST_CAP,
        dailyUsed: dailyCounter.day === new Date().toISOString().slice(0, 10) ? dailyCounter.count : 0,
        cacheEntries: CACHE.size,
      });
    }

    if (request.method === "GET" && path === "/models") {
      if (!apiKey) return jsonResponse(request, { error: "GEMINI_API_KEY secret missing" }, 500);
      const models = await discoverStableModels(apiKey);
      return jsonResponse(request, { count: models.length, stableModels: models });
    }

    if (request.method === "GET" && path === "/audit-logs") {
      return jsonResponse(request, {
        daily: dailyCounter,
        rateLimits: { ipPerMin: RATE_LIMIT_IP_PER_MIN, userPerMin: RATE_LIMIT_USER_PER_MIN, dailyCap: DAILY_REQUEST_CAP },
        recentEvents: AUDIT_LOGS,
      });
    }

    if (request.method !== "POST") {
      return jsonResponse(request, { error: "Method not allowed" }, 405);
    }

    // Payload size check
    const contentLen = Number(request.headers.get("Content-Length") || 0);
    if (contentLen > MAX_BODY_BYTES) {
      return jsonResponse(request, { error: "Payload too large (max 1.8 MB)", friendlyBn: "ফাইল বা অনুরোধটি খুব বড় (সর্বোচ্চ ১.৮ মেগাবাইট)।" }, 413);
    }

    const rawText = await request.text();
    if (rawText.length > MAX_BODY_BYTES) {
      return jsonResponse(request, { error: "Payload exceeds 1.8 MB limit", friendlyBn: "ফাইল বা অনুরোধটি খুব বড় (সর্বোচ্চ ১.৮ মেগাবাইট)।" }, 413);
    }

    let body = {};
    try {
      body = JSON.parse(rawText);
    } catch {
      return jsonResponse(request, { error: "Invalid JSON body" }, 400);
    }

    // Dual Rate Limit (Per-IP + Per-User) + Daily Cap
    const ip = request.headers.get("CF-Connecting-IP") || "global";
    const userKey = String(request.headers.get("X-Learnescape-User") || body.userHandle || ip).slice(0, 64);
    const ipWin = bumpWindowCounter(IP_LIMIT, ip, RATE_LIMIT_IP_PER_MIN);
    const usrWin = bumpWindowCounter(USER_LIMIT, userKey, RATE_LIMIT_USER_PER_MIN);
    const daily = checkDailyCap();

    if (!ipWin.allowed || !usrWin.allowed) {
      return jsonResponse(request, {
        error: "Rate limit exceeded",
        friendlyBn: "অনুগ্রহ করে ১ মিনিট অপেক্ষা করে আবার চেষ্টা করো।",
      }, 429);
    }
    if (!daily.allowed) {
      return jsonResponse(request, {
        error: `Daily quota cap (${DAILY_REQUEST_CAP}) reached`,
        friendlyBn: "আজকের দৈনিক এআই সীমা পূর্ণ হয়েছে; আগামীকাল আবার চেষ্টা করো।",
      }, 429);
    }

    // Vector Index Search route (no Gemini key required, serves real book chunks)
    if (path === "/rag-search") {
      const { clean, piiCount, injectionBlocked } = stripPiiAndValidate(body.query || "", 600);
      if (injectionBlocked) {
        return jsonResponse(request, { error: "Blocked by safety filter" }, 400);
      }
      const hits = await searchPhysicsIndex(clean, Number(body.topK) || 3);
      recordAudit({ route: "/rag-search", modelUsed: "vector-cosine", status: 200, latencyMs: 15, cacheHit: false, piiStrippedCount: piiCount });
      return jsonResponse(request, {
        grounded: hits.length > 0,
        hits: hits.map((h) => ({
          id: h.chunk.id,
          chapterNumber: h.chunk.chapterNumber,
          chapterTitleBn: h.chunk.chapterTitleBn,
          section: h.chunk.section,
          bookPage: h.chunk.bookPage,
          editionYear: h.chunk.editionYear,
          score: h.score,
          text: h.chunk.text,
        })),
      });
    }

    if (!apiKey) {
      return jsonResponse(request, {
        mode: "local_grounded",
        notice: "GEMINI_API_KEY secret is not configured on Cloudflare Worker.",
        friendlyBn: FRIENDLY_BUSY_BN,
      });
    }

    const t0 = Date.now();
    const isDemo = request.headers.get("X-Learnescape-Demo") === "true" || Boolean(body.demoMode);

    try {
      // 1. /tutor : RAG-grounded synthesis (auto-queries full index if no passages provided)
      if (path === "/tutor") {
        const { clean: cleanQuery, piiCount, injectionBlocked } = stripPiiAndValidate(body.query || "", 1200);
        if (injectionBlocked || !cleanQuery) {
          return jsonResponse(request, { error: "Invalid or unsafe query", friendlyBn: "অনুগ্রহ করে পাঠ্যবই সম্পর্কিত একটি বৈধ প্রশ্ন লেখো।" }, 400);
        }

        const language = body.language === "en" ? "en" : "bn";
        let passages = Array.isArray(body.passages) ? body.passages.slice(0, 4) : [];
        if (passages.length === 0) {
          const hits = await searchPhysicsIndex(cleanQuery, 3);
          passages = hits.map((h) => ({
            id: h.chunk.id,
            title: `${h.chunk.chapterTitleBn} (পৃষ্ঠা ${h.chunk.bookPage})`,
            source: `NCTB পদার্থবিজ্ঞান ২০২৬, অধ্যায় ${h.chunk.chapterNumber}, পৃষ্ঠা ${h.chunk.bookPage}`,
            text: h.chunk.text,
          }));
        }

        const cacheKey = `${isDemo ? "demo:" : ""}tutor:${language}:${cleanQuery.toLowerCase()}:${passages.map((p) => p.id).join(",")}`;
        if (CACHE.has(cacheKey)) {
          const cached = CACHE.get(cacheKey);
          recordAudit({ route: "/tutor", modelUsed: cached.model, status: 200, latencyMs: Date.now() - t0, cacheHit: true, piiStrippedCount: piiCount });
          return jsonResponse(request, { ...cached, cached: true });
        }

        const contextBlock = passages
          .map((p, i) => `[${i + 1}] ${p.title} (${p.source}): ${stripPiiAndValidate(p.text || "", 1200).clean}`)
          .join("\n\n");

        const prompt =
          language === "bn"
            ? `তুমি Learnescape-এর একজন বন্ধুত্বপূর্ণ AI শিক্ষক। নিচের পাঠ্যবইয়ের তথ্য ব্যবহার করে শিক্ষার্থীর প্রশ্নের সহজ ও নির্ভুল উত্তর দাও এবং উত্তরের শেষে অধ্যায় ও পৃষ্ঠা নম্বর উল্লেখ করো। প্রতিটি গাণিতিক সূত্র $...$ বা $$...$$ (LaTeX) দিয়ে লেখো। কখনো em-dash ব্যবহার করবে না।\n\nপ্রশ্ন: ${cleanQuery}\n\nপাঠ্যবইয়ের উৎস:\n${contextBlock}`
            : `You are Learnescape's concise AI Teacher. Answer strictly from the verified curriculum passages below and cite the exact chapter and page number. Format math with $...$ or $$...$$. Never use em-dashes.\n\nQuestion: ${cleanQuery}\n\nCurriculum Passages:\n${contextBlock}`;

        const out = await callGeminiStable(apiKey, [{ text: prompt }], { temperature: 0.25, maxOutputTokens: 600 });
        const payload = { mode: "server", answer: out.text, model: out.modelUsed, cached: false };
        CACHE.set(cacheKey, payload);
        recordAudit({ route: "/tutor", modelUsed: out.modelUsed, status: 200, latencyMs: Date.now() - t0, cacheHit: false, piiStrippedCount: piiCount });
        return jsonResponse(request, payload);
      }

      // 2. /ocr-page
      if (path === "/ocr-page") {
        const { clean: fileName, piiCount } = stripPiiAndValidate(String(body.fileName || "page.png"), 120);
        const { clean: rawExtra } = stripPiiAndValidate(String(body.rawText || ""), 3000);
        const img = parseBase64Image(body.imageBase64);
        const language = body.language === "en" ? "en" : "bn";

        const prompt =
          language === "bn"
            ? `এই বাংলাদেশি পাঠ্যবইয়ের পৃষ্ঠা (${fileName}) থেকে সম্পূর্ণ পাঠ্য নির্ভুল Unicode বাংলা ও ইংরেজিতে বের করো। বিজয় ফন্টের ভাঙা অক্ষর থাকলে তা পরিষ্কার Unicode বাংলায় রূপান্তর করো এবং সব গণিত ও পদার্থবিজ্ঞানের সূত্র LaTeX ($...$ বা $$...$$) দিয়ে লেখো।`
            : `Transcribe this textbook page (${fileName}) into clean Unicode Bangla/English with LaTeX formulas ($...$ or $$...$$).`;

        const parts = img ? [{ inline_data: { mime_type: img.mimeType, data: img.data } }, { text: prompt }] : [{ text: `${prompt}\n${rawExtra}` }];
        const out = await callGeminiStable(apiKey, parts, { temperature: 0.1, maxOutputTokens: 1200 });
        recordAudit({ route: "/ocr-page", modelUsed: out.modelUsed, status: 200, latencyMs: Date.now() - t0, cacheHit: false, piiStrippedCount: piiCount });
        return jsonResponse(request, { mode: "server", extractedText: out.text, model: out.modelUsed });
      }

      // 3. /vision-grade
      if (path === "/vision-grade") {
        const steps = Array.isArray(body.stepsText) ? body.stepsText.slice(0, 20) : [];
        let piiTotal = 0;
        const cleanSteps = steps.map((s) => {
          const r = stripPiiAndValidate(String(s || ""), 300);
          piiTotal += r.piiCount;
          return r.clean;
        });
        const { clean: problemTitle, piiCount: p2 } = stripPiiAndValidate(String(body.problemTitle || ""), 200);
        piiTotal += p2;
        const img = parseBase64Image(body.imageBase64);

        const cacheKey = `${isDemo ? "demo:" : ""}vision:${problemTitle}:${cleanSteps.join("|")}`;
        if (!img && CACHE.has(cacheKey)) {
          const cached = CACHE.get(cacheKey);
          return jsonResponse(request, { ...cached, cached: true });
        }

        const prompt = `Review this student's handwritten Khata solution for: "${problemTitle}".\nStudent steps:\n${cleanSteps.map((s, i) => `${i + 1}. ${s}`).join("\n")}\n\nRespond in concise Unicode Bangla (max 4 sentences) using $...$ LaTeX math and NO em-dashes, identifying any sign, formula, or SI unit error.`;
        const parts = img ? [{ inline_data: { mime_type: img.mimeType, data: img.data } }, { text: prompt }] : [{ text: prompt }];
        const out = await callGeminiStable(apiKey, parts, { temperature: 0.2, maxOutputTokens: 500 });
        const payload = { mode: "server", feedback: out.text, model: out.modelUsed, cached: false };
        if (!img || isDemo) CACHE.set(cacheKey, payload);
        recordAudit({ route: "/vision-grade", modelUsed: out.modelUsed, status: 200, latencyMs: Date.now() - t0, cacheHit: false, piiStrippedCount: piiTotal });
        return jsonResponse(request, payload);
      }

      // 4. /cq-grade
      if (path === "/cq-grade") {
        const { clean: stem } = stripPiiAndValidate(String(body.stem || ""), 1200);
        const { clean: partLabel } = stripPiiAndValidate(String(body.partLabel || ""), 80);
        const { clean: qPrompt } = stripPiiAndValidate(String(body.prompt || ""), 600);
        const { clean: studentAnswer, piiCount } = stripPiiAndValidate(String(body.studentAnswer || ""), 1500);
        const { clean: modelAnswer } = stripPiiAndValidate(String(body.modelAnswer || ""), 1500);
        const language = body.language === "en" ? "en" : "bn";

        const prompt =
          language === "bn"
            ? `বাংলাদেশ সৃজনশীল (CQ) মূল্যায়ন করো।\nউদ্দীপক: ${stem}\nঅংশ (${partLabel}): ${qPrompt}\nআদর্শ উত্তর: ${modelAnswer}\nশিক্ষার্থীর উত্তর: ${studentAnswer}\n\n২-৩ বাক্যে গঠনমূলক ফিডব্যাক দাও ($...$ LaTeX সহ, em-dash ছাড়া)।`
            : `Evaluate this CQ part.\nStem: ${stem}\nPart (${partLabel}): ${qPrompt}\nModel: ${modelAnswer}\nStudent: ${studentAnswer}`;
        const out = await callGeminiStable(apiKey, [{ text: prompt }], { temperature: 0.2, maxOutputTokens: 450 });
        recordAudit({ route: "/cq-grade", modelUsed: out.modelUsed, status: 200, latencyMs: Date.now() - t0, cacheHit: false, piiStrippedCount: piiCount });
        return jsonResponse(request, { mode: "server", feedback: out.text, model: out.modelUsed });
      }

      // 5. /validate-answer
      if (path === "/validate-answer") {
        const { clean: qPrompt } = stripPiiAndValidate(String(body.prompt || ""), 600);
        const { clean: studentAnswer, piiCount } = stripPiiAndValidate(String(body.studentAnswer || ""), 400);
        const { clean: expectedKey } = stripPiiAndValidate(String(body.expectedKey || ""), 400);
        const prompt = `Question: ${qPrompt}\nExpected: ${expectedKey}\nStudent: ${studentAnswer}\nReturn JSON only: {"correct": true|false, "feedback": "1 sentence"}`;
        const out = await callGeminiStable(apiKey, [{ text: prompt }], { temperature: 0.0, maxOutputTokens: 160 });
        recordAudit({ route: "/validate-answer", modelUsed: out.modelUsed, status: 200, latencyMs: Date.now() - t0, cacheHit: false, piiStrippedCount: piiCount });
        try {
          const parsed = JSON.parse(out.text.replace(/```json|```/g, "").trim());
          return jsonResponse(request, { mode: "server", correct: Boolean(parsed.correct), feedback: parsed.feedback || "" });
        } catch {
          return jsonResponse(request, { mode: "server", correct: out.text.toLowerCase().includes("true"), feedback: out.text });
        }
      }

      return jsonResponse(request, { error: "Unknown route: " + path }, 404);
    } catch (err) {
      recordAudit({ route: path, modelUsed: "none", status: 502, latencyMs: Date.now() - t0, cacheHit: false, piiStrippedCount: 0 });
      return jsonResponse(request, { error: String(err), friendlyBn: FRIENDLY_BUSY_BN }, 502);
    }
  },
};
