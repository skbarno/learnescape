/**
 * Bangla Voice Guide Engine ("সাথী / Sathi").
 * Pre-cached fixed cues + Web Speech API (bn-BD / bn-IN) synthesis with always-on captions,
 * speed/volume/mute controls, and zero-failure fallback on muted or headless devices.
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

const VOICE_SETTINGS_KEY = "learnescape_voice_settings_v1";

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

function playGentleChime(volume: number) {
  if (typeof window === "undefined" || volume <= 0.02) return;
  try {
    const AudioCtx = window.AudioContext || (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext;
    if (!AudioCtx) return;
    const ctx = new AudioCtx();
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    osc.type = "sine";
    osc.frequency.setValueAtTime(523.25, ctx.currentTime); // C5 soft note
    osc.frequency.exponentialRampToValueAtTime(659.25, ctx.currentTime + 0.14); // E5
    gain.gain.setValueAtTime(0.05 * volume, ctx.currentTime);
    gain.gain.exponentialRampToValueAtTime(0.0001, ctx.currentTime + 0.25);
    osc.connect(gain);
    gain.connect(ctx.destination);
    osc.start();
    osc.stop(ctx.currentTime + 0.26);
    setTimeout(() => {
      ctx.close().catch(() => {});
    }, 350);
  } catch {
    // Ignore autoplay restriction or missing WebAudio
  }
}

export function stopVoiceSpeech(): void {
  if (typeof window === "undefined") return;
  try {
    if ("speechSynthesis" in window) {
      window.speechSynthesis.cancel();
    }
  } catch {
    // ignore
  }
}

/**
 * Speaks a line cleanly in Bangla (bn-BD preferred, then bn-IN) or English.
 * Returns a cleanup callback and never throws on browsers without speech voices.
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

  playGentleChime(settings.volume);

  try {
    if (!("speechSynthesis" in window)) {
      onEnd?.();
      return () => {};
    }

    window.speechSynthesis.cancel();
    const utterance = new SpeechSynthesisUtterance(text);
    const voices = window.speechSynthesis.getVoices();
    const targetPrefix = language === "bn" ? "bn" : "en";
    const chosenVoice =
      voices.find((v) => v.lang.toLowerCase() === (language === "bn" ? "bn-bd" : "en-us")) ||
      voices.find((v) => v.lang.toLowerCase().startsWith(targetPrefix));

    if (chosenVoice) {
      utterance.voice = chosenVoice;
      utterance.lang = chosenVoice.lang;
    } else {
      utterance.lang = language === "bn" ? "bn-BD" : "en-US";
    }

    utterance.rate = Math.min(1.4, Math.max(0.75, settings.rate));
    utterance.volume = Math.min(1, Math.max(0, settings.volume));
    utterance.pitch = 1.03;

    utterance.onstart = () => onStart?.();
    utterance.onend = () => onEnd?.();
    utterance.onerror = () => onEnd?.();

    window.speechSynthesis.speak(utterance);
  } catch {
    onEnd?.();
  }

  return () => {
    stopVoiceSpeech();
  };
}
