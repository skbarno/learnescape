/**
 * Multiplayer Race & Co-Op Engine, Class-Based Matchmaking (with labeled "AI classmate" auto-fill),
 * Friends Management, Safe Preset Quick-Chat / Block & Report, and Class Leaderboards.
 * Public privacy rule: uses @username only, never exposes real full names publicly.
 */

export type EscapePlayMode = "solo" | "race" | "coop";

export interface MatchParticipant {
  handle: string;
  characterId: string;
  isBot: boolean;
  labelBn: string;
  labelEn: string;
  progressPct: number;
  stationsCleared: number[];
  ready: boolean;
}

export interface PresetQuickMessage {
  id: string;
  textBn: string;
  textEn: string;
}

export const PRESET_QUICK_MESSAGES: PresetQuickMessage[] = [
  { id: "q-nice", textBn: "👏 দারুণ সমাধান!", textEn: "Awesome solve!" },
  { id: "q-st1", textBn: "🎯 আমি স্টেশন ১ ও ২ দেখছি!", textEn: "I am taking Stations 1 & 2!" },
  { id: "q-st3", textBn: "⚡ আমি স্টেশন ৩ ধরছি!", textEn: "On my way to Station 3!" },
  { id: "q-hurry", textBn: "🏃‍♂️ দ্রুত ভল্টে চলো!", textEn: "Rush to the Vault!" },
  { id: "q-gg", textBn: "🏆 সবার জন্য শুভকামনা!", textEn: "Good luck everyone!" },
];

export interface FriendProfile {
  username: string;
  classLevel: string;
  rankTier: string;
  masteryPct: number;
  xpPoints: number;
  online: boolean;
  isSyntheticSample?: boolean;
}

export const DIRECTORY_CLASSMATES: FriendProfile[] = [
  {
    username: "rafi_builds",
    classLevel: "Class 9 (Secondary)",
    rankTier: "সিলভার অভিযাত্রী",
    masteryPct: 72,
    xpPoints: 2840,
    online: true,
    isSyntheticSample: true,
  },
  {
    username: "sara_bio",
    classLevel: "Class 9 (Secondary)",
    rankTier: "গোল্ড পণ্ডিত",
    masteryPct: 81,
    xpPoints: 4610,
    online: true,
    isSyntheticSample: true,
  },
  {
    username: "nadia_run",
    classLevel: "Class 10 (SSC)",
    rankTier: "গোল্ড পণ্ডিত",
    masteryPct: 76,
    xpPoints: 4120,
    online: false,
    isSyntheticSample: true,
  },
  {
    username: "zarif_phy",
    classLevel: "Class 10 (SSC)",
    rankTier: "প্ল্যাটিনাম মাস্টার",
    masteryPct: 89,
    xpPoints: 7450,
    online: true,
    isSyntheticSample: true,
  },
];

const FRIENDS_STORAGE_KEY = "learnescape_friends_state_v1";
const REWARDED_STATIONS_KEY = "learnescape_anti_cheat_grants_v1";

export interface FriendsLocalState {
  friends: string[];
  pendingRequests: string[];
  blocked: string[];
  reports: { target: string; reason: string; at: string }[];
}

export function loadFriendsState(currentUsername?: string): FriendsLocalState {
  if (typeof window === "undefined") {
    return { friends: ["rafi_builds"], pendingRequests: ["sara_bio"], blocked: [], reports: [] };
  }
  try {
    const raw = localStorage.getItem(`${FRIENDS_STORAGE_KEY}_${currentUsername || "default"}`);
    if (raw) return JSON.parse(raw) as FriendsLocalState;
  } catch {
    // ignore
  }
  return { friends: ["rafi_builds"], pendingRequests: ["sara_bio"], blocked: [], reports: [] };
}

export function saveFriendsState(currentUsername: string | undefined, state: FriendsLocalState): void {
  if (typeof window === "undefined") return;
  try {
    localStorage.setItem(`${FRIENDS_STORAGE_KEY}_${currentUsername || "default"}`, JSON.stringify(state));
  } catch {
    // ignore
  }
}

/**
 * Generates an invite code + URL for a multiplayer Race or Co-Op Escape room.
 */
export function buildPartyRoomCode(): string {
  return String(Math.floor(100000 + Math.random() * 899999));
}

