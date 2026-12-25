import { z } from "zod";

export const LabStationKindSchema = z.enum([
  "whiteboard_si_match",
  "vernier_caliper_sim",
  "screw_gauge_sim",
  "computer_terminal_mcq",
  "professor_desk_cq",
  "notebook_desk_vision",
  "exit_door_final",
]);
export type LabStationKind = z.infer<typeof LabStationKindSchema>;

export const LabPropTypeSchema = z.enum([
  "SchoolDesk_01",
  "SchoolChair_01",
  "Shelf_01",
  "WoodenTable_01",
  "whiteboard",
  "vernier_bench",
  "screw_bench",
  "computer_terminal",
  "professor_desk",
  "notebook_desk",
  "exit_door",
  "beaker_tray",
  "wall_clock",
  "poster_si",
  "poster_vernier",
  "poster_screw",
]);
export type LabPropType = z.infer<typeof LabPropTypeSchema>;

export const LabRoomDefSchema = z.object({
  id: z.string(),
  nameBn: z.string(),
  nameEn: z.string(),
  bounds: z.object({
    minX: z.number(),
    maxX: z.number(),
    minZ: z.number(),
    maxZ: z.number(),
  }),
  floorTint: z.string(),
  ceilingLightZ: z.array(z.number()),
});

export const LabPropPlacementSchema = z.object({
  id: z.string(),
  propType: LabPropTypeSchema,
  roomId: z.string(),
  position: z.tuple([z.number(), z.number(), z.number()]),
  rotationY: z.number().default(0),
  scale: z.number().default(1),
  hasCollider: z.boolean().default(true),
  colliderSize: z.tuple([z.number(), z.number()]).optional(), // half-extents rx, rz
});

export const LabInteractableSchema = z.object({
  stationNumber: z.number().int().min(1).max(7),
  id: z.string(),
  kind: LabStationKindSchema,
  roomId: z.string(),
  roomNameBn: z.string(),
  roomNameEn: z.string(),
  titleBn: z.string(),
  titleEn: z.string(),
  objectiveBn: z.string(),
  objectiveEn: z.string(),
  hintBn: z.string(),
  hintEn: z.string(),
  rewardCoins: z.number().int().min(10),
  rewardXp: z.number().int().min(10),
  doorCodeDigit: z.string().length(1),
  inventoryBadgeBn: z.string(),
  inventoryBadgeEn: z.string(),
  worldChangeDescBn: z.string(),
  worldChangeDescEn: z.string(),
  sourceCitationBn: z.string(),
  sourceCitationEn: z.string(),
  position: z.tuple([z.number(), z.number(), z.number()]),
  interactRadius: z.number().default(2.9),
  cameraFocusPos: z.tuple([z.number(), z.number(), z.number()]),
  cameraLookAt: z.tuple([z.number(), z.number(), z.number()]),
  accentColorHex: z.string(),
});

export type LabInteractable = z.infer<typeof LabInteractableSchema>;

export const LabLevelKitSchema = z.object({
  id: z.string(),
  chapterId: z.string(),
  worldTheme: z.enum(["science_complex", "ancient_library", "eco_city"]).optional(),
  classLabelBn: z.string(),
  classLabelEn: z.string(),
  titleBn: z.string(),
  titleEn: z.string(),
  storyIntroBn: z.string(),
  storyIntroEn: z.string(),
  timerSeconds: z.number().int().min(180).max(1800),
  spawnPosition: z.tuple([z.number(), z.number(), z.number()]),
  rooms: z.array(LabRoomDefSchema).min(2),
  props: z.array(LabPropPlacementSchema),
  interactables: z.array(LabInteractableSchema).min(3),
  doorCodeFull: z.string(),
});

export type LabLevelKit = z.infer<typeof LabLevelKitSchema>;

/**
 * Validated 3-Room Science Lab Kit for Class 9-10 Physics Chapter 1
 * ("ভৌত রাশি এবং তাদের পরিমাপ"). Modular JSON layout so additional chapters
 * can swap tasks and props cleanly without modifying the 3D lab engine.
 */
