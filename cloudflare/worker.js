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
const MAX_BODY_BYTES = 10_500_000;
const REQUEST_TIMEOUT_MS = 14_000;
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
    ALLOWED_ORIGINS.includes(origin) ||
    origin.startsWith("http://localhost:") ||
    origin.startsWith("http://127.0.0.1:") ||
    /^https:\/\/learnescape--[a-z0-9-]+\.web\.app$/i.test(origin)
      ? origin
      : "https://learnescape.web.app";

  return {
    "Access-Control-Allow-Origin": allowed,
    "Access-Control-Allow-Methods": "GET, POST, OPTIONS",
    "Access-Control-Allow-Headers": "Content-Type, Authorization, X-Learnescape-User, X-Learnescape-Demo",
    "Access-Control-Expose-Headers": "X-TTS-Engine, X-TTS-Errors",
    "Access-Control-Max-Age": "86400",
    "Cross-Origin-Resource-Policy": "cross-origin",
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

function parseBase64Media(input, fallbackMime = "image/jpeg") {
  if (!input || typeof input !== "string") return null;
  if (input.startsWith("data:")) {
    const match = input.match(/^data:((?:image\/(?:png|jpeg|webp))|application\/pdf);base64,([A-Za-z0-9+/=\s]+)$/);
    if (!match) return null;
    return { mimeType: match[1], data: match[2].replace(/\s+/g, "") };
  }
  return { mimeType: fallbackMime, data: input.replace(/\s+/g, "") };
}

function parseBase64Image(input) {
  const m = parseBase64Media(input, "image/jpeg");
  return m && m.mimeType.startsWith("image/") ? m : null;
}

function parseJsonBlock(rawText) {
  const cleaned = String(rawText || "")
    .replace(/```json\s*/gi, "")
    .replace(/```\s*/g, "")
    .replace(/\u2014/g, " - ")
    .trim();
  try {
    return JSON.parse(cleaned);
  } catch {
    const start = cleaned.indexOf("{");
    const end = cleaned.lastIndexOf("}");
    if (start >= 0 && end > start) {
      return JSON.parse(cleaned.slice(start, end + 1));
    }
    throw new Error("Invalid JSON from model");
  }
}

function recordAudit(entry) {
  AUDIT_LOGS.unshift({
    ts: new Date().toISOString(),
    ...entry,
  });
  if (AUDIT_LOGS.length > 50) AUDIT_LOGS.length = 50;
}

const FALLBACK_TTS_MODELS = [
  "gemini-2.5-flash-preview-tts",
  "gemini-2.5-pro-preview-tts",
];
let cachedTtsModels = null;
let cachedTtsModelsAt = 0;

async function discoverTtsModels(apiKey) {
  const now = Date.now();
  if (cachedTtsModels && now - cachedTtsModelsAt < 1_800_000) {
    return cachedTtsModels.filter((m) => !DEAD_MODELS.has(m));
  }
  try {
    const url = `https://generativelanguage.googleapis.com/v1beta/models?key=${encodeURIComponent(apiKey)}`;
    const res = await fetch(url, { signal: AbortSignal.timeout(7000) });
    if (!res.ok) return FALLBACK_TTS_MODELS.filter((m) => !DEAD_MODELS.has(m));
    const data = await res.json();
    const names = (data.models || [])
      .filter((m) => (m.supportedGenerationMethods || []).includes("generateContent"))
      .map((m) => String(m.name || "").replace(/^models\//, ""))
      .filter((n) => n.includes("tts") && !DEAD_MODELS.has(n));

    // Prefer fast Flash TTS models first, then Pro TTS
    const ordered = [
      ...names.filter((n) => n.includes("flash")),
      ...names.filter((n) => !n.includes("flash")),
    ];
    cachedTtsModels = ordered.length ? ordered : FALLBACK_TTS_MODELS;
    cachedTtsModelsAt = now;
    return cachedTtsModels.filter((m) => !DEAD_MODELS.has(m));
  } catch {
    return FALLBACK_TTS_MODELS.filter((m) => !DEAD_MODELS.has(m));
  }
}

function pcm16Base64ToWav(base64Pcm, sampleRate = 24000) {
  const binStr = atob(base64Pcm);
  const pcmLen = binStr.length;
  const wav = new ArrayBuffer(44 + pcmLen);
  const v = new DataView(wav);
  const writeStr = (off, str) => {
    for (let i = 0; i < str.length; i++) v.setUint8(off + i, str.charCodeAt(i));
  };
  writeStr(0, "RIFF");
  v.setUint32(4, 36 + pcmLen, true);
  writeStr(8, "WAVE");
  writeStr(12, "fmt ");
  v.setUint32(16, 16, true);
  v.setUint16(20, 1, true);
  v.setUint16(22, 1, true);
  v.setUint32(24, sampleRate, true);
  v.setUint32(28, sampleRate * 2, true);
  v.setUint16(32, 2, true);
  v.setUint16(34, 16, true);
  writeStr(36, "data");
  v.setUint32(40, pcmLen, true);
  const outU8 = new Uint8Array(wav, 44);
  for (let i = 0; i < pcmLen; i++) outU8[i] = binStr.charCodeAt(i);
  return wav;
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

async function callGeminiStable(
  apiKey,
  parts,
  { temperature = 0.2, maxOutputTokens = 700, timeoutMs = REQUEST_TIMEOUT_MS, jsonMode = false, preferFullFlash = false } = {}
) {
  const candidates = await discoverStableModels(apiKey);
  const baseList = candidates.length ? candidates : FALLBACK_STABLE_MODELS;
  const ordered = preferFullFlash
    ? [...baseList.filter((m) => m.includes("flash-latest") && !m.includes("lite")), ...baseList.filter((m) => !m.includes("flash-latest") || m.includes("lite"))]
    : baseList;
  const modelsToTry = Array.from(new Set(ordered)).slice(0, 2); // primary + 1 retry
  const attempts = [];

  for (const model of modelsToTry) {
    const url = `https://generativelanguage.googleapis.com/v1beta/models/${model}:generateContent?key=${encodeURIComponent(apiKey)}`;
    const genCfg = { temperature, maxOutputTokens };
    if (jsonMode) genCfg.responseMimeType = "application/json";
    try {
      const res = await fetch(url, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        signal: AbortSignal.timeout(timeoutMs),
        body: JSON.stringify({
          contents: [{ role: "user", parts }],
          generationConfig: genCfg,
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
      const ttsModels = apiKey ? await discoverTtsModels(apiKey) : FALLBACK_TTS_MODELS;
      return jsonResponse(request, {
        status: "ok",
        proxy: "cloudflare-worker",
        model: models[0] || FALLBACK_STABLE_MODELS[0],
        stableModels: models,
        ttsModels,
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
      const ttsModels = await discoverTtsModels(apiKey);
      return jsonResponse(request, { count: models.length, stableModels: models, ttsModels });
    }

    if (request.method === "GET" && path === "/audit-logs") {
      return jsonResponse(request, {
        daily: dailyCounter,
        rateLimits: { ipPerMin: RATE_LIMIT_IP_PER_MIN, userPerMin: RATE_LIMIT_USER_PER_MIN, dailyCap: DAILY_REQUEST_CAP },
        recentEvents: AUDIT_LOGS,
      });
    }

    if (request.method === "GET" && path === "/tts") {
      const { clean, injectionBlocked } = stripPiiAndValidate(url.searchParams.get("text") || "", 520);
      const lang = url.searchParams.get("lang") === "en" ? "en" : "bn";
      if (!clean || injectionBlocked) {
        return jsonResponse(request, { error: "Invalid text for TTS" }, 400);
      }

      const cacheKey = `tts:v2:${lang}:${clean}`;
      if (CACHE.has(cacheKey)) {
        const cached = CACHE.get(cacheKey);
        return new Response(cached.bytes, {
          status: 200,
          headers: {
            "Content-Type": cached.contentType,
            "Cache-Control": "public, max-age=86400",
            "X-TTS-Engine": cached.engine || "cache",
            ...getCorsHeaders(request),
          },
        });
      }

      const edgeCache = typeof caches !== "undefined" ? caches.default : null;
      const edgeCacheReq = new Request(`https://learnescape-tts-cache.internal/${encodeURIComponent(cacheKey)}`);
      if (edgeCache) {
        try {
          const hit = await edgeCache.match(edgeCacheReq);
          if (hit) {
            const buf = await hit.arrayBuffer();
            const ct = hit.headers.get("Content-Type") || "audio/wav";
            const eng = hit.headers.get("X-TTS-Engine") || "edge-cache";
            return new Response(buf, {
              status: 200,
              headers: {
                "Content-Type": ct,
                "Cache-Control": "public, max-age=86400",
                "X-TTS-Engine": eng,
                ...getCorsHeaders(request),
              },
            });
          }
        } catch {}
      }

      // PRIMARY: Natural Expressive AI Voice via Gemini Native Audio TTS (try ALL discovered TTS models)
      const ttsErrors = [];
      if (apiKey) {
        const ttsModels = await discoverTtsModels(apiKey);
        for (const model of ttsModels.slice(0, 6)) {
          try {
            const gUrl = `https://generativelanguage.googleapis.com/v1beta/models/${model}:generateContent?key=${encodeURIComponent(apiKey)}`;
            const gRes = await fetch(gUrl, {
              method: "POST",
              headers: { "Content-Type": "application/json" },
              signal: AbortSignal.timeout(12_000),
              body: JSON.stringify({
                contents: [{ role: "user", parts: [{ text: clean }] }],
                generationConfig: {
                  responseModalities: ["AUDIO"],
                  speechConfig: {
                    voiceConfig: {
                      prebuiltVoiceConfig: { voiceName: "Aoede" },
                    },
                  },
                },
              }),
            });

            if (!gRes.ok) {
              if (gRes.status === 404) DEAD_MODELS.add(model);
              ttsErrors.push(`${model}:${gRes.status}`);
              continue;
            }

            const gData = await gRes.json();
            const audioPart = (gData?.candidates?.[0]?.content?.parts || []).find((p) => p.inlineData?.data);
            if (audioPart?.inlineData?.data) {
              const rateMatch = String(audioPart.inlineData.mimeType || "").match(/rate=(\d+)/i);
              const sampleRate = rateMatch ? Number(rateMatch[1]) : 24000;
              const wav = pcm16Base64ToWav(audioPart.inlineData.data, sampleRate);
              if (CACHE.size > 120) CACHE.clear();
              CACHE.set(cacheKey, { bytes: wav, contentType: "audio/wav", engine: model });
              if (edgeCache) {
                try {
                  await edgeCache.put(
                    edgeCacheReq,
                    new Response(wav.slice(0), {
                      headers: {
                        "Content-Type": "audio/wav",
                        "Cache-Control": "public, max-age=86400",
                        "X-TTS-Engine": model,
                      },
                    })
                  );
                } catch {}
              }
              return new Response(wav, {
                status: 200,
                headers: {
                  "Content-Type": "audio/wav",
                  "Cache-Control": "public, max-age=86400",
                  "X-TTS-Engine": model,
                  ...getCorsHeaders(request),
                },
              });
            }
            ttsErrors.push(`${model}:empty`);
          } catch {
            ttsErrors.push(`${model}:err`);
          }
        }
      }

      // Emergency fallback only if Gemini TTS is temporarily rate-limited/unavailable
      try {
        const ttsUrl = `https://translate.googleapis.com/translate_tts?ie=UTF-8&client=gtx&tl=${lang === "bn" ? "bn" : "en"}&q=${encodeURIComponent(clean.slice(0, 190))}`;
        const ttsRes = await fetch(ttsUrl, {
          headers: { "User-Agent": "Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36" },
          signal: AbortSignal.timeout(5000),
        });
        if (ttsRes.ok) {
          const buf = await ttsRes.arrayBuffer();
          if (buf.byteLength > 256) {
            return new Response(buf, {
              status: 200,
              headers: {
                "Content-Type": "audio/mpeg",
                "Cache-Control": "no-store",
                "X-TTS-Engine": "gtx-fallback",
                "X-TTS-Errors": ttsErrors.join(","),
                ...getCorsHeaders(request),
              },
            });
          }
        }
      } catch {}

      return jsonResponse(request, { error: "TTS audio unavailable" }, 502);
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

      // 6. /analyze-upload : Real PDF / book-page concept extraction & factual notes
      if (path === "/analyze-upload") {
        const { clean: fileName, piiCount } = stripPiiAndValidate(String(body.fileName || "document.pdf"), 140);
        const { clean: userNote } = stripPiiAndValidate(String(body.userNote || ""), 400);
        const { clean: rawText } = stripPiiAndValidate(String(body.rawText || ""), 8000);
        const media = parseBase64Media(body.fileBase64, body.mimeType || "application/pdf");

        const instruction = `You are Learnescape's Document Analyzer. Read the ENTIRE uploaded document or study note carefully.
CRITICAL RULE: Base everything ONLY on what is actually inside this uploaded file (${fileName}) and note ("${userNote}"). NEVER default to Physics or circuits unless the file itself is about them.
Extract the real document title, real subject/category, 3 to 5 specific core topics/concepts found inside it, pick the matching 3D world theme ("science_complex" for physics/chem/tech/engineering, "eco_city" for bio/nature/health/society, "ancient_library" for docs/ids/history/math/language/exams), and write 250 to 450 words of concrete factual extractedNotes (names, rules, definitions, key numbers, dates, concepts from this exact document) so quiz questions can be built directly from it.
Return STRICT JSON only (no em-dashes):
{"titleBn":"...","titleEn":"...","subjectBn":"...","subjectEn":"...","detectedConcepts":["concept 1","concept 2","concept 3"],"extractedNotes":"...","worldTheme":"science_complex"}`;

        const parts = media
          ? [{ inline_data: { mime_type: media.mimeType, data: media.data } }, { text: instruction }]
          : [{ text: `${instruction}\n\nDocument text:\n${rawText}` }];

        const out = await callGeminiStable(apiKey, parts, {
          temperature: 0.2,
          maxOutputTokens: 1600,
          timeoutMs: 24_000,
          jsonMode: true,
          preferFullFlash: true,
        });
        const parsed = parseJsonBlock(out.text);
        recordAudit({ route: "/analyze-upload", modelUsed: out.modelUsed, status: 200, latencyMs: Date.now() - t0, cacheHit: false, piiStrippedCount: piiCount });
        return jsonResponse(request, { mode: "server", model: out.modelUsed, analysis: parsed });
      }

      // 7. /generate-game : Dynamic 5-station custom 3D escape game from any uploaded PDF or chatbot prompt
      if (path === "/generate-game") {
        const { clean: topic, piiCount } = stripPiiAndValidate(String(body.topic || body.prompt || ""), 600);
        const { clean: sourceFileName } = stripPiiAndValidate(String(body.sourceFileName || ""), 160);
        const { clean: extractedNotes } = stripPiiAndValidate(String(body.extractedNotes || ""), 7500);
        const media = parseBase64Media(body.fileBase64, body.mimeType || "application/pdf");

        const instruction = `You are Learnescape's AI Escape Game Designer. Design a BRAND-NEW, 100% original 5-station 3D escape game grounded STRICTLY in the student's topic/document below.
CRITICAL RULE:
- NEVER output generic Physics resistor or vernier caliper questions unless the document/topic is specifically about those!
- Every single question across ALL 5 stations MUST test facts, concepts, formulas, applications, or details directly from THIS document/topic.
- Write clear, natural Unicode Bangla (simple friendly "তুমি" tone for students) AND accurate English for every field. Format any math inside $...$ LaTeX. NEVER use em-dashes.
- Select worldTheme ("science_complex" | "ancient_library" | "eco_city") matching the subject.

Student Request / Topic: ${topic}
Source File Name: ${sourceFileName || "Prompt Builder"}
Extracted Study Material:
${extractedNotes || "(Read from attached PDF/image directly.)"}

Return STRICT JSON matching this exact structure:
{
  "titleBn": "আকর্ষণীয় গেম শিরোনাম (বাংলায়)",
  "titleEn": "Engaging Game Title (English)",
  "subjectBn": "বিষয় বা ক্যাটাগরি",
  "subjectEn": "Subject or Category",
  "worldTheme": "science_complex",
  "storyIntroBn": "সাথীর ২ বাক্যের বন্ধুত্বপূর্ণ বাংলা মিশন গল্প (কেন এই টপিকটি জয় করে বের হতে হবে)",
  "storyIntroEn": "Friendly 2-sentence Sathi mission intro in English",
  "citationsBn": ["উৎস ও অংশের উল্লেখ"],
  "citationsEn": ["Source citation"],
  "stations": [
    {
      "stationNumber": 1,
      "kind": "mcq",
      "titleBn": "স্টেশন ১: ...",
      "titleEn": "Station 1: ...",
      "objectiveBn": "১ লাইনের লক্ষ্য",
      "objectiveEn": "1-line objective",
      "hintBn": "সহজ হিন্ট",
      "hintEn": "Helpful hint",
      "sourceCitationBn": "উৎস: ...",
      "sourceCitationEn": "Source: ...",
      "questionBn": "মৌলিক ধারণা ভিত্তিক বহুনির্বাচনি প্রশ্ন",
      "questionEn": "Conceptual MCQ question",
      "options": [
        {"textBn": "সঠিক উত্তর বা যেকোনো অবস্থান", "textEn": "...", "isCorrect": false},
        {"textBn": "...", "textEn": "...", "isCorrect": true},
        {"textBn": "...", "textEn": "...", "isCorrect": false},
        {"textBn": "...", "textEn": "...", "isCorrect": false}
      ],
      "explanationBn": "সঠিক কেন তার ব্যাখ্যা",
      "explanationEn": "Explanation why"
    },
    {
      "stationNumber": 2,
      "kind": "short_lock",
      "titleBn": "স্টেশন ২: ...",
      "titleEn": "Station 2: ...",
      "objectiveBn": "...",
      "objectiveEn": "...",
      "hintBn": "...",
      "hintEn": "...",
      "sourceCitationBn": "...",
      "sourceCitationEn": "...",
      "promptBn": "সংক্ষিপ্ত লিখিত উত্তর বা সংখ্যায় উত্তর দেওয়ার প্রশ্ন (উত্তরটি ১-৩ শব্দ বা একটি সংখ্যা হতে হবে)",
      "promptEn": "Short fill-in or numeric lock prompt (1-3 words or single number)",
      "acceptedAnswers": ["exact answer 1", "alt answer"],
      "explanationBn": "...",
      "explanationEn": "..."
    },
    {
      "stationNumber": 3,
      "kind": "mcq",
      "titleBn": "স্টেশন ৩: ...",
      "titleEn": "Station 3: ...",
      "objectiveBn": "...",
      "objectiveEn": "...",
      "hintBn": "...",
      "hintEn": "...",
      "sourceCitationBn": "...",
      "sourceCitationEn": "...",
      "questionBn": "প্রয়োগ বা বিশ্লেষণমূলক দ্বিতীয় বহুনির্বাচনি প্রশ্ন",
      "questionEn": "Application MCQ question",
      "options": [
        {"textBn": "...", "textEn": "...", "isCorrect": true},
        {"textBn": "...", "textEn": "...", "isCorrect": false},
        {"textBn": "...", "textEn": "...", "isCorrect": false},
        {"textBn": "...", "textEn": "...", "isCorrect": false}
      ],
      "explanationBn": "...",
      "explanationEn": "..."
    },
    {
      "stationNumber": 4,
      "kind": "scenario",
      "titleBn": "স্টেশন ৪: ...",
      "titleEn": "Station 4: ...",
      "objectiveBn": "...",
      "objectiveEn": "...",
      "hintBn": "...",
      "hintEn": "...",
      "sourceCitationBn": "...",
      "sourceCitationEn": "...",
      "questionBn": "বাস্তব ঘটনা বা উদ্দীপক ভিত্তিক সিদ্ধান্তমূলক প্রশ্ন",
      "questionEn": "Practical scenario decision question",
      "options": [
        {"textBn": "...", "textEn": "...", "isCorrect": false},
        {"textBn": "...", "textEn": "...", "isCorrect": false},
        {"textBn": "...", "textEn": "...", "isCorrect": true}
      ],
      "explanationBn": "...",
      "explanationEn": "..."
    },
    {
      "stationNumber": 5,
      "kind": "boss_open",
      "titleBn": "স্টেশন ৫: চূড়ান্ত মূল্যায়ন ও বহির্গমন",
      "titleEn": "Station 5: Final Mastery & Exit",
      "objectiveBn": "সংগৃহীত ৪ সংখ্যার কোড ও মূল প্রশ্নের উত্তর দিয়ে গেম জয় করো",
      "objectiveEn": "Enter the 4-digit code & solve the final synthesis question",
      "hintBn": "...",
      "hintEn": "...",
      "sourceCitationBn": "...",
      "sourceCitationEn": "...",
      "problemBn": "এই বিষয়ের মূল ভাব বা সমস্যা বিশ্লেষণ করে ২-৩ লাইনে উত্তর লেখো (বা খাতার ছবি আপলোড করো)",
      "problemEn": "Write a 2-3 line synthesis answer from this material (or upload notebook photo)",
      "sampleAnswerBn": "আদর্শ উত্তর",
      "sampleAnswerEn": "Model answer",
      "requiredKeywords": ["keyword1", "keyword2"]
    }
  ]
}`;

        const parts = media
          ? [{ inline_data: { mime_type: media.mimeType, data: media.data } }, { text: instruction }]
          : [{ text: instruction }];

        const out = await callGeminiStable(apiKey, parts, {
          temperature: 0.35,
          maxOutputTokens: 3200,
          timeoutMs: 26_000,
          jsonMode: true,
          preferFullFlash: true,
        });
        const generated = parseJsonBlock(out.text);
        recordAudit({ route: "/generate-game", modelUsed: out.modelUsed, status: 200, latencyMs: Date.now() - t0, cacheHit: false, piiStrippedCount: piiCount });
        return jsonResponse(request, { mode: "server", model: out.modelUsed, game: generated });
      }

      return jsonResponse(request, { error: "Unknown route: " + path }, 404);
    } catch (err) {
      recordAudit({ route: path, modelUsed: "none", status: 502, latencyMs: Date.now() - t0, cacheHit: false, piiStrippedCount: 0 });
      return jsonResponse(request, { error: String(err), friendlyBn: FRIENDLY_BUSY_BN }, 502);
    }
  },
};
