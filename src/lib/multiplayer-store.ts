"use client";

export interface MultiplayerPlayer {
  id: string;
  name: string;
  handle: string;
  avatar: string;
  tier: string;
  progressPercent: number; // 0, 25, 50, 75, 100
  currentChamber: number; // 1 to 4
  escaped: boolean;
  timeElapsed: number;
}

export interface MultiplayerRoom {
  code: string;
  chapterId: string;
  chapterTitleEn: string;
  chapterTitleBn: string;
  mode: "1v1_race" | "coop_squad";
  status: "waiting" | "in_progress" | "completed";
  players: MultiplayerPlayer[];
  createdAt: number;
}

// In-memory multiplayer session simulation with realistic competitor bot
export const ACTIVE_ROOMS: Record<string, MultiplayerRoom> = {
  "924810": {
    code: "924810",
    chapterId: "phy-c10-ch02",
    chapterTitleEn: "Motion & Kinematics (Class 10 Physics)",
    chapterTitleBn: "গতি ও গতিবিদ্যা (১০ম শ্রেণি পদার্থবিজ্ঞান)",
    mode: "1v1_race",
    status: "in_progress",
    createdAt: Date.now() - 120000,
    players: [
      {
        id: "p1",
        name: "Tanvir Ahmed",
        handle: "@tanvir_09",
        avatar: "https://avatar.vercel.sh/tanvir_09?text=TA",
        tier: "Gold Tactician",
        progressPercent: 50,
        currentChamber: 3,
        escaped: false,
        timeElapsed: 245,
      },
      {
        id: "p2",
        name: "Farhan Kabir",
        handle: "@farhan_ssc26",
        avatar: "https://avatar.vercel.sh/farhan?text=FK",
        tier: "Grandmaster",
        progressPercent: 75,
        currentChamber: 4,
        escaped: false,
        timeElapsed: 220,
      },
    ],
  },
  "581203": {
    code: "581203",
    chapterId: "chem-c10-ch05",
    chapterTitleEn: "Chemical Bonds (Class 10 Chemistry)",
    chapterTitleBn: "রাসায়নিক বন্ধন (১০ম শ্রেণি রসায়ন)",
    mode: "coop_squad",
    status: "waiting",
    createdAt: Date.now() - 40000,
    players: [
      {
        id: "p1",
        name: "Tanvir Ahmed",
        handle: "@tanvir_09",
        avatar: "https://avatar.vercel.sh/tanvir_09?text=TA",
        tier: "Gold Tactician",
        progressPercent: 0,
        currentChamber: 1,
        escaped: false,
        timeElapsed: 0,
      },
      {
        id: "p3",
        name: "Sadia Rahman",
        handle: "@sadia_coder",
        avatar: "https://avatar.vercel.sh/sadia?text=SR",
        tier: "Platinum Master",
        progressPercent: 0,
        currentChamber: 1,
        escaped: false,
        timeElapsed: 0,
      },
    ],
  },
};
