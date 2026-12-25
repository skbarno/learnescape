/**
 * Bangla Voice Guide Engine ("সাথী / Sathi").
 * Hybrid audio pipeline:
 * 1) Plays pre-bundled Human Native Gemini WAV clips from /audio/sathi/ instantaneously (0ms, 0 API quota).
 * 2) Streams dynamic Bangla/English speech via Worker /tts, inspecting X-TTS-Engine so native
 *    browser neural voices (e.g. Microsoft Nabanita / Google বাংলা) beat robotic gtx-fallback when available.
 * 3) Automatically unlocks & sticks a shared HTMLAudioElement on user interaction so inside-app
 *    and 3D game voice cues never stay silent.
 */

export interface VoiceGuideLine {
  id: string;
  speakerBn: string;
  speakerEn: string;
  textBn: string;
  textEn: string;
  bookRefBn?: string;
  bookRefEn?: string;
}

export interface VoiceSettings {
  muted: boolean;
  rate: number; // 0.85 | 1.0 | 1.15
  volume: number; // 0..1
}

export interface VoiceStatusDetail {
  status: "speaking" | "ended" | "autoplay_blocked" | "unavailable";
  engine?: string;
  messageBn?: string;
  messageEn?: string;
}

export const VOICE_STATUS_EVENT = "learnescape:voice-status";
const VOICE_SETTINGS_KEY = "learnescape_voice_settings_v1";
const WORKER_BASE =
  (typeof process !== "undefined" && process.env.NEXT_PUBLIC_API_BASE) ||
  "https://learnescape-gemini-proxy.nexmentglobal.workers.dev";

// Pre-generated real Human Native Gemini Audio clips stored locally in public/audio/sathi/
const STATIC_SATHI_AUDIO: Record<string, string> = {
  "হ্যালো! আমি সাথী। নিচের যেকোনো প্রশ্ন সমাধান করো, ভুল করলে আমি ধাপে ধাপে বুঝিয়ে দেব।":
    "/audio/sathi/home_try.wav",
  "হ্যালো! আমি সাথী, তোমার বাংলা গাইড। এই বাটনে ক্লিক করলেই সরাসরি তোমার শ্রেণির ৩ডি এস্কেপ গেম শুরু হয়ে যাবে। চাইলে উপরে থেকে শ্রেণিও বদলাতে পারবে।":
    "/audio/sathi/tour_1.wav",
  "স্কুল ছুটির পর বিজ্ঞান ল্যাবের স্বয়ংক্রিয় তালা আটকে গেছে! আমি সাথী বলছি। বের হতে হলে ৬টি ল্যাব স্টেশনের ধাঁধা সমাধান করে ৬ সংখ্যার নিরাপত্তা কোড সংগ্রহ করতে হবে। প্রথমে সামনের সবুজ তীর অনুসরণ করে হোয়াইটবোর্ডের কাছে যাও!":
    "/audio/sathi/lab_intro.wav",
};

const SILENT_WAV_DATA_URI =
  "data:audio/wav;base64,UklGRigAAABXQVZFZm10IBIAAAABAAEARKwAAIhYAQACABAAAABkYXRhAgAAAAEA";

interface PendingSpeech {
  text: string;
  language: "bn" | "en";
  settings: VoiceSettings;
  onStart?: () => void;
  onEnd?: () => void;
}

interface CachedBlobAudio {
  url: string;
  engine: string;
}

let activeAudioEl: HTMLAudioElement | null = null;
let currentPlayToken = 0;
let pendingBlockedSpeech: PendingSpeech | null = null;
let gestureListenerInstalled = false;
let lastStartedKey = "";
let lastStartedAt = 0;
const BLOB_AUDIO_CACHE = new Map<string, CachedBlobAudio>();

function getOrCreateAudio(): HTMLAudioElement | null {
  if (typeof window === "undefined") return null;
  if (!activeAudioEl) {
    activeAudioEl = new Audio();
  }
  return activeAudioEl;
}

function primeAudioSynchronously(): void {
  try {
    const el = getOrCreateAudio();
    if (el && el.paused && !el.src) {
      el.src = SILENT_WAV_DATA_URI;
      el.volume = 0;
      const p = el.play();
      if (p && typeof p.then === "function") {
        p.then(() => {
          if (el.src && el.src.startsWith("data:audio/wav")) {
            el.pause();
            el.removeAttribute("src");
          }
        }).catch(() => {});
      }
    }
  } catch {
    // ignore
  }
}

