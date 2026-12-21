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
    nameEn: "Orbital Science Station",
    nameBn: "অরবিটাল সায়েন্স স্টেশন",
    subjectEn: "Physics: Motion & Kinematics",
    subjectBn: "পদার্থবিজ্ঞান: গতি ও গতিবিদ্যা",
    descEn: "Collect energy orbs, evade sweeping laser barriers, and unlock 4 curriculum chambers inside a zero-gravity orbital deck.",
    descBn: "জিরো-গ্র্যাভিটি অরবিটাল ডেকে লেজার এড়িয়ে এনার্জি সংগ্রহ করুন এবং ৪টি চেম্বার আনলক করুন।",
    coinReward: 300,
    xpReward: 450,
    accentHex: "#10b981",
    difficulty: "Normal",
    tags: ["3D Arena", "4 Chambers", "Khata Proof"],
  },
  {
    id: "alchemy-sanctum",
    roomId: "chem-c10-ch05",
    arenaType: "alchemy",
    nameEn: "Alchemy Reaction Lab",
    nameBn: "অ্যালকেমি রিঅ্যাকশন ল্যাব",
    subjectEn: "Chemistry: Chemical Bonds",
    subjectBn: "রসায়ন: রাসায়নিক বন্ধন",
    descEn: "Navigate containment rings and solve covalent and ionic bonding challenges before chamber pressure reaches critical levels.",
    descBn: "কনটেইনমেন্ট রিং অতিক্রম করে আয়নিক ও সমযোজী বন্ধনের চ্যালেঞ্জ সমাধান করুন।",
    coinReward: 380,
    xpReward: 380,
    accentHex: "#06b6d4",
    difficulty: "Hard",
    tags: ["3D Arena", "Formula Locks", "1v1 Ready"],
  },
  {
    id: "math-labyrinth",
    roomId: "math-c10-ch09",
    arenaType: "labyrinth",
    nameEn: "Vector Labyrinth",
    nameBn: "ভেক্টর ল্যাবিরিন্থ",
    subjectEn: "Higher Math: Logarithms & Functions",
    subjectBn: "উচ্চতর গণিত: সূচক ও লগারিদম",
    descEn: "Decode exponential locks and logarithmic transformations across a neon-lit 3D geometric maze.",
    descBn: "জ্যামিতিক গোলকধাঁধায় সূচক ও লগারিদমের সমস্যা সমাধান করে বের হওয়ার পথ খুলুন।",
    coinReward: 420,
    xpReward: 420,
    accentHex: "#f59e0b",
    difficulty: "Hard",
    tags: ["3D Arena", "Derivation", "Timed"],
  },
  {
    id: "bengal-citadel",
    roomId: "bgs-c10-ch01",
    arenaType: "citadel",
    nameEn: "Bengal Archive Citadel",
    nameBn: "বেঙ্গল আর্কাইভ সিটাডেল",
    subjectEn: "History & Heritage: 1952-1970",
    subjectBn: "ইতিহাস ও ঐতিহ্য: ১৯৫২-১৯৭০",
    descEn: "Restore historical records and verify constitutional milestones across the cyber citadel vault chambers.",
    descBn: "ঐতিহাসিক দলিল পুনরুদ্ধার করে সিটাডেল ভল্টের ৪টি চেম্বার উন্মুক্ত করুন।",
    coinReward: 360,
    xpReward: 360,
    accentHex: "#10b981",
    difficulty: "Normal",
    tags: ["3D Arena", "Bilingual", "Archive"],
  },
];