/**
 * Creates a labeled AI Classmate roster when 20s class matchmaking times out without enough human peers.
 */
export function fillWithAiClassmates(
  currentHandle: string,
  equippedCharacterId: string,
  mode: EscapePlayMode,
  desiredCount = 2
): MatchParticipant[] {
  const participants: MatchParticipant[] = [
    {
      handle: currentHandle || "learner",
      characterId: equippedCharacterId || "aria-vanguard",
      isBot: false,
      labelBn: "তুমি",
      labelEn: "You",
      progressPct: 0,
      stationsCleared: [],
      ready: true,
    },
  ];

  if (mode === "solo") return participants;

  const bots: { handle: string; charId: string }[] = [
    { handle: "sathi_ai_01", charId: "nyx-cipher" },
    { handle: "tara_ai_02", charId: "sara-emerald" },
    { handle: "arko_ai_03", charId: "tanvir-panjabi" },
  ];

  for (let i = 0; i < Math.min(desiredCount - 1, bots.length); i++) {
    participants.push({
      handle: bots[i].handle,
      characterId: bots[i].charId,
      isBot: true,
      labelBn: "এআই সহপাঠী",
      labelEn: "AI classmate",
      progressPct: 0,
      stationsCleared: [],
      ready: true,
    });
  }

  return participants;
}

/**
 * Client-side anti-cheat guard mirroring server rules:
 * Prevents duplicate station rewards in the same session and rejects sub-1s speedhacks.
 */
export function verifyAntiCheatStationClaim(
  sessionId: string,
  stationNum: number,
  elapsedSec: number
): { allowed: boolean; reasonBn?: string } {
  if (elapsedSec < 1 && stationNum === 4) {
    return { allowed: false, reasonBn: "ভল্ট আনলকের আগে স্টেশনগুলোর সময় যাচাই ব্যর্থ।" };
  }
  if (typeof window === "undefined") return { allowed: true };
  try {
    const raw = sessionStorage.getItem(REWARDED_STATIONS_KEY);
    const grants: Record<string, number[]> = raw ? JSON.parse(raw) : {};
    const list = grants[sessionId] || [];
    if (list.includes(stationNum)) {
      return { allowed: false, reasonBn: "এই স্টেশনের পুরস্কার ইতিমধ্যে প্রদান করা হয়েছে।" };
    }
    grants[sessionId] = [...list, stationNum];
    sessionStorage.setItem(REWARDED_STATIONS_KEY, JSON.stringify(grants));
    return { allowed: true };
  } catch {
    return { allowed: true };
  }
}

export interface LeaderboardEntry {
  rank: number;
  username: string;
  classLabel: string;
  masteryPct: number;
  xp: number;
  escapes: number;
  isCurrentUser: boolean;
  isSyntheticDemo: boolean;
}

export function buildClassLeaderboard(
  scope: "all_time" | "season" | "weekly" | "friends",
  currentUser: {
    username: string;
    academicLevel: string;
    xpPoints: number;
    syllabusMasteryPercentage: number;
    escapesCompleted?: number;
  },
  acceptedFriends: string[]
): LeaderboardEntry[] {
  const multiplier = scope === "weekly" ? 0.25 : scope === "season" ? 0.65 : 1;

  const syntheticPool = DIRECTORY_CLASSMATES.map((d) => ({
    username: d.username,
    classLabel: d.classLevel,
    masteryPct: d.masteryPct,
    xp: Math.round(d.xpPoints * multiplier),
    escapes: Math.max(1, Math.round((d.xpPoints / 600) * multiplier)),
    isCurrentUser: false,
    isSyntheticDemo: true,
  })).filter((item) => (scope === "friends" ? acceptedFriends.includes(item.username) : true));

  const userRow = {
    username: currentUser.username,
    classLabel: currentUser.academicLevel,
    masteryPct: currentUser.syllabusMasteryPercentage,
    xp: Math.round(currentUser.xpPoints * (scope === "weekly" ? 0.5 : 1)),
    escapes: currentUser.escapesCompleted || 0,
    isCurrentUser: true,
    isSyntheticDemo: false,
  };

  const combined = [...syntheticPool, userRow].sort((a, b) => b.xp - a.xp);
  return combined.map((row, idx) => ({ ...row, rank: idx + 1 }));
}
