/**
 * Student Wardrobe Customization System.
 * Zero real-money purchases, zero loot boxes, zero pay-to-win stats.
 * All cosmetics are earned strictly with coins won from clearing curriculum tasks.
 */

export type WardrobeSlot = "top" | "bottom" | "shoes" | "headwear" | "backpack" | "trail";

export interface WardrobeItem {
  id: string;
  slot: WardrobeSlot;
  nameBn: string;
  nameEn: string;
  priceCoins: number;
  swatchHex: string;
}

export type WardrobeLoadout = Record<WardrobeSlot, string>;

export const DEFAULT_WARDROBE_LOADOUT: WardrobeLoadout = {
  top: "top-school-sage",
  bottom: "bot-navy-classic",
  shoes: "shoe-runner-dark",
  headwear: "head-none",
  backpack: "pack-canvas",
  trail: "trail-emerald",
};

export const WARDROBE_CATALOG: WardrobeItem[] = [
  // Tops
  { id: "top-school-sage", slot: "top", nameBn: "স্কুল ইউনিফর্ম (সবুজ)", nameEn: "School Uniform (Sage)", priceCoins: 0, swatchHex: "#659287" },
  { id: "top-panjabi-cream", slot: "top", nameBn: "উৎসব পাঞ্জাবি (সাদা-সোনালি)", nameEn: "Festive Panjabi", priceCoins: 180, swatchHex: "#f5e6c8" },
  { id: "top-salwar-teal", slot: "top", nameBn: "সালোয়ার-কামিজ (নীলসবুজ)", nameEn: "Salwar-Kameez Teal", priceCoins: 200, swatchHex: "#14b8a6" },
  // Bottoms
  { id: "bot-navy-classic", slot: "bottom", nameBn: "নেভি ক্লাসিক", nameEn: "Navy Classic", priceCoins: 0, swatchHex: "#1e293b" },
  { id: "bot-slate-track", slot: "bottom", nameBn: "স্পোর্টস ট্র্যাক", nameEn: "Sport Track", priceCoins: 120, swatchHex: "#334155" },
  // Shoes
  { id: "shoe-runner-dark", slot: "shoes", nameBn: "ক্যাম্পাস স্নিকার্স", nameEn: "Campus Sneakers", priceCoins: 0, swatchHex: "#27272a" },
  { id: "shoe-mint-spark", slot: "shoes", nameBn: "মিন্ট এনার্জি বুট", nameEn: "Mint Sprint Shoes", priceCoins: 150, swatchHex: "#88BDA4" },
  // Headwear
  { id: "head-none", slot: "headwear", nameBn: "কোনোটি নয়", nameEn: "None", priceCoins: 0, swatchHex: "#52525b" },
  { id: "head-cap-emerald", slot: "headwear", nameBn: "সায়েন্স ক্যাপ", nameEn: "Science Cap", priceCoins: 140, swatchHex: "#10b981" },
  // Backpack
  { id: "pack-canvas", slot: "backpack", nameBn: "নোটবুক ব্যাগ", nameEn: "Study Pack", priceCoins: 0, swatchHex: "#435E57" },
  { id: "pack-solar", slot: "backpack", nameBn: "ল্যাব প্যাক", nameEn: "Lab Solar Pack", priceCoins: 220, swatchHex: "#06b6d4" },
  // Trail
  { id: "trail-emerald", slot: "trail", nameBn: "সবুজ আভা", nameEn: "Emerald Trail", priceCoins: 0, swatchHex: "#34d399" },
  { id: "trail-gold", slot: "trail", nameBn: "সোনালি আভা", nameEn: "Golden Trail", priceCoins: 250, swatchHex: "#fbbf24" },
];

const LOADOUT_KEY_PREFIX = "learnescape_wardrobe_";

export function loadWardrobeState(username?: string): {
  loadout: WardrobeLoadout;
  unlockedIds: string[];
} {
  const defaultUnlocked = WARDROBE_CATALOG.filter((i) => i.priceCoins === 0).map((i) => i.id);
  if (typeof window === "undefined") {
    return { loadout: DEFAULT_WARDROBE_LOADOUT, unlockedIds: defaultUnlocked };
  }
  try {
    const raw = localStorage.getItem(`${LOADOUT_KEY_PREFIX}${username || "default"}`);
    if (raw) {
      const parsed = JSON.parse(raw);
      return {
        loadout: { ...DEFAULT_WARDROBE_LOADOUT, ...(parsed.loadout || {}) },
        unlockedIds: Array.from(new Set([...defaultUnlocked, ...(parsed.unlockedIds || [])])),
      };
    }
  } catch {
    // ignore
  }
  return { loadout: DEFAULT_WARDROBE_LOADOUT, unlockedIds: defaultUnlocked };
}

export function saveWardrobeState(
  username: string | undefined,
  loadout: WardrobeLoadout,
  unlockedIds: string[]
): void {
  if (typeof window === "undefined") return;
  try {
    localStorage.setItem(
      `${LOADOUT_KEY_PREFIX}${username || "default"}`,
      JSON.stringify({ loadout, unlockedIds })
    );
  } catch {
    // ignore
  }
}

export function getCosmeticItem(id: string): WardrobeItem {
  return WARDROBE_CATALOG.find((i) => i.id === id) || WARDROBE_CATALOG[0];
}
