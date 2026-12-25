import { z } from "zod";
import { GeneratedEscapeRoom } from "./escape-room-generator";

export const WorldThemeSchema = z.enum(["science_complex", "ancient_library", "eco_city"]);
export type WorldTheme = z.infer<typeof WorldThemeSchema>;

export const BlueprintStationSchema = z.object({
  stationId: z.union([z.literal(1), z.literal(2), z.literal(3), z.literal(4)]),
  labelBn: z.string(),
  labelEn: z.string(),
  position: z.tuple([z.number(), z.number(), z.number()]),
  taskType: z.enum(["mcq", "formula", "simulation_cq", "khata_vault"]),
});

export const LevelBlueprintSchema = z.object({
  id: z.string(),
  chapterId: z.string(),
  worldTheme: WorldThemeSchema,
  titleBn: z.string(),
  titleEn: z.string(),
  sourceCitationBn: z.string(),
  sourceCitationEn: z.string(),
  timerSeconds: z.number().int().min(120).max(1800),
  starThresholds: z.object({
    threeStarMaxSec: z.number().int(),
    twoStarMaxSec: z.number().int(),
  }),
  stations: z.array(BlueprintStationSchema).length(4),
  gates: z.array(
    z.object({
      position: z.tuple([z.number(), z.number(), z.number()]),
      width: z.number(),
    })
  ),
  collectibles: z.array(z.tuple([z.number(), z.number(), z.number()])),
});

export type LevelBlueprint = z.infer<typeof LevelBlueprintSchema>;

const CUSTOM_BLUEPRINTS_KEY = "learnescape_custom_blueprints_v1";

export function inferWorldTheme(roomId: string, arenaType?: string): WorldTheme {
  if (arenaType === "eco_city" || roomId.includes("bio") || roomId.includes("bgs")) {
    return "eco_city";
  }
  if (arenaType === "citadel" || arenaType === "labyrinth" || arenaType === "ancient_library" || roomId.includes("math")) {
    return "ancient_library";
  }
  return "science_complex";
}

/**
 * Compiles any validated Chapter Escape Room into a data-driven 3D LevelBlueprint.
 */
export function compileLevelBlueprint(
  room: GeneratedEscapeRoom,
  arenaType?: string
): LevelBlueprint {
  const theme = inferWorldTheme(room.id, arenaType);
  return LevelBlueprintSchema.parse({
    id: `bp-${room.id}`,
    chapterId: room.id,
    worldTheme: theme,
    titleBn: room.titleBn,
    titleEn: room.titleEn,
    sourceCitationBn: `${room.subjectBn} · ২০২৫ সংস্করণ`,
    sourceCitationEn: `${room.subjectEn} · 2025 Curriculum`,
    timerSeconds: room.totalTimeSeconds || 720,
    starThresholds: {
      threeStarMaxSec: 240,
      twoStarMaxSec: 480,
    },
    stations: [
      { stationId: 1, labelBn: "প্রাথমিক প্রশ্ন", labelEn: "Concept MCQ", position: [-14, 0, 8], taskType: "mcq" },
      { stationId: 2, labelBn: "সূত্রের ধাঁধা", labelEn: "Formula Lock", position: [14, 0, 8], taskType: "formula" },
      { stationId: 3, labelBn: "ল্যাব ও সৃজনশীল", labelEn: "Lab & CQ", position: [-14, 0, -10], taskType: "simulation_cq" },
      { stationId: 4, labelBn: "চূড়ান্ত খাতা ভল্ট", labelEn: "Khata Boss Vault", position: [0, 0, -19], taskType: "khata_vault" },
    ],
    gates: [
      { position: [-6, 0.35, -3], width: 9 },
      { position: [6, 0.35, -3], width: 9 },
    ],
    collectibles: [
      [-6, 1.3, 12],
      [6, 1.3, 12],
      [-10, 1.3, 1],
      [10, 1.3, 1],
      [0, 1.3, 6],
      [-4, 1.3, -13],
      [4, 1.3, -13],
      [14, 1.3, -10],
    ],
  });
}

export interface CustomSavedGame {
  id: string;
  titleBn: string;
  titleEn: string;
  sourceLabel: string;
  createdAt: string;
  blueprint: LevelBlueprint;
  room: GeneratedEscapeRoom;
}

export function saveCustomSavedGame(game: CustomSavedGame): void {
  if (typeof window === "undefined") return;
  try {
    const existing = loadCustomSavedGames().filter((g) => g.id !== game.id);
    existing.unshift(game);
    localStorage.setItem(CUSTOM_BLUEPRINTS_KEY, JSON.stringify(existing.slice(0, 20)));
  } catch {
    // ignore storage errors
  }
}

export function loadCustomSavedGames(): CustomSavedGame[] {
  if (typeof window === "undefined") return [];
  try {
    const raw = localStorage.getItem(CUSTOM_BLUEPRINTS_KEY);
    return raw ? (JSON.parse(raw) as CustomSavedGame[]) : [];
  } catch {
    return [];
  }
}

export function getCustomSavedGameById(id: string): CustomSavedGame | null {
  return loadCustomSavedGames().find((g) => g.id === id) || null;
}
