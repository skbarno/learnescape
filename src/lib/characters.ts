export type CharacterRarity = "Starter" | "Rare" | "Epic" | "Mythic" | "Legendary";

export type SharedAnimationKey = "idle" | "walk" | "run" | "sneak" | "victory" | "agree";

export interface Character3DConfig {
  id: string;
  nameEn: string;
  nameBn: string;
  titleEn: string;
  titleBn: string;
  rarity: CharacterRarity;
  price: number;
  speedStat: number;
  focusStat: number;
  bonusCoinPct: number;
  loreEn: string;
  loreBn: string;
  abilityEn: string;
  abilityBn: string;
  modelUrl: string;
  facingRotationY: number;
  nativeScale: number;
  accentHex: string;
}

export const SHARED_ANIMATION_SOURCES: {
  url: string;
  clipMap: Partial<Record<SharedAnimationKey, string>>;
}[] = [
  {
    url: "/models/characters/Soldier.glb",
    clipMap: {
      idle: "Idle",
      walk: "Walk",
      run: "Run",
    },
  },
  {
    url: "/models/characters/Xbot.glb",
    clipMap: {
      sneak: "sneak_pose",
      agree: "agree",
    },
  },
  {
    url: "/models/characters/Michelle.glb",
    clipMap: {
      victory: "SambaDance",
    },
  },
];

export const CHARACTERS_3D: Character3DConfig[] = [
  {
    id: "aria-vanguard",
    nameEn: "Vanguard Operative",
    nameBn: "ভ্যানগার্ড অপারেটিভ",
    titleEn: "Mixamo Rigged Soldier",
    titleBn: "মিক্সামো রিগড সোলজার",
    rarity: "Starter",
    price: 0,
    speedStat: 85,
    focusStat: 88,
    bonusCoinPct: 0,
    loreEn: "Tactical humanoid scout with embedded PBR armor, visor materials, and shared Mixamo locomotion.",
    loreBn: "পিবিআর আর্মার, ভাইজর ম্যাটেরিয়াল এবং শেয়ার্ড মিক্সামো অ্যানিমেশনযুক্ত ট্যাকটিক্যাল হিউম্যানয়েড।",
    abilityEn: "Unlocked by default for all new players.",
    abilityBn: "সকল নতুন খেলোয়াড়ের জন্য শুরু থেকেই আনলক করা।",
    modelUrl: "/models/characters/Soldier.glb",
    facingRotationY: Math.PI,
    nativeScale: 1.0,
    accentHex: "#10b981",
  },
  {
    id: "nyx-cipher",
    nameEn: "XBot Sentinel",
    nameBn: "এক্সবট সেন্টিনেল",
    titleEn: "Cybernetic Android Frame",
    titleBn: "সাইবারনেটিক অ্যান্ড্রয়েড ফ্রেম",
    rarity: "Epic",
    price: 900,
    speedStat: 92,
    focusStat: 90,
    bonusCoinPct: 15,
    loreEn: "High-precision articulated Mixamo android sharing locomotion and emote animations seamlessly.",
    loreBn: "অন্যান্য ক্যারেক্টারের সাথে লোকোমোশন ও ইমোট অ্যানিমেশন শেয়ার করা হাই-টেক মিক্সামো অ্যান্ড্রয়েড।",
    abilityEn: "+15% Gold Coin reward in arena matches.",
    abilityBn: "অ্যারেনা ম্যাচে +১৫% অতিরিক্ত গোল্ড কয়েন রিওয়ার্ড।",
    modelUrl: "/models/characters/Xbot.glb",
    facingRotationY: 0,
    nativeScale: 1.0,
    accentHex: "#a855f7",
  },
  {
    id: "tanvir-striker",
    nameEn: "Striker Runner",
    nameBn: "স্ট্রাইকার রানার",
    titleEn: "Human Arena Contender",
    titleBn: "হিউম্যান অ্যারেনা কন্টেন্ডার",
    rarity: "Rare",
    price: 450,
    speedStat: 89,
    focusStat: 86,
    bonusCoinPct: 10,
    loreEn: "Humanoid Mixamo rig sharing sprint, walk, combat stance, and victory animations across the roster.",
    loreBn: "দৌড়ানো, হাঁটা ও ভিক্টরি অ্যানিমেশন শেয়ার করা হিউম্যানয়েড মিক্সামো ক্যারেক্টার।",
    abilityEn: "+10% Gold Coin reward on completed match objectives.",
    abilityBn: "ম্যাচ অবজেক্টিভ সম্পন্ন করলে +১০% গোল্ড কয়েন বোনাস।",
    modelUrl: "/models/characters/Michelle.glb",
    facingRotationY: 0,
    nativeScale: 1.08,
    accentHex: "#f59e0b",
  },
];

export function getCharacterById(id?: string): Character3DConfig {
  return CHARACTERS_3D.find((c) => c.id === id) || CHARACTERS_3D[0];
}

export interface Arena3DModeSpec {
  id: string;
  roomId: string;
  arenaType: "orbital" | "alchemy" | "labyrinth" | "citadel";
  nameEn: string;
  nameBn: string;
  subjectEn: string;
  subjectBn: string;
  descEn: string;
  descBn: string;
  coinReward: number;
  xpReward: number;
  accentHex: string;
  difficulty: "Normal" | "Hard" | "Extreme";
  tags: string[];
}

export const ARENA_3D_MODES: Arena3DModeSpec[] = [
  {
    id: "orbital-gravity",
    roomId: "phy-c10-ch02",
    arenaType: "orbital",
    nameEn: "Arena Mode (In Development)",
    nameBn: "অ্যারেনা মোড (ডেভেলপমেন্ট চলমান)",
    subjectEn: "Step 2+ Target: Third-Person Battle Arena",
    subjectBn: "ধাপ ২+ লক্ষ্য: থার্ড-পারসন ব্যাটেল অ্যারেনা",
    descEn: "Step 1 Hero Character Stage is active. Movement, combat, supply crates, and full CC0 map will roll out step by step.",
    descBn: "ধাপ ১ হিরো স্টেজ এখন লাইভ। মুভমেন্ট, কমব্যাট, প্রশ্ন ক্র্যাট ও সম্পূর্ণ ম্যাপ ধাপে ধাপে যুক্ত হবে।",
    coinReward: 300,
    xpReward: 450,
    accentHex: "#a855f7",
    difficulty: "Normal",
    tags: ["Step 1 Active", "Mixamo GLB", "HDRI PBR"],
  },
];
