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
    nameEn: "Diya Explorer",
    nameBn: "অভিযাত্রী দিয়া",
    titleEn: "Emerald Campus Explorer",
    titleBn: "সবুজ ক্যাম্পাস অভিযাত্রী",
    rarity: "Starter",
    price: 0,
    speedStat: 86,
    focusStat: 88,
    bonusCoinPct: 0,
    loreEn: "Friendly Class 9 explorer styled in crisp emerald tones for Physics and Chemistry escape worlds.",
    loreBn: "পদার্থবিজ্ঞান ও রসায়নের ৩ডি এস্কেপ জগতে ঘুরে বেড়ানো বন্ধুভাবাপন্ন শিক্ষার্থী অভিযাত্রী।",
    abilityEn: "Free starter character for all learners.",
    abilityBn: "সকল শিক্ষার্থীর জন্য শুরু থেকেই খোলা।",
    modelUrl: "/models/characters/Michelle.glb",
    facingRotationY: 0,
    nativeScale: 1.04,
    accentHex: "#10b981",
  },
  {
    id: "nyx-cipher",
    nameEn: "Orin Lab-Bot",
    nameBn: "বিজ্ঞানী অরিন",
    titleEn: "Cyan STEM Science Companion",
    titleBn: "সায়েন্স ল্যাব সঙ্গী",
    rarity: "Rare",
    price: 450,
    speedStat: 92,
    focusStat: 90,
    bonusCoinPct: 10,
    loreEn: "Sleek cobalt-and-cyan STEM robot engineered to help decode equations and Vernier puzzles.",
    loreBn: "সমীকরণ ও ভার্নিয়ার ধাঁধা সমাধানে সহায়ক উজ্জ্বল নীল-সায়ান সায়েন্স রোবট।",
    abilityEn: "Unlocked cleanly with earned chapter coins.",
    abilityBn: "অধ্যায় জয়ের কয়েন দিয়ে আনলকযোগ্য।",
    modelUrl: "/models/characters/Xbot.glb",
    facingRotationY: 0,
    nativeScale: 1.0,
    accentHex: "#06b6d4",
  },
  {
    id: "tanvir-striker",
    nameEn: "Tasnim Scholar",
    nameBn: "স্কলার তাসনিম",
    titleEn: "Golden Olympiad Edition",
    titleBn: "সোনালি অলিম্পিয়াড সংস্করণ",
    rarity: "Epic",
    price: 750,
    speedStat: 90,
    focusStat: 94,
    bonusCoinPct: 15,
    loreEn: "Vibrant warm-gold scholar look celebrating mastery across the SSC syllabus.",
    loreBn: "এসএসসি সিলেবাস জয়ীদের জন্য উজ্জ্বল সোনালি রঙের বিশেষ ক্যাম্পাস সাজ।",
    abilityEn: "Earned strictly by mastering textbook chapters.",
    abilityBn: "পড়াশোনা ও গেম জয়ের কয়েন দিয়ে খোলা যায়।",
    modelUrl: "/models/characters/Michelle.glb",
    facingRotationY: 0,
    nativeScale: 1.04,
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