export const PHYSICS_CH01_SCIENCE_LAB: LabLevelKit = LabLevelKitSchema.parse({
  id: "lab-kit-phy-c9-ch01",
  chapterId: "phy-c9-ch01",
  classLabelBn: "৯ম-১০ম শ্রেণি · পদার্থবিজ্ঞান · অধ্যায় ১",
  classLabelEn: "Class 9-10 · Physics · Chapter 1",
  titleBn: "ভৌত রাশি এবং তাদের পরিমাপ: বিজ্ঞান ল্যাব এস্কেপ",
  titleEn: "Physical Quantities & Measurement: Science Lab Escape",
  storyIntroBn:
    "স্কুল ছুটির পর বিজ্ঞান ল্যাবের স্বয়ংক্রিয় তালা আটকে গেছে! আমি সাথী বলছি। বের হতে হলে ৬টি ল্যাব স্টেশনের ধাঁধা সমাধান করে ৬ সংখ্যার নিরাপত্তা কোড সংগ্রহ করতে হবে। প্রথমে সামনের সবুজ তীর অনুসরণ করে হোয়াইটবোর্ডের কাছে যাও!",
  storyIntroEn:
    "School closed and the automated Physics Lab security lock engaged! I am Sathi. Solve the 6 stations across the lab rooms to collect the 6-digit door code and unlock the exit. Follow the green arrow to the Whiteboard first!",
  timerSeconds: 900,
  spawnPosition: [0, 0, 12.5],
  doorCodeFull: "742958",
  rooms: [
    {
      id: "main_lab",
      nameBn: "কক্ষ ১: প্রধান পদার্থবিজ্ঞান ল্যাব",
      nameEn: "Room 1: Main Physics Lab",
      bounds: { minX: -11, maxX: 11, minZ: 2, maxZ: 15 },
      floorTint: "#d7e2df",
      ceilingLightZ: [11, 5.5],
    },
    {
      id: "instrument_room",
      nameBn: "কক্ষ ২: সূক্ষ্ম পরিমাপ যন্ত্রপাতি কক্ষ",
      nameEn: "Room 2: Precision Instrument Room",
      bounds: { minX: -11, maxX: 11, minZ: -11, maxZ: 2 },
      floorTint: "#cbd9d7",
      ceilingLightZ: [-1.5, -7.5],
    },
    {
      id: "control_room",
      nameBn: "কক্ষ ৩: প্রফেসরের নিয়ন্ত্রণ কক্ষ ও বহির্গমন",
      nameEn: "Room 3: Control Room & Security Exit",
      bounds: { minX: -11, maxX: 11, minZ: -24, maxZ: -11 },
      floorTint: "#c4d1d0",
      ceilingLightZ: [-14.5, -20.5],
    },
  ],
  props: [
    // Room 1 Furniture (CC0 Poly Haven 1K Models)
    {
      id: "r1-shelf-left",
      propType: "Shelf_01",
      roomId: "main_lab",
      position: [-9.8, 0, 12.2],
      rotationY: Math.PI / 2,
      scale: 1.45,
      hasCollider: true,
      colliderSize: [0.8, 1.4],
    },
    {
      id: "r1-desk-left",
      propType: "SchoolDesk_01",
      roomId: "main_lab",
      position: [-5.6, 0, 11.0],
      rotationY: 0,
      scale: 1.5,
      hasCollider: true,
      colliderSize: [0.95, 0.7],
    },
    {
      id: "r1-chair-left",
      propType: "SchoolChair_01",
      roomId: "main_lab",
      position: [-5.6, 0, 12.2],
      rotationY: Math.PI,
      scale: 1.45,
      hasCollider: false,
    },
    {
      id: "r1-table-center",
      propType: "WoodenTable_01",
      roomId: "main_lab",
      position: [5.5, 0, 10.6],
      rotationY: Math.PI / 2,
      scale: 1.35,
      hasCollider: true,
      colliderSize: [1.3, 0.9],
    },
    {
      id: "r1-beakers-safe",
      propType: "beaker_tray",
      roomId: "main_lab",
      position: [5.6, 1.05, 10.6],
      rotationY: 0,
      scale: 1,
      hasCollider: false,
    },
    {
      id: "r1-wall-clock",
      propType: "wall_clock",
      roomId: "main_lab",
      position: [0, 3.2, 14.75],
      rotationY: Math.PI,
      scale: 1,
      hasCollider: false,
    },
    // Educational Physics Ch. 1 Wall Posters
    {
      id: "r1-poster-si",
      propType: "poster_si",
      roomId: "main_lab",
      position: [10.75, 2.35, 9.5],
      rotationY: -Math.PI / 2,
      scale: 1,
      hasCollider: false,
    },
    {
      id: "r2-poster-vernier",
      propType: "poster_vernier",
      roomId: "instrument_room",
      position: [-10.75, 2.35, -4.5],
      rotationY: Math.PI / 2,
      scale: 1,
      hasCollider: false,
    },
    {
      id: "r2-poster-screw",
      propType: "poster_screw",
      roomId: "instrument_room",
      position: [10.75, 2.35, -4.5],
      rotationY: -Math.PI / 2,
      scale: 1,
      hasCollider: false,
    },
    // Room 2 & Room 3 Supporting Props
    {
      id: "r2-shelf-corner",
      propType: "Shelf_01",
      roomId: "instrument_room",
      position: [-9.8, 0, -9.2],
      rotationY: Math.PI / 2,
      scale: 1.45,
      hasCollider: true,
      colliderSize: [0.8, 1.4],
    },
    {
      id: "r2-chair-comp",
      propType: "SchoolChair_01",
      roomId: "instrument_room",
      position: [6.4, 0, -5.2],
      rotationY: Math.PI / 2,
      scale: 1.45,
      hasCollider: false,
    },
    {
      id: "r3-chair-prof",
      propType: "SchoolChair_01",
      roomId: "control_room",
      position: [-6.8, 0, -17.6],
      rotationY: -Math.PI / 2,
      scale: 1.5,
      hasCollider: false,
    },
    {
      id: "r3-shelf-archive",
      propType: "Shelf_01",
      roomId: "control_room",
      position: [9.8, 0, -14.2],
      rotationY: -Math.PI / 2,
      scale: 1.45,
      hasCollider: true,
      colliderSize: [0.8, 1.4],
    },
  ],
  interactables: [
    {
      stationNumber: 1,
      id: "whiteboard",
      kind: "whiteboard_si_match",
      roomId: "main_lab",
      roomNameBn: "প্রধান ল্যাব",
      roomNameEn: "Main Lab",
      titleBn: "স্টেশন ১: ল্যাব হোয়াইটবোর্ড",
      titleEn: "Station 1: Lab Whiteboard",
      objectiveBn: "হোয়াইটবোর্ডে ভৌত রাশি ও SI একক মেলাও",
      objectiveEn: "Match physical quantities to SI units on the Whiteboard",
      hintBn: "দৈর্ঘ্যের একক মিটার (m), ভরের কিলোগ্রাম (kg), সময়ের সেকেন্ড (s) ও তড়িৎ প্রবাহের অ্যাম্পিয়ার (A)।",
      hintEn: "Length is meter (m), Mass is kilogram (kg), Time is second (s), Current is ampere (A).",
      rewardCoins: 60,
      rewardXp: 90,
      doorCodeDigit: "7",
      inventoryBadgeBn: "SI একক চাবি (৭)",
      inventoryBadgeEn: "SI Unit Key (7)",
      worldChangeDescBn: "হোয়াইটবোর্ডের সবুজ বাতি জ্বলেছে এবং ল্যাব পাওয়ার বিম চালু হয়েছে!",
      worldChangeDescEn: "Whiteboard turned green and lit the overhead conduit beam!",
      sourceCitationBn: "NCTB পদার্থবিজ্ঞান ২০২৬, পৃষ্ঠা ৬-১০",
      sourceCitationEn: "NCTB Physics 2026, pp. 6-10",
      position: [-6.5, 0, 4.2],
      interactRadius: 3.1,
      cameraFocusPos: [-4.2, 2.35, 7.3],
      cameraLookAt: [-6.5, 2.0, 3.8],
      accentColorHex: "#10b981",
    },
    {
      stationNumber: 2,
      id: "vernier_bench",
      kind: "vernier_caliper_sim",
      roomId: "main_lab",
      roomNameBn: "প্রধান ল্যাব",
      roomNameEn: "Main Lab",
      titleBn: "স্টেশন ২: ওয়ার্কবেঞ্চে ভার্নিয়ার ক্যালিপার্স",
      titleEn: "Station 2: Vernier Caliper Workbench",
      objectiveBn: "ওয়ার্কবেঞ্চে থাকা ভার্নিয়ার ক্যালিপার্স দিয়ে ধাতব দণ্ডের মাপ নাও",
      objectiveEn: "Use the Vernier caliper on the workbench to measure the rod",
      hintBn: "মোট দৈর্ঘ্য L = মূল স্কেল পাঠ (M) + ভার্নিয়ার সমপাতন (V) × ভার্নিয়ার ধ্রুবক (VC)।",
      hintEn: "Total length L = Main Scale (M) + Vernier Coincidence (V) × VC.",
      rewardCoins: 80,
      rewardXp: 120,
      doorCodeDigit: "4",
      inventoryBadgeBn: "ভার্নিয়ার পাঠ কোড (৪)",
      inventoryBadgeEn: "Vernier Code (4)",
      worldChangeDescBn: "ওয়ার্কবেঞ্চের ড্রয়ার স্লাইড করে খুলে গেছে এবং ২য় নিরাপত্তা অঙ্ক মিলেছে!",
      worldChangeDescEn: "Workbench drawer slid open and Code Digit #2 unlocked!",
      sourceCitationBn: "NCTB পদার্থবিজ্ঞান ২০২৬, পৃষ্ঠা ২০-২৩",
      sourceCitationEn: "NCTB Physics 2026, pp. 20-23",
      position: [6.4, 0, 5.2],
      interactRadius: 3.0,
      cameraFocusPos: [4.2, 2.25, 7.6],
      cameraLookAt: [6.4, 1.2, 5.0],
      accentColorHex: "#06b6d4",
    },
    {
      stationNumber: 3,
      id: "screw_gauge",
      kind: "screw_gauge_sim",
      roomId: "instrument_room",
      roomNameBn: "যন্ত্রপাতি কক্ষ",
      roomNameEn: "Instrument Room",
      titleBn: "স্টেশন ৩: স্ক্রু গজ ও শূন্য ত্রুটি",
      titleEn: "Station 3: Screw Gauge & Zero Error",
      objectiveBn: "যন্ত্রপাতি কক্ষে স্ক্রু গজ দিয়ে শূন্য ত্রুটিসহ তারের ব্যাস মাপো",
      objectiveEn: "Read the wire diameter with zero error at the Screw Gauge",
      hintBn: "লঘিষ্ঠ গণন LC = পিচ / বৃত্তাকার স্কেলের ভাগ সংখ্যা। ধনাত্মক ত্রুটি হলে তা বিয়োগ করতে হয়!",
      hintEn: "Least Count = Pitch / Circular divisions. Subtract positive zero error!",
      rewardCoins: 85,
      rewardXp: 130,
      doorCodeDigit: "2",
      inventoryBadgeBn: "স্ক্রু গজ কোড (২)",
      inventoryBadgeEn: "Screw Gauge Code (2)",
      worldChangeDescBn: "ক্যালিব্রেশন বেকন সবুজ হয়েছে এবং যন্ত্রপাতি কক্ষের ৩য় কোড অন হয়েছে!",
      worldChangeDescEn: "Calibration beacon turned emerald and Digit #3 activated!",
      sourceCitationBn: "NCTB পদার্থবিজ্ঞান ২০২৬, পৃষ্ঠা ২৪-২৬",
      sourceCitationEn: "NCTB Physics 2026, pp. 24-26",
      position: [-6.4, 0, -4.4],
      interactRadius: 3.0,
      cameraFocusPos: [-3.9, 2.2, -2.0],
      cameraLookAt: [-6.4, 1.2, -4.4],
      accentColorHex: "#f59e0b",
    },
    {
      stationNumber: 4,
      id: "computer_terminal",
      kind: "computer_terminal_mcq",
      roomId: "instrument_room",
      roomNameBn: "যন্ত্রপাতি কক্ষ",
      roomNameEn: "Instrument Room",
      titleBn: "স্টেশন ৪: কম্পিউটার নিরাপত্তা টার্মিনাল",
      titleEn: "Station 4: Lab Computer Terminal",
      objectiveBn: "কম্পিউটার টার্মিনালে বহুপদী ও অভিন্ন তথ্যভিত্তিক MCQ পাস করো",
      objectiveEn: "Pass multi-statement & common-stem MCQs at the computer terminal",
      hintBn: "মৌলিক রাশি ৭টি (দৈর্ঘ্য, ভর, সময়, তাপমাত্রা, তড়িৎ প্রবাহ, দীপন তীব্রতা, পদার্থের পরিমাণ)।",
      hintEn: "Remember the 7 fundamental quantities; Force and Heat are derived/energy.",
      rewardCoins: 90,
      rewardXp: 140,
      doorCodeDigit: "9",
      inventoryBadgeBn: "সার্ভার পাস (৯)",
      inventoryBadgeEn: "Server Pass (9)",
      worldChangeDescBn: "কম্পিউটারের পর্দা সবুজ হয়েছে এবং ৩ নম্বর কক্ষের নিরাপত্তা রশ্মি বন্ধ হয়েছে!",
      worldChangeDescEn: "Computer screens flashed green and Room 3 laser barrier deactivated!",
      sourceCitationBn: "NCTB পদার্থবিজ্ঞান ২০২৬, পৃষ্ঠা ২৯-৩০",
      sourceCitationEn: "NCTB Physics 2026, pp. 29-30",
      position: [6.5, 0, -5.2],
      interactRadius: 3.0,
      cameraFocusPos: [3.8, 2.1, -3.2],
      cameraLookAt: [6.5, 1.35, -5.2],
      accentColorHex: "#38bdf8",
    },
    {
      stationNumber: 5,
      id: "professor_desk",
      kind: "professor_desk_cq",
      roomId: "control_room",
      roomNameBn: "নিয়ন্ত্রণ কক্ষ",
      roomNameEn: "Control Room",
      titleBn: "স্টেশন ৫: প্রফেসরের ডেস্ক (সৃজনশীল)",
      titleEn: "Station 5: Professor's Desk (Creative Q)",
      objectiveBn: "প্রফেসরের ডেস্কে সৃজনশীল প্রশ্ন (ক, খ, গ, ঘ) ধাপে ধাপে সমাধান করো",
      objectiveEn: "Solve the 4-part Creative Question (a-d) at Professor's Desk",
      hintBn: "গ অংশে n = s / VC = 0.1 / 0.005 = 20 এবং প্রতিটি ভার্নিয়ার ভাগ = 0.95 প্রধান স্কেল ভাগ।",
      hintEn: "In Part c, n = s / VC = 20 divisions equal 19 main divisions (ratio 0.95).",
      rewardCoins: 120,
      rewardXp: 180,
      doorCodeDigit: "5",
      inventoryBadgeBn: "প্রফেসর কার্ড (৫)",
      inventoryBadgeEn: "Professor Keycard (5)",
      worldChangeDescBn: "প্রফেসরের ডেস্কের তালা খুলে ড্রয়ার বেরিয়েছে এবং ৫ম কোড দেখা যাচ্ছে!",
      worldChangeDescEn: "Professor's desk drawer slid open revealing Keycard Digit #5!",
      sourceCitationBn: "NCTB পদার্থবিজ্ঞান ২০২৬, পৃষ্ঠা ৩১ (সৃজনশীল ১)",
      sourceCitationEn: "NCTB Physics 2026, p. 31 (CQ 1)",
      position: [-6.0, 0, -17.0],
      interactRadius: 3.1,
      cameraFocusPos: [-3.4, 2.25, -14.6],
      cameraLookAt: [-6.0, 1.2, -17.0],
      accentColorHex: "#a855f7",
    },
    {
      stationNumber: 6,
      id: "notebook_desk",
      kind: "notebook_desk_vision",
      roomId: "control_room",
      roomNameBn: "নিয়ন্ত্রণ কক্ষ",
      roomNameEn: "Control Room",
      titleBn: "স্টেশন ৬: খাতা যাচাই স্ক্যানার ডেস্ক",
      titleEn: "Station 6: Notebook Proof Scanner Desk",
      objectiveBn: "খাতায় সমাধান লিখে ছবি তুলে স্ক্যানার ডেস্কে যাচাই করো",
      objectiveEn: "Write the solution on paper and scan your notebook photo",
      hintBn: "খাতায় পর্যায়ক্রমে সূত্র লিখে সমীকরণ ও একক পরিষ্কারভাবে উল্লেখ করে ছবি তোলো।",
      hintEn: "Write each derivation step clearly on paper and upload a clear photo.",
      rewardCoins: 130,
      rewardXp: 200,
      doorCodeDigit: "8",
      inventoryBadgeBn: "খাতা প্রুফ (৮)",
      inventoryBadgeEn: "Notebook Proof (8)",
      worldChangeDescBn: "স্ক্যানার রিং সবুজ হয়ে শেষ ৬ষ্ঠ ডিজিটটি দরজার ওপর জ্বলে উঠেছে!",
      worldChangeDescEn: "Scanner beam flashed emerald and lit the 6th Door Code digit!",
      sourceCitationBn: "NCTB পদার্থবিজ্ঞান ২০২৬, পৃষ্ঠা ২৮-৩১",
      sourceCitationEn: "NCTB Physics 2026, pp. 28-31",
      position: [6.0, 0, -17.0],
      interactRadius: 3.1,
      cameraFocusPos: [3.4, 2.25, -14.6],
      cameraLookAt: [6.0, 1.2, -17.0],
      accentColorHex: "#22c55e",
    },
    {
      stationNumber: 7,
      id: "exit_door",
      kind: "exit_door_final",
      roomId: "control_room",
      roomNameBn: "বহির্গমন দরজা",
      roomNameEn: "Exit Security Door",
      titleBn: "স্টেশন ৭: মূল বহির্গমন দরজা",
      titleEn: "Station 7: Main Security Exit Door",
      objectiveBn: "সংগৃহীত ৬ সংখ্যার কোড বসিয়ে চূড়ান্ত যাচাই সম্পন্ন করে ল্যাব থেকে বের হও",
      objectiveEn: "Enter your 6-digit collected code & clear final check to escape",
      hintBn: "১ থেকে ৬ নম্বর স্টেশনের সব সংগৃহীত ডিজিট পরপর বসিয়ে শেষ প্রশ্নটির উত্তর দাও।",
      hintEn: "Enter all 6 collected code digits in order and answer the final Chapter 1 mastery check.",
      rewardCoins: 250,
      rewardXp: 350,
      doorCodeDigit: "X",
      inventoryBadgeBn: "মুক্তির ছাড়পত্র",
      inventoryBadgeEn: "Lab Exit Clearance",
      worldChangeDescBn: "বহির্গমন নিরাপত্তা দরজা দুটি পাশে সরে খুলে গেছে!",
      worldChangeDescEn: "Heavy security blast doors slid wide open into daylight!",
      sourceCitationBn: "NCTB পদার্থবিজ্ঞান ২০২৬, অধ্যায় ১ সম্পূর্ণ",
      sourceCitationEn: "NCTB Physics 2026, Full Ch. 1 Synthesis",
      position: [0, 0, -23.1],
      interactRadius: 3.4,
      cameraFocusPos: [0, 2.35, -18.5],
      cameraLookAt: [0, 2.1, -23.6],
      accentColorHex: "#10b981",
    },
  ],
});

