/**
 * Seasons (6-8 week Free Cosmetic Track), Gentle Streak Freeze,
 * 60-Minute Play Break Reminder, & Parent Weekly Summary.
 */

export interface SeasonRewardTier {
  tier: number;
  requiredXp: number;
  rewardBn: string;
  rewardEn: string;
  cosmeticId: string;
}

export const SEASON_1_TRACK: {
  titleBn: string;
  titleEn: string;
  durationWeeks: number;
  daysRemaining: number;
  tiers: SeasonRewardTier[];
} = {
  titleBn: "সিজন ১: বিজ্ঞান ও বিজয় অভিযান (ফ্রি রিওয়ার্ড ট্র্যাক)",
  titleEn: "Season 1: Science & Victory (100% Free Track)",
  durationWeeks: 7,
  daysRemaining: 42,
  tiers: [
    { tier: 1, requiredXp: 500, rewardBn: "নোটবুক স্টাডি প্যাক", rewardEn: "Study Pack Cosmetic", cosmeticId: "pack-canvas" },
    { tier: 2, requiredXp: 1500, rewardBn: "সবুজ এনার্জি ট্রেইল", rewardEn: "Emerald Trail Glow", cosmeticId: "trail-emerald" },
    { tier: 3, requiredXp: 3000, rewardBn: "সায়েন্স ক্যাপ ও উৎসব পোশাক", rewardEn: "Science Cap + Festive Coat", cosmeticId: "head-cap-emerald" },
    { tier: 4, requiredXp: 5000, rewardBn: "সোনালি ট্রেইল আভা", rewardEn: "Golden Trail Glow", cosmeticId: "trail-gold" },
    { tier: 5, requiredXp: 8000, rewardBn: "বিজ্ঞান গুরু মাস্টার স্টাইল", rewardEn: "Zarif Master Trim", cosmeticId: "zarif-observatory" },
  ],
};

export interface WellbeingState {
  freezesRemaining: number;
  streakFrozenToday: boolean;
  parentWeeklySummaryEnabled: boolean;
  sessionStartMs: number;
  breakDismissedToday: boolean;
}

const WELLBEING_KEY = "learnescape_wellbeing_v1";
export const TRIGGER_BREAK_PREVIEW_EVENT = "learnescape:preview-break-reminder";

export function loadWellbeingState(username?: string): WellbeingState {
  const defaults: WellbeingState = {
    freezesRemaining: 2,
    streakFrozenToday: false,
    parentWeeklySummaryEnabled: true,
    sessionStartMs: Date.now(),
    breakDismissedToday: false,
  };
  if (typeof window === "undefined") return defaults;
  try {
    const raw = localStorage.getItem(`${WELLBEING_KEY}_${username || "default"}`);
    if (raw) {
      return { ...defaults, ...(JSON.parse(raw) as Partial<WellbeingState>) };
    }
  } catch {
    // ignore
  }
  return defaults;
}

export function saveWellbeingState(username: string | undefined, state: WellbeingState): void {
  if (typeof window === "undefined") return;
  try {
    localStorage.setItem(`${WELLBEING_KEY}_${username || "default"}`, JSON.stringify(state));
  } catch {
    // ignore
  }
}

export function buildWeeklyParentReport(params: {
  username: string;
  academicLevel: string;
  escapesCompleted: number;
  masteryPct: number;
  streakDays: number;
}): {
  summaryBn: string;
  summaryEn: string;
} {
  return {
    summaryBn: `শিক্ষার্থী @${params.username} (${params.academicLevel}) এই সপ্তাহে ${params.escapesCompleted}টি অধ্যায়-এস্কেপ সম্পন্ন করেছে, সিলেবাস দক্ষতা ${params.masteryPct}% এবং নিরাপদ খেলার মোড সক্রিয় আছে।`,
    summaryEn: `Learner @${params.username} (${params.academicLevel}) cleared ${params.escapesCompleted} chapter escapes with ${params.masteryPct}% syllabus mastery. Minor safety controls (no stranger chat, zero spending) are active.`,
  };
}
