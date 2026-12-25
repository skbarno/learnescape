"use client";

export interface AgentRuntimeSettings {
  slipLatencyMs: number;
  fluencyLatencyMs: number;
  ragAbstentionThreshold: number;
  preferServerLlm: boolean;
  updatedAt: number;
}

export const DEFAULT_AGENT_SETTINGS: AgentRuntimeSettings = {
  slipLatencyMs: 3500,
  fluencyLatencyMs: 14000,
  ragAbstentionThreshold: 0.14,
  preferServerLlm: true,
  updatedAt: Date.now(),
};

const STORAGE_KEY = "learnescape_agent_settings_v1";

export function loadAgentSettings(): AgentRuntimeSettings {
  if (typeof window === "undefined") return DEFAULT_AGENT_SETTINGS;
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (raw) {
      return { ...DEFAULT_AGENT_SETTINGS, ...JSON.parse(raw) };
    }
  } catch {}
  return DEFAULT_AGENT_SETTINGS;
}

export function saveAgentSettings(next: AgentRuntimeSettings): AgentRuntimeSettings {
  const normalized: AgentRuntimeSettings = {
    slipLatencyMs: Math.max(1000, Math.min(8000, Number(next.slipLatencyMs) || 3500)),
    fluencyLatencyMs: Math.max(8000, Math.min(30000, Number(next.fluencyLatencyMs) || 14000)),
    ragAbstentionThreshold: Math.max(0.05, Math.min(0.45, Number(next.ragAbstentionThreshold) || 0.14)),
    preferServerLlm: Boolean(next.preferServerLlm),
    updatedAt: Date.now(),
  };
  if (typeof window !== "undefined") {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(normalized));
  }
  return normalized;
}