function onFirstUserGesture() {
  if (typeof window === "undefined") return;

  if (pendingBlockedSpeech) {
    const req = pendingBlockedSpeech;
    pendingBlockedSpeech = null;
    speakGuideLine(req.text, req.language, req.settings, req.onStart, req.onEnd);
    return;
  }

  primeAudioSynchronously();
}

export function ensureAudioUnlockListeners(): void {
  if (typeof window === "undefined" || gestureListenerInstalled) return;
  gestureListenerInstalled = true;
  const handler = () => onFirstUserGesture();
  window.addEventListener("pointerdown", handler, { capture: true, passive: true });
  window.addEventListener("keydown", handler, { capture: true, passive: true });
  window.addEventListener("click", handler, { capture: true, passive: true });
}

if (typeof window !== "undefined") {
  ensureAudioUnlockListeners();
}

function emitVoiceStatus(detail: VoiceStatusDetail) {
  if (typeof window === "undefined") return;
  try {
    window.dispatchEvent(new CustomEvent<VoiceStatusDetail>(VOICE_STATUS_EVENT, { detail }));
  } catch {
    // ignore
  }
}

export function loadVoiceSettings(): VoiceSettings {
  if (typeof window === "undefined") return { muted: false, rate: 1.0, volume: 0.9 };
  try {
    const raw = localStorage.getItem(VOICE_SETTINGS_KEY);
    if (raw) {
      const parsed = JSON.parse(raw);
      return {
        muted: Boolean(parsed.muted),
        rate: typeof parsed.rate === "number" ? parsed.rate : 1.0,
        volume: typeof parsed.volume === "number" ? parsed.volume : 0.9,
      };
    }
  } catch {
    // ignore storage errors
  }
  return { muted: false, rate: 1.0, volume: 0.9 };
}

export function saveVoiceSettings(next: VoiceSettings): void {
  if (typeof window === "undefined") return;
  try {
    localStorage.setItem(VOICE_SETTINGS_KEY, JSON.stringify(next));
  } catch {
    // ignore
  }
}

function splitIntoSpeechChunks(rawText: string, maxLen = 460): string[] {
  const clean = rawText
    .replace(/\$+/g, "")
    .replace(/\\text\{([^}]+)\}/g, "$1")
    .replace(/\\frac\{([^}]+)\}\{([^}]+)\}/g, "$1 বাই $2")
    .replace(/\\([a-zA-Z]+)/g, "$1")
    .replace(/\s*·\s*/g, ", ")
    .replace(/\s+/g, " ")
    .trim();

  if (!clean) return [];
  if (clean.length <= maxLen) return [clean];

  const sentences = clean
    .split(/(?<=[।.!?])\s+/)
    .map((s) => s.trim())
    .filter(Boolean);

  const chunks: string[] = [];
  let buf = "";

  for (const s of sentences) {
    if (s.length > maxLen) {
      if (buf) {
        chunks.push(buf);
        buf = "";
      }
      const words = s.split(" ");
      for (const w of words) {
        if ((buf + " " + w).trim().length > maxLen) {
          if (buf) chunks.push(buf.trim());
          buf = w;
        } else {
          buf = (buf + " " + w).trim();
        }
      }
      if (buf) {
        chunks.push(buf.trim());
        buf = "";
      }
    } else if ((buf + " " + s).trim().length <= maxLen) {
      buf = (buf + " " + s).trim();
    } else {
      if (buf) chunks.push(buf.trim());
      buf = s;
    }
  }
  if (buf) chunks.push(buf.trim());
  return chunks;
}

function findBestSpeechVoice(voices: SpeechSynthesisVoice[], language: "bn" | "en") {
  if (language === "bn") {
    return (
      voices.find((v) => v.lang.toLowerCase() === "bn-bd" && /natural|online|nabanita|pradeep/i.test(v.name)) ||
      voices.find((v) => v.lang.toLowerCase() === "bn-bd") ||
      voices.find((v) => v.lang.toLowerCase().startsWith("bn")) ||
      voices.find((v) => /bengali|bangla|nabanita|pradeep/i.test(v.name)) ||
      null
    );
  }
  return (
    voices.find((v) => v.lang.toLowerCase() === "en-us") ||
    voices.find((v) => v.lang.toLowerCase().startsWith("en")) ||
    null
  );
}

function hasNativeOsVoice(language: "bn" | "en"): boolean {
  if (typeof window === "undefined" || !("speechSynthesis" in window)) return false;
  return Boolean(findBestSpeechVoice(window.speechSynthesis.getVoices(), language));
}