/**
 * Resolves any room ID cleanly onto a reusable Science Lab Kit.
 * Unknown/custom IDs bind Chapter 1 physical layout with custom title overrides.
 */
export function buildLabKitForChapter(
  chapterId: string,
  titleBn?: string,
  titleEn?: string,
  customRoom?: {
    sourceType?: "curriculum" | "custom_upload";
    subjectBn?: string;
    subjectEn?: string;
    worldTheme?: "science_complex" | "ancient_library" | "eco_city";
    storyIntroBn?: string;
    storyIntroEn?: string;
    customStations?: {
      stationNumber: number;
      kind: "mcq" | "short_lock" | "scenario" | "boss_open";
      titleBn: string;
      titleEn: string;
      objectiveBn: string;
      objectiveEn: string;
      hintBn: string;
      hintEn: string;
      sourceCitationBn: string;
      sourceCitationEn: string;
    }[];
  }
): LabLevelKit {
  if (chapterId === "phy-c9-ch01" && customRoom?.sourceType !== "custom_upload") {
    return PHYSICS_CH01_SCIENCE_LAB;
  }

  if (customRoom?.sourceType === "custom_upload" && customRoom.customStations?.length) {
    const templateStations = [
      PHYSICS_CH01_SCIENCE_LAB.interactables[0], // Whiteboard (Room 1)
      PHYSICS_CH01_SCIENCE_LAB.interactables[1], // Desk (Room 1/2)
      PHYSICS_CH01_SCIENCE_LAB.interactables[3], // Computer terminal (Room 2 - opens laser barrier)
      PHYSICS_CH01_SCIENCE_LAB.interactables[4], // Professor desk (Room 3)
      PHYSICS_CH01_SCIENCE_LAB.interactables[6], // Exit door (Final Station)
    ];

    const digits = ["4", "8", "2", "7", "X"];
    const customStationsList = customRoom.customStations.slice(0, 5);
    const mappedInteractables = customStationsList.map((st, idx) => {
      const isLast = idx === customStationsList.length - 1 || st.kind === "boss_open";
      const base = isLast ? templateStations[4] : templateStations[Math.min(idx, 3)];
      return {
        ...base,
        stationNumber: st.stationNumber || idx + 1,
        id: `custom_st_${idx + 1}`,
        titleBn: st.titleBn,
        titleEn: st.titleEn,
        objectiveBn: st.objectiveBn,
        objectiveEn: st.objectiveEn,
        hintBn: st.hintBn,
        hintEn: st.hintEn,
        doorCodeDigit: digits[idx] || "5",
        sourceCitationBn: st.sourceCitationBn,
        sourceCitationEn: st.sourceCitationEn,
        worldChangeDescBn: isLast
          ? "চূড়ান্ত নিরাপত্তা দরজা খুলে গেছে! অভিনন্দন!"
          : `স্টেশন ${idx + 1} সম্পন্ন! কোড ডিজিট [${digits[idx]}] সংগ্রহ হয়েছে।`,
        worldChangeDescEn: isLast
          ? "Exit door unlocked! Escape complete!"
          : `Station ${idx + 1} solved! Code digit [${digits[idx]}] collected.`,
      };
    });

    const codeLen = Math.max(1, mappedInteractables.length - 1);
    const doorCodeFull = mappedInteractables
      .slice(0, codeLen)
      .map((s) => s.doorCodeDigit)
      .join("");

    return LabLevelKitSchema.parse({
      ...PHYSICS_CH01_SCIENCE_LAB,
      id: `lab-kit-custom-${chapterId}`,
      chapterId,
      worldTheme: customRoom.worldTheme || "science_complex",
      classLabelBn: customRoom.subjectBn || "কাস্টম এস্কেপ গেম",
      classLabelEn: customRoom.subjectEn || "Custom Escape Game",
      titleBn: titleBn || "কাস্টম ৩ডি এস্কেপ গেম",
      titleEn: titleEn || "Custom 3D Escape Game",
      storyIntroBn:
        customRoom.storyIntroBn ||
        "স্বাগতম! আমি সাথী। তোমার দেওয়া বিষয় থেকে তৈরি এই ৩ডি এস্কেপ কক্ষ জয় করতে তীর অনুসরণ করে প্রতিটি স্টেশনের চ্যালেঞ্জ সমাধান করো!",
      storyIntroEn:
        customRoom.storyIntroEn ||
        "Welcome! I am Sathi. Follow the green arrow and solve each station generated from your uploaded study material to unlock the exit!",
      interactables: mappedInteractables,
      doorCodeFull,
    });
  }

  return LabLevelKitSchema.parse({
    ...PHYSICS_CH01_SCIENCE_LAB,
    id: `lab-kit-${chapterId}`,
    chapterId,
    titleBn: `${titleBn || chapterId}: ৩ডি এস্কেপ ল্যাব`,
    titleEn: `${titleEn || chapterId}: 3D Escape Lab`,
  });
}