function speakWithWebSpeechFallback(
  text: string,
  language: "bn" | "en",
  settings: VoiceSettings,
  token: number,
  onStart?: () => void,
  onEnd?: () => void
) {
  if (typeof window === "undefined" || !("speechSynthesis" in window)) {
    emitVoiceStatus({
      status: "unavailable",
      messageBn: "এই ব্রাউজারে অডিও প্লে করা সম্ভব হয়নি। নিচের ক্যাপশন পড়ো।",
      messageEn: "Voice audio is unavailable on this browser. Please follow captions below.",
    });
    onEnd?.();
    return;
  }

  const runWithVoices = (voices: SpeechSynthesisVoice[]) => {
    if (token !== currentPlayToken) return;
    const chosenVoice = findBestSpeechVoice(voices, language);
    if (language === "bn" && !chosenVoice) {
      emitVoiceStatus({
        status: "unavailable",
        messageBn:
          "এই মুহূর্তে সরাসরি বাংলা অডিও চালানো সম্ভব হয়নি। নিচের বাংলা ক্যাপশন পড়ো অথবা Microsoft Edge ব্যবহার করো।",
        messageEn:
          "Bangla voice audio is temporarily unavailable on this browser. Follow captions below.",
      });
      onEnd?.();
      return;
    }

    try {
      window.speechSynthesis.cancel();
      const utterance = new SpeechSynthesisUtterance(text);
      if (chosenVoice) {
        utterance.voice = chosenVoice;
        utterance.lang = chosenVoice.lang;
      } else {
        utterance.lang = "en-US";
      }
      utterance.rate = Math.min(1.4, Math.max(0.75, settings.rate));
      utterance.volume = Math.min(1, Math.max(0, settings.volume));
      utterance.pitch = 1.03;

      utterance.onstart = () => {
        if (token !== currentPlayToken) return;
        emitVoiceStatus({ status: "speaking", engine: chosenVoice?.name || "speech-synthesis" });
        onStart?.();
      };
      utterance.onend = () => {
        if (token !== currentPlayToken) return;
        emitVoiceStatus({ status: "ended" });
        onEnd?.();
      };
      utterance.onerror = () => {
        if (token !== currentPlayToken) return;
        emitVoiceStatus({ status: "ended" });
        onEnd?.();
      };

      window.speechSynthesis.speak(utterance);
    } catch {
      onEnd?.();
    }
  };

  const initialVoices = window.speechSynthesis.getVoices();
  if (initialVoices.length > 0) {
    runWithVoices(initialVoices);
    return;
  }

  let resolved = false;
  const finishVoices = () => {
    if (resolved) return;
    resolved = true;
    window.speechSynthesis.removeEventListener?.("voiceschanged", finishVoices);
    runWithVoices(window.speechSynthesis.getVoices());
  };
  window.speechSynthesis.addEventListener?.("voiceschanged", finishVoices);
  setTimeout(finishVoices, 450);
}

export function stopVoiceSpeech(): void {
  currentPlayToken += 1;
  pendingBlockedSpeech = null;
  lastStartedKey = "";
  lastStartedAt = 0;
  if (typeof window === "undefined") return;
  try {
    if (activeAudioEl) {
      activeAudioEl.onended = null;
      activeAudioEl.onerror = null;
      activeAudioEl.onplay = null;
      activeAudioEl.pause();
      activeAudioEl.removeAttribute("src");
    }
  } catch {
    // ignore
  }
  try {
    if ("speechSynthesis" in window) {
      window.speechSynthesis.cancel();
    }
  } catch {
    // ignore
  }
  emitVoiceStatus({ status: "ended" });
}

/**
 * Speaks a line cleanly in Bangla or English:
 * Checks pre-bundled static Gemini WAVs -> Worker /tts Gemini Neural Audio -> OS Neural Voice -> safe fallback.
 */
export function speakGuideLine(
  text: string,
  language: "bn" | "en",
  settings: VoiceSettings,
  onStart?: () => void,
  onEnd?: () => void
): () => void {
  if (typeof window === "undefined" || settings.muted) {
    onEnd?.();
    return () => {};
  }

  ensureAudioUnlockListeners();

  const dedupKey = `${language}:${text}`;
  const now = Date.now();
  if (lastStartedKey === dedupKey && now - lastStartedAt < 350) {
    return () => {};
  }

  stopVoiceSpeech();
  lastStartedKey = dedupKey;
  lastStartedAt = now;

  const token = ++currentPlayToken;
  const normalized = text.trim();
  const staticClipUrl = language === "bn" ? STATIC_SATHI_AUDIO[normalized] : undefined;
  const chunks = staticClipUrl ? [normalized] : splitIntoSpeechChunks(text);
  if (chunks.length === 0) {
    onEnd?.();
    return () => {};
  }

  // Synchronously prime audio player during click/tap BEFORE async fetch
  primeAudioSynchronously();

  const playAudioUrl = (
    srcUrl: string,
    engineName: string,
    onDone: () => void,
    onErr: () => void
  ) => {
    if (token !== currentPlayToken) return;
    const audio = getOrCreateAudio();
    if (!audio) {
      onErr();
      return;
    }

    audio.onplay = () => {
      if (token !== currentPlayToken) return;
      emitVoiceStatus({ status: "speaking", engine: engineName });
      onStart?.();
    };
    audio.onended = () => {
      if (token !== currentPlayToken) return;
      onDone();
    };
    audio.onerror = () => {
      if (token !== currentPlayToken) return;
      onErr();
    };

    audio.src = srcUrl;
    audio.playbackRate = Math.min(1.4, Math.max(0.75, settings.rate));
    audio.volume = Math.min(1, Math.max(0, settings.volume));

    const playPromise = audio.play();
    if (playPromise && typeof playPromise.catch === "function") {
      playPromise.catch((err) => {
        if (token !== currentPlayToken) return;
        const name = String(err?.name || "");
        if (name === "NotAllowedError") {
          pendingBlockedSpeech = { text, language, settings, onStart, onEnd };
          emitVoiceStatus({
            status: "autoplay_blocked",
            messageBn: "সাথীর কণ্ঠ শুনতে স্ক্রিনে বা 'শোনাও' বাটনে একবার ক্লিক করো।",
            messageEn: "Click anywhere or press Sound On to start Sathi's voice.",
          });
          onEnd?.();
          return;
        }
        onErr();
      });
    }
  };

  let chunkIdx = 0;

  const playNextChunk = async () => {
    if (token !== currentPlayToken) return;
    if (chunkIdx >= chunks.length) {
      emitVoiceStatus({ status: "ended" });
      onEnd?.();
      return;
    }

    // 1. Static Pre-Bundled Human Native Gemini WAV
    if (staticClipUrl && chunkIdx === 0) {
      playAudioUrl(
        staticClipUrl,
        "gemini-static-hq",
        () => {
          emitVoiceStatus({ status: "ended" });
          onEnd?.();
        },
        () => {
          // Fallback cleanly to Worker if static clip fails
          speakWithWebSpeechFallback(text, language, settings, token, onStart, onEnd);
        }
      );
      return;
    }

    // 2. Dynamic Worker /tts Fetch + Engine Inspection + In-Memory Blob Cache
    const chunk = chunks[chunkIdx];
    const cacheKey = `${language}:${chunk}`;
    const cached = BLOB_AUDIO_CACHE.get(cacheKey);
    if (cached) {
      playAudioUrl(
        cached.url,
        cached.engine,
        () => {
          chunkIdx += 1;
          playNextChunk();
        },
        () => speakWithWebSpeechFallback(text, language, settings, token, onStart, onEnd)
      );
      return;
    }

    try {
      const ttsUrl = `${WORKER_BASE}/tts?v=2&lang=${language}&text=${encodeURIComponent(chunk)}`;
      const res = await fetch(ttsUrl, { signal: AbortSignal.timeout(14_000) });
      if (token !== currentPlayToken) return;

      if (!res.ok) {
        speakWithWebSpeechFallback(text, language, settings, token, onStart, onEnd);
        return;
      }

      const engine = res.headers.get("X-TTS-Engine") || "worker-tts";
      // If Gemini TTS quota exhausted and fell back to Google Translate, prefer crisp native OS Neural voice if installed (Edge/Android)
      if (engine === "gtx-fallback" && hasNativeOsVoice(language)) {
        speakWithWebSpeechFallback(text, language, settings, token, onStart, onEnd);
        return;
      }

      const blob = await res.blob();
      if (token !== currentPlayToken) return;
      const blobUrl = URL.createObjectURL(blob);
      BLOB_AUDIO_CACHE.set(cacheKey, { url: blobUrl, engine });

      playAudioUrl(
        blobUrl,
        engine,
        () => {
          chunkIdx += 1;
          playNextChunk();
        },
        () => speakWithWebSpeechFallback(text, language, settings, token, onStart, onEnd)
      );
    } catch {
      if (token !== currentPlayToken) return;
      speakWithWebSpeechFallback(text, language, settings, token, onStart, onEnd);
    }
  };

  void playNextChunk();

  return () => {
    if (token === currentPlayToken) {
      stopVoiceSpeech();
    }
  };
}
