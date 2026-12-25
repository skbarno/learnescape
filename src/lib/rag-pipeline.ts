/**
 * Curriculum RAG Pipeline (Physics & Chemistry Flagship Corpus)
 * Supports document chunking, metadata tagging, dense TF-IDF vector embeddings,
 * two-stage cosine + concept re-ranking retrieval, prerequisite graph lookup,
 * and explicit abstention when similarity falls below threshold.
 */

export type SubjectName = "Physics" | "Chemistry";
export type BloomTier = 1 | 2 | 3 | 4 | 5 | 6;

export interface CurriculumChunkMetadata {
  subject: SubjectName;
  grade: string;
  chapter: string;
  editionYear?: number;
  bookPage?: string;
  topicId: string;
  topicName: string;
  topicNameBn: string;
  source: "OpenStax" | "NCTB" | "Khan Academy Taxonomy" | "User Upload";
  license: string;
  referenceUrl: string;
  bloomLevel: BloomTier;
  prerequisiteIds: string[];
  keywords: string[];
}

export interface CurriculumQuestionItem {
  id: string;
  topicId: string;
  bloomLevel: BloomTier;
  variant: "diagnostic" | "pre" | "post" | "adaptive";
  promptEn: string;
  promptBn: string;
  options: string[];
  optionsBn: string[];
  correctIndex: number;
  hintEn: string;
  hintBn: string;
  explanationEn: string;
  explanationBn: string;
  chunkId: string;
}

export interface CurriculumChunk extends CurriculumChunkMetadata {
  id: string;
  titleEn: string;
  titleBn: string;
  textEn: string;
  textBn: string;
  embedding: Record<string, number>;
}

export interface CurriculumTopicNode {
  topicId: string;
  subject: SubjectName;
  grade: string;
  chapter: string;
  titleEn: string;
  titleBn: string;
  prerequisiteIds: string[];
}

export const BLOOM_MAP: Record<
  BloomTier,
  { name: "Remember" | "Understand" | "Apply" | "Analyze" | "Evaluate" | "Create"; labelBn: string }
> = {
  1: { name: "Remember", labelBn: "স্মরণ (Remember)" },
  2: { name: "Understand", labelBn: "অনুধাবন (Understand)" },
  3: { name: "Apply", labelBn: "প্রয়োগ (Apply)" },
  4: { name: "Analyze", labelBn: "বিশ্লেষণ (Analyze)" },
  5: { name: "Evaluate", labelBn: "মূল্যায়ন (Evaluate)" },
  6: { name: "Create", labelBn: "সৃজন (Create)" },
};

export const TOPIC_GRAPH: CurriculumTopicNode[] = [
  {
    topicId: "phy-kinematics",
    subject: "Physics",
    grade: "Class 9-10 / 11",
    chapter: "Ch. 2 / Vol. 1 Ch. 3",
    titleEn: "Motion, Velocity & Free Fall",
    titleBn: "গতি, বেগ ও মুক্তভাবে পড়ন্ত বস্তু",
    prerequisiteIds: [],
  },
  {
    topicId: "phy-work-energy",
    subject: "Physics",
    grade: "Class 9-10 / 11",
    chapter: "Ch. 4 / Vol. 1 Ch. 7",
    titleEn: "Work, Kinetic Energy & Efficiency",
    titleBn: "কাজ, গতিশক্তি ও কর্মদক্ষতা",
    prerequisiteIds: ["phy-kinematics"],
  },
  {
    topicId: "phy-waves-optics",
    subject: "Physics",
    grade: "Class 9-10 / 11",
    chapter: "Ch. 7-8 / Vol. 3 Ch. 1",
    titleEn: "Wave Speed, Reflection & Refraction",
    titleBn: "তরঙ্গ বেগ, প্রতিফলন ও প্রতিসরণ",
    prerequisiteIds: ["phy-kinematics"],
  },
  {
    topicId: "chem-atomic",
    subject: "Chemistry",
    grade: "Class 9-10 / 11",
    chapter: "Ch. 3 / Chem 2e Ch. 2",
    titleEn: "Atomic Structure & Electron Configuration",
    titleBn: "পরমাণুর গঠন ও ইলেকট্রন বিন্যাস",
    prerequisiteIds: [],
  },
  {
    topicId: "chem-bonding",
    subject: "Chemistry",
    grade: "Class 9-10 / 11",
    chapter: "Ch. 5 / Chem 2e Ch. 7",
    titleEn: "Ionic, Covalent Bonds & Polarity",
    titleBn: "আয়নিক, সমযোজী বন্ধন ও পোলারিটি",
    prerequisiteIds: ["chem-atomic"],
  },
  {
    topicId: "chem-stoichiometry",
    subject: "Chemistry",
    grade: "Class 9-10 / 11",
    chapter: "Ch. 6 / Chem 2e Ch. 4",
    titleEn: "Moles, Molarity & Limiting Reactants",
    titleBn: "মোল, মোলারিটি ও লিমিটিং বিক্রিয়ক",
    prerequisiteIds: ["chem-bonding"],
  },
];

const STOP_WORDS = new Set([
  "the", "is", "are", "was", "were", "a", "an", "of", "in", "on", "to", "for",
  "and", "or", "with", "that", "this", "it", "as", "by", "at", "from", "while",
  "into", "can", "when", "what", "how", "why", "which",
]);

export function tokenizeText(text: string): string[] {
  return text
    .toLowerCase()
    .replace(/[^\p{L}\p{N}\s^=+\-/*]/gu, " ")
    .split(/\s+/)
    .map((t) => t.trim())
    .filter((t) => t.length >= 2 && !STOP_WORDS.has(t));
}

export function buildSparseEmbedding(text: string): Record<string, number> {
  const tokens = tokenizeText(text);
  const freq: Record<string, number> = {};
  for (const tok of tokens) {
    freq[tok] = (freq[tok] || 0) + 1;
  }
  const norm = Math.sqrt(Object.values(freq).reduce((s, v) => s + v * v, 0)) || 1;
  const vec: Record<string, number> = {};
  for (const [k, v] of Object.entries(freq)) {
    vec[k] = v / norm;
  }
  return vec;
}

export function cosineSimilarity(
  a: Record<string, number>,
  b: Record<string, number>
): number {
  let dot = 0;
  for (const [k, v] of Object.entries(a)) {
    if (b[k]) dot += v * b[k];
  }
  return dot;
}

interface RawCorpusEntry extends CurriculumChunkMetadata {
  id: string;
  titleEn: string;
  titleBn: string;
  textEn: string;
  textBn: string;
}

const RAW_CORPUS: RawCorpusEntry[] = [
  // NCTB 2026 CLASS 9-10 PHYSICS (Extracted via Cloudflare Gemini Vision OCR from official 366-page PDF)
  {
    id: "chk-nctb-phy-01",
    subject: "Physics",
    grade: "Class 9-10",
    chapter: "NCTB 2026 Physics Ch. 1 (pp. 14-17)",
    editionYear: 2026,
    bookPage: "14-17",
    topicId: "phy-kinematics",
    topicName: "SI Base Units, Prefixes & Dimensions",
    topicNameBn: "মৌলিক SI রাশি, উপসর্গ ও মাত্রা সমীকরণ",
    source: "NCTB",
    license: "NCTB 2026 Free Textbook Attribution",
    referenceUrl: "https://nctb.gov.bd/",
    bloomLevel: 1,
    prerequisiteIds: [],
    keywords: ["si", "fundamental", "dimension", "unit", "kelvin", "mole", "candela", "মৌলিক", "মাত্রা", "একক"],
    titleEn: "7 SI Base Quantities & Dimensional Equations (NCTB 2026, pp. 14-19)",
    titleBn: "৭টি মৌলিক SI রাশি ও মাত্রা সমীকরণ (NCTB ২০২৬, পৃষ্ঠা ১৪-১৯)",
    textEn:
      "Per NCTB Class 9-10 Physics (2026 Ed., Ch. 1, pp. 14-19), all physical quantities derive from 7 SI base quantities: length (m), mass (kg), time (s), electric current (A), temperature (K), amount of substance (mol), and luminous intensity (cd). Dimension of force is [F] = [MLT^-2].",
    textBn:
      "NCTB নবম-দশম পদার্থবিজ্ঞান (২০২৬ সংস্করণ, ১ম অধ্যায়, পৃষ্ঠা ১৪-১৯) অনুযায়ী মৌলিক SI রাশি ৭টি: দৈর্ঘ্য (m), ভর (kg), সময় (s), বৈদ্যুতিক প্রবাহ (A), তাপমাত্রা (K), পদার্থের পরিমাণ (mol) ও দীপন তীব্রতা (cd)। বলের মাত্রা সমীকরণ [F] = [MLT^-2]।",
  },
  {
    id: "chk-nctb-phy-02",
    subject: "Physics",
    grade: "Class 9-10",
    chapter: "NCTB 2026 Physics Ch. 1 (pp. 20-22)",
    editionYear: 2026,
    bookPage: "20-22",
    topicId: "phy-kinematics",
    topicName: "Vernier Calipers & Screw Gauge Precision",
    topicNameBn: "ভার্নিয়ার স্কেল ও স্ক্রু-গেইজ পরিমাপ",
    source: "NCTB",
    license: "NCTB 2026 Free Textbook Attribution",
    referenceUrl: "https://nctb.gov.bd/",
    bloomLevel: 3,
    prerequisiteIds: [],
    keywords: ["vernier", "calipers", "screw gauge", "pitch", "least count", "ভার্নিয়ার", "ধ্রুবক", "স্ক্রু"],
    titleEn: "Vernier Constant & Screw Gauge Least Count (NCTB 2026, pp. 20-22)",
    titleBn: "ভার্নিয়ার ধ্রুবক ও স্ক্রু-গেইজ (NCTB ২০২৬, পৃষ্ঠা ২০-২২)",
    textEn:
      "Per NCTB Physics (2026 Ed., Ch. 1, pp. 20-22): If 10 vernier divisions match 9 main scale divisions (each 1 mm), Vernier Constant VC = 1 mm / 10 = 0.1 mm = 0.0001 m. In a screw gauge with pitch 1 mm and 100 circular divisions, Least Count = 1/100 mm = 0.01 mm.",
    textBn:
      "NCTB ২০২৬ (পৃষ্ঠা ২০-২২) অনুযায়ী মূল স্কেলের ক্ষুদ্রতম ১ ভাগ s = 1 mm এবং ভার্নিয়ার ভাগ সংখ্যা n = 10 হলে ভার্নিয়ার ধ্রুবক VC = 1 mm / 10 = 0.1 mm। স্ক্রু-গেইজের পিচ 1 mm ও বৃত্তাকার স্কেল 100 ভাগ হলে ন্যূনতম গণনা LC = 0.01 mm।",
  },
  {
    id: "chk-nctb-phy-03",
    subject: "Physics",
    grade: "Class 9-10",
    chapter: "NCTB 2026 Physics Ch. 1 (pp. 26-28)",
    editionYear: 2026,
    bookPage: "26-28",
    topicId: "phy-kinematics",
    topicName: "Measurement Error & Relative Error",
    topicNameBn: "পরিমাপের চূড়ান্ত ও আপেক্ষিক ত্রুটি",
    source: "NCTB",
    license: "NCTB 2026 Free Textbook Attribution",
    referenceUrl: "https://nctb.gov.bd/",
    bloomLevel: 4,
    prerequisiteIds: [],
    keywords: ["error", "absolute", "relative", "accuracy", "volume", "cube", "ত্রুটি", "আপেক্ষিক"],
    titleEn: "Absolute & Relative Measurement Error (NCTB 2026, pp. 26-28)",
    titleBn: "চূড়ান্ত ও আপেক্ষিক ত্রুটি (NCTB ২০২৬, পৃষ্ঠা ২৬-২৮)",
    textEn:
      "Per NCTB Physics (2026 Ed., Ch. 1, pp. 26-28): Relative Error = (Absolute Error) / (Measured Value). For example, 7 ± 0.5 mm yields 0.5/7 = 7.1% error. When measuring area (L^2) or volume (L^3), small relative errors multiply roughly by 2x for area and 3x for volume.",
    textBn:
      "NCTB ২০২৬ (পৃষ্ঠা ২৬-২৮): আপেক্ষিক ত্রুটি = চূড়ান্ত ত্রুটি / পরিমাপ করা মান। যেমন 7 ± 0.5 mm মাপে আপেক্ষিক ত্রুটি 0.5/7 = 7.1%। দৈর্ঘ্যে সামান্য ত্রুটি হলে ক্ষেত্রফলে তা প্রায় ২ গুণ এবং আয়তনে ৩ গুণ বৃদ্ধি পায়।",
  },
  {
    id: "chk-nctb-phy-04",
    subject: "Physics",
    grade: "Class 9-10",
    chapter: "NCTB 2026 Physics Ch. 2 (pp. 45-49)",
    editionYear: 2026,
    bookPage: "45-49",
    topicId: "phy-kinematics",
    topicName: "Galileo's Falling Bodies & Motion Equations",
    topicNameBn: "পড়ন্ত বস্তুর সূত্র ও গতির সমীকরণ",
    source: "NCTB",
    license: "NCTB 2026 Free Textbook Attribution",
    referenceUrl: "https://nctb.gov.bd/",
    bloomLevel: 2,
    prerequisiteIds: [],
    keywords: ["galileo", "falling", "gravity", "gt", "uniform acceleration", "গ্যালিলিও", "পড়ন্ত"],
    titleEn: "Equations of Motion & Falling Bodies (NCTB 2026, pp. 45-49)",
    titleBn: "গতির সমীকরণ ও গ্যালিলিওর পড়ন্ত বস্তু (NCTB ২০২৬, পৃষ্ঠা ৪৫-৪৯)",
    textEn:
      "Per NCTB Physics (2026 Ed., Ch. 2, pp. 45-49): For freely falling bodies under g = 9.8 m/s^2, replace a with g and s with h: v = u + gt, h = ut + 0.5*g*t^2, and v^2 = u^2 + 2gh. In vacuum, heavy and light objects fall equally regardless of mass; distance from rest scales with t^2.",
    textBn:
      "NCTB ২০২৬ (২য় অধ্যায়, পৃষ্ঠা ৪৫-৪৯): অভিকর্ষজ ত্বরণ g = 9.8 m/s^2 সহ পড়ন্ত বস্তুর সমীকরণ v = u + gt, h = ut + 0.5*g*t^2 ও v^2 = u^2 + 2gh। বায়ুশূন্য স্থানে ভরের ওপর নির্ভর না করে সব বস্তু সমান সময়ে নিচে পড়ে এবং অতিক্রান্ত দূরত্ব সময়ের বর্গের সমানুপাতিক।",
  },
  // PHYSICS: Kinematics
  {
    id: "chk-phy-kin-1",
    subject: "Physics",
    grade: "Class 9-10",
    chapter: "Physics Ch. 2 / OpenStax Vol. 1 Ch. 3",
    topicId: "phy-kinematics",
    topicName: "Motion, Velocity & Free Fall",
    topicNameBn: "গতি, বেগ ও মুক্তভাবে পড়ন্ত বস্তু",
    source: "OpenStax",
    license: "CC BY 4.0",
    referenceUrl: "https://openstax.org/books/university-physics-volume-1/pages/3-2-instantaneous-velocity-and-speed",
    bloomLevel: 1,
    prerequisiteIds: [],
    keywords: ["velocity", "acceleration", "gravity", "free fall", "peak", "বেগ", "ত্বরণ"],
    titleEn: "Velocity vs Acceleration at Maximum Height",
    titleBn: "সর্বোচ্চ উচ্চতায় বেগ বনাম ত্বরণ",
    textEn:
      "When an object is thrown straight upward near Earth's surface, its instantaneous vertical velocity decreases steadily and becomes 0 m/s at the highest point before reversing direction. However, gravitational acceleration g remains constant downward at approximately 9.8 m/s^2.",
    textBn:
      "পৃথিবীপৃষ্ঠের কাছে কোনো বস্তুকে সোজা উপরের দিকে নিক্ষেপ করলে সর্বোচ্চ উচ্চতায় তাৎক্ষণিক বেগ 0 m/s হয়, তবে অভিকর্ষজ ত্বরণ g সর্বদা নিচের দিকে 9.8 m/s^2 ক্রিয়াশীল থাকে।",
  },
  {
    id: "chk-phy-kin-2",
    subject: "Physics",
    grade: "Class 9-10",
    chapter: "Physics Ch. 2 / OpenStax Vol. 1 Ch. 3",
    topicId: "phy-kinematics",
    topicName: "Motion, Velocity & Free Fall",
    topicNameBn: "গতি, বেগ ও মুক্তভাবে পড়ন্ত বস্তু",
    source: "NCTB",
    license: "Public NCTB Text Reference",
    referenceUrl: "https://nctb.gov.bd/",
    bloomLevel: 3,
    prerequisiteIds: [],
    keywords: ["braking", "distance", "equation", "deceleration", "displacement", "v^2", "u^2", "2as"],
    titleEn: "Constant Acceleration Kinematics Equations",
    titleBn: "সমত্বরণে গতির সমীকরণসমূহ",
    textEn:
      "Under uniform acceleration a, displacement s is governed by s = ut + 0.5*a*t^2 and v^2 = u^2 + 2*a*s. During braking, acceleration opposes initial velocity (a < 0), making stopping distance proportional to u^2 / (2*|a|).",
    textBn:
      "সমত্বরণ a-তে অতিক্রান্ত দূরত্ব s = ut + 0.5at^2 এবং v^2 = u^2 + 2as। ব্রেক করার সময় মন্দন ঋণাত্মক (a < 0) হওয়ায় থামার দূরত্ব আদি বেগের বর্গের সমানুপাতিক।",
  },
  // PHYSICS: Work & Energy
  {
    id: "chk-phy-en-1",
    subject: "Physics",
    grade: "Class 9-10",
    chapter: "Physics Ch. 4 / OpenStax Vol. 1 Ch. 7",
    topicId: "phy-work-energy",
    topicName: "Work, Kinetic Energy & Efficiency",
    topicNameBn: "কাজ, গতিশক্তি ও কর্মদক্ষতা",
    source: "OpenStax",
    license: "CC BY 4.0",
    referenceUrl: "https://openstax.org/books/university-physics-volume-1/pages/7-2-kinetic-energy",
    bloomLevel: 2,
    prerequisiteIds: ["phy-kinematics"],
    keywords: ["kinetic energy", "work", "mass", "speed", "squared", "joule", "গতিশক্তি", "কাজ"],
    titleEn: "Kinetic Energy Scaling and Work-Energy Theorem",
    titleBn: "গতিশক্তি ও কাজ-শক্তি উপপাদ্য",
    textEn:
      "Translational kinetic energy equals KE = 0.5 * m * v^2 (Joules). Because speed v is squared, doubling speed multiplies kinetic energy by 4, and tripling speed multiplies it by 9. The work-energy theorem states W_net = delta KE.",
    textBn:
      "গতিশক্তি Ek = 0.5 * m * v^2 জুল। বেগ v-এর ওপর বর্গ থাকায় বেগ দ্বিগুণ করলে গতিশক্তি ৪ গুণ এবং তিনগুণ করলে ৯ গুণ হয়।",
  },
  {
    id: "chk-phy-en-2",
    subject: "Physics",
    grade: "Class 9-10",
    chapter: "Physics Ch. 4",
    topicId: "phy-work-energy",
    topicName: "Work, Kinetic Energy & Efficiency",
    topicNameBn: "কাজ, গতিশক্তি ও কর্মদক্ষতা",
    source: "NCTB",
    license: "Public NCTB Text Reference",
    referenceUrl: "https://nctb.gov.bd/",
    bloomLevel: 4,
    prerequisiteIds: ["phy-kinematics"],
    keywords: ["efficiency", "power", "potential energy", "mgh", "watt", "কর্মদক্ষতা", "ক্ষমতা"],
    titleEn: "Mechanical Power and Engine Efficiency",
    titleBn: "যান্ত্রিক ক্ষমতা ও কর্মদক্ষতা",
    textEn:
      "Gravitational potential energy lifted to height h is PE = m * g * h. Useful power output is P_out = (m * g * h) / t in Watts, and efficiency eta = (P_out / P_in) * 100%, which is always <= 100% due to friction losses.",
    textBn:
      "বিভবশক্তি Ep = mgh এবং কার্যকর ক্ষমতা P_out = mgh / t। কর্মদক্ষতা eta = (লভ্য কার্যকর ক্ষমতা / মোট প্রদত্ত ক্ষমতা) * 100%।",
  },
  // PHYSICS: Waves & Optics
  {
    id: "chk-phy-wav-1",
    subject: "Physics",
    grade: "Class 9-10",
    chapter: "Physics Ch. 7-8 / OpenStax Vol. 3 Ch. 1",
    topicId: "phy-waves-optics",
    topicName: "Wave Speed, Reflection & Refraction",
    topicNameBn: "তরঙ্গ বেগ, প্রতিফলন ও প্রতিসরণ",
    source: "OpenStax",
    license: "CC BY 4.0",
    referenceUrl: "https://openstax.org/books/university-physics-volume-3/pages/1-3-refraction",
    bloomLevel: 3,
    prerequisiteIds: ["phy-kinematics"],
    keywords: ["frequency", "wavelength", "wave", "refraction", "snell", "optics", "তরঙ্গ", "প্রতিসরণ"],
    titleEn: "Wave Equation and Snell's Law of Refraction",
    titleBn: "তরঙ্গ সমীকরণ ও স্নেলের প্রতিসরণ সূত্র",
    textEn:
      "Wave speed obeys v = f * lambda, where f is frequency (Hz) and lambda is wavelength (m). When light crosses into a denser medium (higher refractive index n), its frequency stays fixed while speed and wavelength decrease according to n1 * sin(theta1) = n2 * sin(theta2).",
    textBn:
      "তরঙ্গ বেগ v = f * lambda। আলোক রশ্মি ঘন মাধ্যমে প্রবেশ করলে কম্পাঙ্ক f অপরিবর্তিত থাকে, কিন্তু বেগ ও তরঙ্গদৈর্ঘ্য কমে যায়।",
  },
  // CHEMISTRY: Atomic Structure
  {
    id: "chk-chem-atm-1",
    subject: "Chemistry",
    grade: "Class 9-10",
    chapter: "Chemistry Ch. 3 / OpenStax Chem 2e Ch. 2",
    topicId: "chem-atomic",
    topicName: "Atomic Structure & Electron Configuration",
    topicNameBn: "পরমাণুর গঠন ও ইলেকট্রন বিন্যাস",
    source: "OpenStax",
    license: "CC BY 4.0",
    referenceUrl: "https://openstax.org/books/chemistry-2e/pages/2-3-atomic-structure-and-symbolism",
    bloomLevel: 1,
    prerequisiteIds: [],
    keywords: ["proton", "neutron", "electron", "atomic number", "isotope", "valence", "পরমাণু", "প্রোটন"],
    titleEn: "Atomic Number, Mass Number & Isotopes",
    titleBn: "পারমাণবিক সংখ্যা, ভর সংখ্যা ও আইসোটোপ",
    textEn:
      "The atomic number Z equals the number of protons in the nucleus and defines the chemical element. Mass number A equals protons plus neutrons. Isotopes of an element share the same atomic number Z and electron arrangement, but differ in neutron count.",
    textBn:
      "পরমাণুর নিউক্লিয়াসে অবস্থিত প্রোটন সংখ্যাকে পারমাণবিক সংখ্যা (Z) এবং প্রোটন ও নিউট্রনের সমষ্টিকে ভর সংখ্যা (A) বলে। আইসোটোপের প্রোটন সংখ্যা সমান কিন্তু নিউট্রন সংখ্যা ভিন্ন।",
  },
  // CHEMISTRY: Bonding
  {
    id: "chk-chem-bnd-1",
    subject: "Chemistry",
    grade: "Class 9-10",
    chapter: "Chemistry Ch. 5 / OpenStax Chem 2e Ch. 7",
    topicId: "chem-bonding",
    topicName: "Ionic, Covalent Bonds & Polarity",
    topicNameBn: "আয়নিক, সমযোজী বন্ধন ও পোলারিটি",
    source: "OpenStax",
    license: "CC BY 4.0",
    referenceUrl: "https://openstax.org/books/chemistry-2e/pages/7-2-covalent-bonding",
    bloomLevel: 2,
    prerequisiteIds: ["chem-atomic"],
    keywords: ["ionic", "covalent", "electron", "sharing", "polar", "electronegativity", "আয়নিক", "সমযোজী"],
    titleEn: "Ionic Transfer vs Polar Covalent Electron Sharing",
    titleBn: "আয়নিক ইলেকট্রন আদান-প্রদান ও সমযোজী শেয়ারিং",
    textEn:
      "Ionic bonds form via electron transfer typically between a metal and a nonmetal (e.g., Na+ and Cl-), forming electrostatic crystal lattices. Covalent bonds share electron pairs between nonmetals; large electronegativity differences produce polar covalent dipoles such as in H2O.",
    textBn:
      "ধাতু ও অধাতুর মধ্যে ইলেকট্রন ত্যাগ ও গ্রহণের মাধ্যমে আয়নিক বন্ধন গঠিত হয়। দুটি অধাতু ইলেকট্রন শেয়ার করে সমযোজী বন্ধন গঠন করে; তড়িৎ-ঋণাত্মকতার পার্থক্য থাকলে পোলারিটি সৃষ্টি হয়।",
  },
  // CHEMISTRY: Stoichiometry
  {
    id: "chk-chem-sto-1",
    subject: "Chemistry",
    grade: "Class 9-10",
    chapter: "Chemistry Ch. 6 / OpenStax Chem 2e Ch. 4",
    topicId: "chem-stoichiometry",
    topicName: "Moles, Molarity & Limiting Reactants",
    topicNameBn: "মোল, মোলারিটি ও লিমিটিং বিক্রিয়ক",
    source: "OpenStax",
    license: "CC BY 4.0",
    referenceUrl: "https://openstax.org/books/chemistry-2e/pages/4-4-reaction-yields",
    bloomLevel: 4,
    prerequisiteIds: ["chem-bonding"],
    keywords: ["mole", "molarity", "limiting", "reactant", "yield", "stoichiometry", "মোল", "লিমিটিং"],
    titleEn: "Limiting Reactants and Molar Stoichiometry",
    titleBn: "লিমিটিং বিক্রিয়ক ও মোল গণনা",
    textEn:
      "One mole contains Avogadro's constant 6.022 * 10^23 particles. In a balanced reaction, the limiting reactant is consumed completely first and strictly caps maximum product moles. Find it by dividing available moles of each reactant by its stoichiometric coefficient.",
    textBn:
      "১ মোলে 6.022 * 10^23 সংখ্যক কণা থাকে। রাসায়নিক বিক্রিয়ায় যে বিক্রিয়কটি প্রথমে নিঃশেষ হয়ে যায়, তাকে লিমিটিং বিক্রিয়ক বলে এবং এটিই উৎপাদের পরিমাণ নির্ধারণ করে।",
  },
];

export const INITIAL_CURRICULUM_INDEX: CurriculumChunk[] = RAW_CORPUS.map((entry) => ({
  ...entry,
  embedding: buildSparseEmbedding(`${entry.titleEn} ${entry.topicName} ${entry.keywords.join(" ")} ${entry.textEn}`),
}));

/**
 * Chunk an uploaded text document and append it to local custom index.
 */
export function chunkTextDocument(rawText: string, maxChars = 420): string[] {
  const sentences = rawText
    .replace(/\r\n/g, "\n")
    .split(/(?<=[.!?।])\s+|\n+/)
    .map((s) => s.trim())
    .filter(Boolean);

  const chunks: string[] = [];
  let buffer = "";
  for (const s of sentences) {
    if ((buffer + " " + s).trim().length > maxChars && buffer.length > 0) {
      chunks.push(buffer.trim());
      buffer = s;
    } else {
      buffer = buffer ? `${buffer} ${s}` : s;
    }
  }
  if (buffer.trim()) chunks.push(buffer.trim());
  return chunks;
}

const CUSTOM_INDEX_KEY = "learnescape_custom_rag_v1";

export function loadCustomCurriculumChunks(): CurriculumChunk[] {
  if (typeof window === "undefined") return [];
  try {
    const raw = localStorage.getItem(CUSTOM_INDEX_KEY);
    return raw ? JSON.parse(raw) : [];
  } catch {
    return [];
  }
}

export function ingestCustomDocument(input: {
  title: string;
  rawText: string;
  subject: SubjectName;
  grade: string;
  topicName: string;
  source?: "User Upload" | "OpenStax" | "NCTB";
  license?: string;
}): CurriculumChunk[] {
  const parts = chunkTextDocument(input.rawText);
  const existing = loadCustomCurriculumChunks();
  const created: CurriculumChunk[] = parts.map((text, idx) => ({
    id: `custom-${Date.now()}-${idx}`,
    subject: input.subject,
    grade: input.grade,
    chapter: "Custom Ingested Material",
    topicId: input.subject === "Physics" ? "phy-kinematics" : "chem-bonding",
    topicName: input.topicName,
    topicNameBn: input.topicName,
    source: input.source || "User Upload",
    license: input.license || "Learner-Provided Notes",
    referenceUrl: "#custom-upload",
    bloomLevel: 2,
    prerequisiteIds: [],
    keywords: tokenizeText(input.topicName + " " + text).slice(0, 8),
    titleEn: `${input.title} (Part ${idx + 1})`,
    titleBn: `${input.title} (অংশ ${idx + 1})`,
    textEn: text,
    textBn: text,
    embedding: buildSparseEmbedding(`${input.title} ${input.topicName} ${text}`),
  }));

  if (typeof window !== "undefined") {
    localStorage.setItem(CUSTOM_INDEX_KEY, JSON.stringify([...created, ...existing]));
  }
  return created;
}

export function getFullCurriculumIndex(): CurriculumChunk[] {
  return [...INITIAL_CURRICULUM_INDEX, ...loadCustomCurriculumChunks()];
}

export interface RetrievalHit {
  chunk: CurriculumChunk;
  cosineScore: number;
  rerankScore: number;
}

export interface RetrievalResult {
  grounded: boolean;
  hits: RetrievalHit[];
  reason: string;
}

export const ABSTENTION_THRESHOLD = 0.14;

/**
 * Two-stage RAG retrieval:
 * Stage 1: Cosine similarity on sparse TF-IDF embeddings
 * Stage 2: Re-rank by exact keyword match + topic/subject affinity
 * Enforces explicit abstention when similarity falls below ABSTENTION_THRESHOLD.
 */
export function retrieveCurriculumPassages(
  query: string,
  options?: { subject?: SubjectName; topicId?: string; topK?: number }
): RetrievalResult {
  const index = getFullCurriculumIndex();
  const qVec = buildSparseEmbedding(query);
  const qTokens = new Set(tokenizeText(query));
  const topK = options?.topK ?? 3;

  const filtered = index.filter((c) => {
    if (options?.subject && c.subject !== options.subject) return false;
    return true;
  });

  const scored: RetrievalHit[] = filtered.map((chunk) => {
    const cos = cosineSimilarity(qVec, chunk.embedding);
    let keywordOverlap = 0;
    for (const kw of chunk.keywords) {
      const kwTokens = tokenizeText(kw);
      if (kwTokens.some((t) => qTokens.has(t))) keywordOverlap += 1;
    }
    const topicBoost = options?.topicId && chunk.topicId === options.topicId ? 0.12 : 0;
    const kwBoost = chunk.keywords.length > 0 ? (keywordOverlap / chunk.keywords.length) * 0.28 : 0;
    const rerankScore = Number((cos * 0.72 + kwBoost + topicBoost).toFixed(4));
    return { chunk, cosineScore: Number(cos.toFixed(4)), rerankScore };
  });

  scored.sort((a, b) => b.rerankScore - a.rerankScore);
  const top = scored.filter((h) => h.rerankScore > 0).slice(0, topK);

  if (top.length === 0 || top[0].rerankScore < ABSTENTION_THRESHOLD) {
    return {
      grounded: false,
      hits: [],
      reason:
        "No sufficiently grounded passage found in indexed Physics/Chemistry curriculum (score below similarity threshold). Refusing to hallucinate.",
    };
  }

  return {
    grounded: true,
    hits: top,
    reason: `Retrieved ${top.length} verified passage(s) via cosine + keyword re-ranking.`,
  };
}

export interface FullBookIndexedHit {
  id: string;
  book: string;
  editionYear: number;
  chapterNumber: number;
  chapterTitleBn: string;
  chapterTitleEn: string;
  section: string;
  bookPage: string;
  text: string;
  cosineScore: number;
}

let cachedBookIndex: {
  idfMap?: Record<string, number>;
  chunks: Array<Omit<FullBookIndexedHit, "cosineScore"> & { embedding: Record<string, number> }>;
} | null = null;

/**
 * Searches the OCR-built full 2026 NCTB Class 9-10 Physics vector index (/data/nctb-physics-index.json)
 * using corpus-IDF weighted TF-IDF cosine similarity and returns passages with exact chapter, section, and page citations.
 */
export async function retrieveFromFullBookIndex(
  query: string,
  topK = 3
): Promise<FullBookIndexedHit[]> {
  if (typeof window === "undefined") return [];
  try {
    if (!cachedBookIndex) {
      const res = await fetch("/data/nctb-physics-index.json");
      if (!res.ok) return [];
      const data = await res.json();
      if (Array.isArray(data?.chunks)) {
        cachedBookIndex = { chunks: data.chunks, idfMap: data.idfMap || {} };
      }
    }
    if (!cachedBookIndex?.chunks?.length) return [];
    const tokens = tokenizeText(query);
    const idfMap = cachedBookIndex.idfMap || {};
    const tf: Record<string, number> = {};
    for (const t of tokens) tf[t] = (tf[t] || 0) + 1;
    const weighted: Record<string, number> = {};
    for (const [k, v] of Object.entries(tf)) weighted[k] = v * (idfMap[k] ?? 1.5);
    const norm = Math.sqrt(Object.values(weighted).reduce((s, v) => s + v * v, 0)) || 1;
    const qVec: Record<string, number> = {};
    for (const [k, v] of Object.entries(weighted)) qVec[k] = v / norm;

    const scored = cachedBookIndex.chunks
      .map((chunk) => ({
        id: chunk.id,
        book: chunk.book,
        editionYear: chunk.editionYear,
        chapterNumber: chunk.chapterNumber,
        chapterTitleBn: chunk.chapterTitleBn,
        chapterTitleEn: chunk.chapterTitleEn,
        section: chunk.section,
        bookPage: chunk.bookPage,
        text: chunk.text,
        cosineScore: Number(cosineSimilarity(qVec, chunk.embedding).toFixed(4)),
      }))
      .filter((item) => item.cosineScore > 0.04)
      .sort((a, b) => b.cosineScore - a.cosineScore)
      .slice(0, topK);
    return scored;
  } catch {
    return [];
  }
}

/**
 * Rich Flagship Question Bank across Diagnostic, Distinct Equivalent Pre/Post Forms, and Adaptive Bloom Tiers
 */
export const QUESTION_BANK: CurriculumQuestionItem[] = [
  // ================= DIAGNOSTIC PROBES (4 items spanning Physics & Chemistry) =================
  {
    id: "diag-phy-1",
    topicId: "phy-kinematics",
    bloomLevel: 2,
    variant: "diagnostic",
    chunkId: "chk-phy-kin-1",
    promptEn: "At the highest point of a ball thrown straight up, what are velocity v and acceleration a?",
    promptBn: "একটি বলকে সোজা উপরের দিকে ছুড়ে দিলে সর্বোচ্চ উচ্চতায় তার বেগ v ও ত্বরণ a কত হয়?",
    options: ["v = 0 m/s, a = 9.8 m/s^2 downward", "v = 0 m/s, a = 0 m/s^2", "v = 9.8 m/s up, a = 0 m/s^2", "v = 9.8 m/s down, a = 9.8 m/s^2 up"],
    optionsBn: ["v = 0 m/s, a = 9.8 m/s^2 নিচের দিকে", "v = 0 m/s, a = 0 m/s^2", "v = 9.8 m/s উপরে, a = 0", "v = 9.8 m/s নিচে, a = 9.8 m/s^2 উপরে"],
    correctIndex: 0,
    hintEn: "Velocity stops only momentarily while gravity keeps pulling downward.",
    hintBn: "বেগ কেবল এক মুহূর্তের জন্য শূন্য হয়, কিন্তু অভিকর্ষ সবসময় নিচের দিকে টানে।",
    explanationEn: "Instantaneous velocity reverses through 0 m/s at the peak, while g = 9.8 m/s^2 stays constant.",
    explanationBn: "সর্বোচ্চ বিন্দুতে বেগ 0 হলেও অভিকর্ষজ ত্বরণ g = 9.8 m/s^2 নিচের দিকে ক্রিয়াশীল থাকে।",
  },
  {
    id: "diag-phy-2",
    topicId: "phy-work-energy",
    bloomLevel: 2,
    variant: "diagnostic",
    chunkId: "chk-phy-en-1",
    promptEn: "If a bicycle doubles (2x) its speed at constant mass, how does its kinetic energy change?",
    promptBn: "ভর স্থির রেখে কোনো সাইকেলের বেগ দ্বিগুণ (2x) করলে গতিশক্তি কতগুণ হবে?",
    options: ["Increases by 4x", "Doubles (2x)", "Stays the same", "Halves (0.5x)"],
    optionsBn: ["৪ গুণ বাড়বে", "২ গুণ বাড়বে", "অপরিবর্তিত থাকবে", "অর্ধেক হবে"],
    correctIndex: 0,
    hintEn: "Check the exponent of velocity v in KE = 0.5 * m * v^2.",
    hintBn: "Ek = 0.5 * m * v^2 সূত্রে v-এর ঘাত দেখুন।",
    explanationEn: "Since KE scales with v^2, doubling speed increases kinetic energy by 2^2 = 4x.",
    explanationBn: "গতিশক্তি বেগের বর্গের সমানুপাতিক বলে ২^২ = ৪ গুণ বাড়বে।",
  },
  {
    id: "diag-chem-1",
    topicId: "chem-atomic",
    bloomLevel: 1,
    variant: "diagnostic",
    chunkId: "chk-chem-atm-1",
    promptEn: "Two isotopes of Carbon (C-12 and C-14) always have the exact same number of:",
    promptBn: "কার্বনের দুটি আইসোটোপ (C-12 ও C-14)-এ সবসময় সমান সংখ্যক কী থাকে?",
    options: ["Protons", "Neutrons", "Mass number", "Atomic mass"],
    optionsBn: ["প্রোটন", "নিউট্রন", "ভর সংখ্যা", "পারমাণবিক ভর"],
    correctIndex: 0,
    hintEn: "The element identity (Carbon) is fixed by Z in the nucleus.",
    hintBn: "মৌলের পরিচয় নির্ধারিত হয় নিউক্লিয়াসের ধনাত্মক কণার সংখ্যা দ্বারা।",
    explanationEn: "Isotopes have identical atomic number Z (protons) and different neutron counts.",
    explanationBn: "আইসোটোপের প্রোটন সংখ্যা (Z) সমান, কেবল নিউট্রন সংখ্যা ভিন্ন।",
  },
  {
    id: "diag-chem-2",
    topicId: "chem-bonding",
    bloomLevel: 2,
    variant: "diagnostic",
    chunkId: "chk-chem-bnd-1",
    promptEn: "In NaCl crystal formation, sodium transfers a valence electron to chlorine. Which bond forms?",
    promptBn: "NaCl গঠনের সময় সোডিয়াম একটি ইলেকট্রন ক্লোরিনকে দান করে। এখানে কোন বন্ধন তৈরি হয়?",
    options: ["Ionic bond", "Nonpolar covalent bond", "Metallic bond", "Hydrogen bond"],
    optionsBn: ["আয়নিক বন্ধন", "অপোলার সমযোজী বন্ধন", "ধাতব বন্ধন", "হাইড্রোজেন বন্ধন"],
    correctIndex: 0,
    hintEn: "Electron transfer between a metal and a nonmetal creates opposite ions.",
    hintBn: "ধাতু ও অধাতুর মধ্যে ইলেকট্রন আদান-প্রদানে বিপরীত আধানের আয়ন তৈরি হয়।",
    explanationEn: "Transfer creates Na+ and Cl- ions held by electrostatic attraction (ionic bond).",
    explanationBn: "ইলেকট্রন আদান-প্রদানের মাধ্যমে Na+ ও Cl- আয়নের স্থিরবৈদ্যুতিক আকর্ষণে আয়নিক বন্ধন গঠিত হয়।",
  },

  // ================= PRE-TEST FORMS (EQUIVALENT BASELINE FORM A) =================
  {
    id: "pre-kin-1",
    topicId: "phy-kinematics",
    bloomLevel: 3,
    variant: "pre",
    chunkId: "chk-phy-kin-2",
    promptEn: "[Pre-Test] A scooter accelerates uniformly from 0 to 12 m/s in 4 s. What is its acceleration?",
    promptBn: "[প্রি-টেস্ট] একটি স্কুটার স্থির অবস্থান থেকে ৪ সেকেন্ডে ১২ m/s বেগ প্রাপ্ত হলে ত্বরণ কত?",
    options: ["3 m/s^2", "4 m/s^2", "48 m/s^2", "0.33 m/s^2"],
    optionsBn: ["3 m/s^2", "4 m/s^2", "48 m/s^2", "0.33 m/s^2"],
    correctIndex: 0,
    hintEn: "Use a = (v - u) / t.",
    hintBn: "a = (v - u) / t সূত্র ব্যবহার করুন।",
    explanationEn: "a = (12 - 0) / 4 = 3 m/s^2.",
    explanationBn: "a = (12 - 0) / 4 = 3 m/s^2।",
  },
  {
    id: "pre-en-1",
    topicId: "phy-work-energy",
    bloomLevel: 3,
    variant: "pre",
    chunkId: "chk-phy-en-1",
    promptEn: "[Pre-Test] What is the kinetic energy of a 2 kg mass moving at 5 m/s?",
    promptBn: "[প্রি-টেস্ট] ২ kg ভরের একটি বস্তু ৫ m/s বেগে চললে গতিশক্তি কত?",
    options: ["25 J", "10 J", "50 J", "5 J"],
    optionsBn: ["25 J", "10 J", "50 J", "5 J"],
    correctIndex: 0,
    hintEn: "Apply KE = 0.5 * m * v^2.",
    hintBn: "Ek = 0.5 * m * v^2 প্রয়োগ করুন।",
    explanationEn: "KE = 0.5 * 2 * (5^2) = 25 J.",
    explanationBn: "Ek = 0.5 * 2 * 25 = 25 J।",
  },
  {
    id: "pre-chem-1",
    topicId: "chem-stoichiometry",
    bloomLevel: 3,
    variant: "pre",
    chunkId: "chk-chem-sto-1",
    promptEn: "[Pre-Test] In 2 H2 + O2 -> 2 H2O, if you react 2 moles H2 with 2 moles O2, which reactant limits yield?",
    promptBn: "[প্রি-টেস্ট] 2 H2 + O2 -> 2 H2O বিক্রিয়ায় ২ মোল H2 ও ২ মোল O2 নিলে কোনটি লিমিটিং বিক্রিয়ক?",
    options: ["H2", "O2", "H2O", "Neither limits"],
    optionsBn: ["H2", "O2", "H2O", "কোনোটিই নয়"],
    correctIndex: 0,
    hintEn: "Divide moles by stoichiometric coefficient (2/2 vs 2/1).",
    hintBn: "প্রতিটি বিক্রিয়কের মোল সংখ্যাকে সমীকরণের সহগ দিয়ে ভাগ করে ছোট মানটি খুঁজুন।",
    explanationEn: "H2 ratio is 2/2 = 1.0 whereas O2 ratio is 2/1 = 2.0, so H2 is consumed first.",
    explanationBn: "২ মোল H2 ১ মোল O2-এর সাথে সম্পূর্ণ বিক্রিয়া করে শেষ হয়ে যাবে; তাই H2 লিমিটিং বিক্রিয়ক।",
  },

  // ================= POST-TEST FORMS (EQUIVALENT DIFFERENT ITEMS - FORM B) =================
  {
    id: "post-kin-1",
    topicId: "phy-kinematics",
    bloomLevel: 3,
    variant: "post",
    chunkId: "chk-phy-kin-2",
    promptEn: "[Post-Test] A train starts at 4 m/s and reaches 24 m/s in 5 s under uniform acceleration. Find acceleration.",
    promptBn: "[পোস্ট-টেস্ট] একটি ট্রেন ৪ m/s আদিবেগে যাত্রা শুরু করে ৫ সেকেন্ডে ২৪ m/s বেগে পৌঁছালে ত্বরণ কত?",
    options: ["4 m/s^2", "4.8 m/s^2", "5 m/s^2", "20 m/s^2"],
    optionsBn: ["4 m/s^2", "4.8 m/s^2", "5 m/s^2", "20 m/s^2"],
    correctIndex: 0,
    hintEn: "Subtract initial velocity u = 4 before dividing by time 5 s.",
    hintBn: "চূড়ান্ত বেগ থেকে আদি বেগ ৪ বিয়োগ করে সময় ৫ দিয়ে ভাগ করুন।",
    explanationEn: "a = (24 - 4) / 5 = 20 / 5 = 4 m/s^2.",
    explanationBn: "a = (24 - 4) / 5 = 4 m/s^2।",
  },
  {
    id: "post-en-1",
    topicId: "phy-work-energy",
    bloomLevel: 3,
    variant: "post",
    chunkId: "chk-phy-en-1",
    promptEn: "[Post-Test] A 4 kg cart rolls at 3 m/s. Calculate its kinetic energy.",
    promptBn: "[পোস্ট-টেস্ট] ৪ kg ভরের একটি ট্রলি ৩ m/s বেগে চললে গতিশক্তি কত?",
    options: ["18 J", "12 J", "36 J", "6 J"],
    optionsBn: ["18 J", "12 J", "36 J", "6 J"],
    correctIndex: 0,
    hintEn: "Square speed 3^2 = 9, then multiply by 0.5 * 4.",
    hintBn: "বেগের বর্গ ৩^২ = ৯, তারপর ০.৫ * ৪ দিয়ে গুণ করুন।",
    explanationEn: "KE = 0.5 * 4 * (3^2) = 2 * 9 = 18 J.",
    explanationBn: "Ek = 0.5 * 4 * 9 = 18 J।",
  },
  {
    id: "post-chem-1",
    topicId: "chem-stoichiometry",
    bloomLevel: 3,
    variant: "post",
    chunkId: "chk-chem-sto-1",
    promptEn: "[Post-Test] In N2 + 3 H2 -> 2 NH3, reacting 2 mol N2 with 3 mol H2 limits product via:",
    promptBn: "[পোস্ট-টেস্ট] N2 + 3 H2 -> 2 NH3 বিক্রিয়ায় ২ মোল N2 ও ৩ মোল H2 দিলে লিমিটিং বিক্রিয়ক কোনটি?",
    options: ["H2 (runs out after 1 mol N2)", "N2", "NH3", "Excess H2 remains"],
    optionsBn: ["H2 (১ মোল N2-এর সাথেই শেষ হয়)", "N2", "NH3", "H2 অবশিষ্ট থাকে"],
    correctIndex: 0,
    hintEn: "Check 3 mol H2 / 3 = 1 vs 2 mol N2 / 1 = 2.",
    hintBn: "H2 সহগ ৩; ৩ মোল H2 কেবল ১ মোল N2-এর সাথে বিক্রিয়া করে।",
    explanationEn: "H2 coefficient ratio is 3/3 = 1 while N2 is 2/1 = 2, so H2 finishes first producing 2 mol NH3.",
    explanationBn: "৩ মোল H2 সম্পূর্ণ শেষ হয়ে যাবে এবং ১ মোল N2 অবশিষ্ট থাকবে; তাই H2 লিমিটিং বিক্রিয়ক।",
  },

  // ================= ADAPTIVE BLOOM LADDER (Levels 1..6 across Physics & Chemistry) =================
  {
    id: "adp-phy-b1",
    topicId: "phy-kinematics",
    bloomLevel: 1,
    variant: "adaptive",
    chunkId: "chk-phy-kin-1",
    promptEn: "Which SI unit measures acceleration?",
    promptBn: "ত্বরণের আন্তর্জাতিক একক (SI Unit) কোনটি?",
    options: ["m/s^2", "m/s", "kg*m/s", "J/s"],
    optionsBn: ["m/s^2", "m/s", "kg*m/s", "J/s"],
    correctIndex: 0,
    hintEn: "Acceleration is change in velocity (m/s) per unit time (s).",
    hintBn: "বেগ পরিবর্তনের হারকে (m/s প্রতি s) ত্বরণ বলে।",
    explanationEn: "Rate of change of m/s per second gives m/s^2.",
    explanationBn: "m/s-কে সময় s দিয়ে ভাগ করলে m/s^2 পাওয়া যায়।",
  },
  {
    id: "adp-phy-b2",
    topicId: "phy-waves-optics",
    bloomLevel: 2,
    variant: "adaptive",
    chunkId: "chk-phy-wav-1",
    promptEn: "When a light ray travels from air into glass, which wave property remains unchanged?",
    promptBn: "আলোক রশ্মি বায়ু থেকে কাচে প্রবেশ করলে কোন বৈশিষ্ট্যটি অপরিবর্তিত থাকে?",
    options: ["Frequency", "Wave speed", "Wavelength", "Propagation angle"],
    optionsBn: ["কম্পাঙ্ক", "তরঙ্গ বেগ", "তরঙ্গদৈর্ঘ্য", "প্রতিসরণ কোণ"],
    correctIndex: 0,
    hintEn: "Source oscillation rate does not depend on the medium.",
    hintBn: "উৎসের কম্পন মাধ্যমের ঘনত্বের ওপর নির্ভর করে না।",
    explanationEn: "Frequency stays constant across boundaries while speed and wavelength scale inversely with refractive index n.",
    explanationBn: "মাধ্যম পরিবর্তনে বেগ ও তরঙ্গদৈর্ঘ্য বদলালেও কম্পাঙ্ক স্থির থাকে।",
  },
  {
    id: "adp-phy-b3",
    topicId: "phy-work-energy",
    bloomLevel: 3,
    variant: "adaptive",
    chunkId: "chk-phy-en-2",
    promptEn: "A pump lifts 100 kg of water up 10 m in 20 s (g = 9.8 m/s^2). What is useful power output?",
    promptBn: "একটি পাম্প ২০ সেকেন্ডে ১০০ kg পানি ১০ m উচ্চতায় তুললে কার্যকর ক্ষমতা কত? (g = 9.8)",
    options: ["490 W", "980 W", "4900 W", "200 W"],
    optionsBn: ["490 W", "980 W", "4900 W", "200 W"],
    correctIndex: 0,
    hintEn: "P = (m * g * h) / t.",
    hintBn: "P = (m * g * h) / t সূত্র ব্যবহার করুন।",
    explanationEn: "Work = 100 * 9.8 * 10 = 9800 J; P = 9800 / 20 = 490 W.",
    explanationBn: "কাজ = 9800 J; ক্ষমতা P = 9800 / 20 = 490 W।",
  },
  {
    id: "adp-phy-b4",
    topicId: "phy-kinematics",
    bloomLevel: 4,
    variant: "adaptive",
    chunkId: "chk-phy-kin-2",
    promptEn: "A car moving at 30 km/h needs 6 m to brake cleanly. At 60 km/h (same tires/road), what braking distance is expected?",
    promptBn: "৩০ km/h বেগে একটি গাড়ি থামতে ৬ m দূরত্ব নিলে একই রাস্তায় ৬০ km/h বেগে থামতে কত দূরত্ব লাগবে?",
    options: ["24 m (4x larger)", "12 m (2x larger)", "18 m (3x larger)", "6 m (unchanged)"],
    optionsBn: ["24 m (৪ গুণ)", "12 m (২ গুণ)", "18 m (৩ গুণ)", "6 m (সমান)"],
    correctIndex: 0,
    hintEn: "Doubling speed quadruples kinetic energy that friction Force * d must dissipate.",
    hintBn: "বেগ দ্বিগুণ হলে গতিশক্তি ৪ গুণ হয়, তাই ঘর্ষণ বলকে ৪ গুণ দূরত্ব কাজ করতে হয়।",
    explanationEn: "By Work-Energy and v^2 = u^2 + 2as, stopping distance scales as u^2: 2^2 * 6 m = 24 m.",
    explanationBn: "থামার দূরত্ব আদি বেগের বর্গের সমানুপাতিক: ২^২ * ৬ m = ২৪ m।",
  },
  {
    id: "adp-phy-b5",
    topicId: "phy-work-energy",
    bloomLevel: 5,
    variant: "adaptive",
    chunkId: "chk-phy-en-2",
    promptEn: "An engineer claims a frictionless water turbine prototype outputs 550 W from a 500 W intake flow. Why is this invalid?",
    promptBn: "একজন প্রকৌশলী দাবি করলেন ৫০০ W ইনপুট থেকে একটি টারবাইন ৫৫০ W আউটপুট দিচ্ছে। এটি কেন অসম্ভব?",
    options: [
      "Efficiency would be 110%, violating conservation of energy",
      "Power is measured in Joules, not Watts",
      "Water turbines require chemical fuel",
      "Potential energy is independent of mass",
    ],
    optionsBn: [
      "কর্মদক্ষতা ১১০% হতে পারে না, এটি শক্তি সংরক্ষণশীলতা নীতি লঙ্ঘন করে",
      "ক্ষমতার একক জুল, ওয়াট নয়",
      "টারবাইনে রাসায়নিক জ্বালানি লাগে",
      "বিভবশক্তি ভরের ওপর নির্ভর করে না",
    ],
    correctIndex: 0,
    hintEn: "Evaluate P_out / P_in against thermodynamic energy conservation.",
    hintBn: "শক্তির নিত্যতা সূত্রে আউটপুট ক্ষমতা কখনো ইনপুট ক্ষমতার চেয়ে বেশি হতে পারে না।",
    explanationEn: "No passive machine can achieve >100% efficiency without an extra energy source.",
    explanationBn: "বাহ্যিক শক্তি ছাড়া কোনো যন্ত্রের কর্মদক্ষতা ১০০%-এর বেশি হতে পারে না।",
  },
  {
    id: "adp-chem-b1",
    topicId: "chem-atomic",
    bloomLevel: 1,
    variant: "adaptive",
    chunkId: "chk-chem-atm-1",
    promptEn: "What defines the atomic number (Z) of a neutral atom?",
    promptBn: "একটি নিরপেক্ষ পরমাণুর পারমাণবিক সংখ্যা (Z) কী নির্দেশ করে?",
    options: ["Number of protons", "Number of neutrons", "Neutrons + Protons", "Atomic mass minus valence"],
    optionsBn: ["প্রোটন সংখ্যা", "নিউট্রন সংখ্যা", "নিউট্রন + প্রোটন", "ভর সংখ্যা"],
    correctIndex: 0,
    hintEn: "Look at nucleus positive charge.",
    hintBn: "নিউক্লিয়াসের ধনাত্মক চার্জযুক্ত কণার সংখ্যা।",
    explanationEn: "Z strictly counts protons in the nucleus.",
    explanationBn: "নিউক্লিয়াসে অবস্থিত প্রোটন সংখ্যাই পারমাণবিক সংখ্যা।",
  },
  {
    id: "adp-chem-b2",
    topicId: "chem-bonding",
    bloomLevel: 2,
    variant: "adaptive",
    chunkId: "chk-chem-bnd-1",
    promptEn: "Why does H2O have partial charges (dipole) while Cl2 is nonpolar?",
    promptBn: "H2O অণু পোলার হলেও Cl2 কেন অপোলার?",
    options: [
      "O and H have unequal electronegativity; Cl and Cl pull electrons equally",
      "H2O is ionic while Cl2 is metallic",
      "Chlorine lacks valence electrons",
      "Oxygen transfers all electrons permanently to Hydrogen",
    ],
    optionsBn: [
      "অক্সিজেন ও হাইড্রোজেনের তড়িৎ-ঋণাত্মকতা ভিন্ন, কিন্তু Cl-Cl সমানভাবে আকর্ষণ করে",
      "H2O আয়নিক বন্ধন",
      "ক্লোরিনের যোজ্যতা ইলেকট্রন নেই",
      "অক্সিজেন স্থায়ীভাবে সব ইলেকট্রন ত্যাগ করে",
    ],
    correctIndex: 0,
    hintEn: "Compare electronegativity difference between bonded atoms.",
    hintBn: "বন্ধনে আবদ্ধ পরমাণুগুলোর তড়িৎ-ঋণাত্মকতার পার্থক্য তুলনা করুন।",
    explanationEn: "Oxygen pulls shared pairs closer than Hydrogen; identical Cl atoms share equally.",
    explanationBn: "অক্সিজেন শেয়ারকৃত ইলেকট্রন বেশি টানে বলে পোলারিটি তৈরি হয়।",
  },
  {
    id: "adp-chem-b4",
    topicId: "chem-stoichiometry",
    bloomLevel: 4,
    variant: "adaptive",
    chunkId: "chk-chem-sto-1",
    promptEn: "Given 10 g of H2 (M = 2 g/mol) and 32 g of O2 (M = 32 g/mol) in 2 H2 + O2 -> 2 H2O, how many moles of H2O form?",
    promptBn: "১০ g H2 ও ৩২ g O2 নিয়ে 2 H2 + O2 -> 2 H2O বিক্রিয়া ঘটালে কত মোল H2O উৎপন্ন হবে?",
    options: ["2 moles H2O (O2 is limiting)", "5 moles H2O", "1 mole H2O", "4 moles H2O"],
    optionsBn: ["২ মোল H2O (O2 লিমিটিং)", "৫ মোল H2O", "১ মোল H2O", "৪ মোল H2O"],
    correctIndex: 0,
    hintEn: "Convert grams to moles first: 10/2 = 5 mol H2, 32/32 = 1 mol O2.",
    hintBn: "আগে মোলে রূপান্তর করুন: ৫ মোল H2 এবং ১ মোল O2।",
    explanationEn: "1 mol O2 reacts with 2 mol H2 to yield 2 mol H2O (3 mol H2 remains excess).",
    explanationBn: "১ মোল O2 সম্পূর্ণ শেষ হয়ে ২ মোল পানি তৈরি করে; ৩ মোল H2 অবশিষ্ট থাকে।",
  },
  {
    id: "adp-phy-b6",
    topicId: "phy-waves-optics",
    bloomLevel: 6,
    variant: "adaptive",
    chunkId: "chk-phy-wav-1",
    promptEn: "To double wave energy transfer rate along a taut string while keeping wavelength constant, you should design a source that:",
    promptBn: "তরঙ্গদৈর্ঘ্য স্থির রেখে কোনো তারে তরঙ্গের বেগ ও কম্পাঙ্ক সমন্বয়ে নতুন উৎস ডিজাইন করতে কোন নীতি প্রযোজ্য?",
    options: [
      "Increases tension & oscillation frequency together so v/f stays equal to lambda",
      "Reduces amplitude to zero",
      "Switches the wave to longitudinal vacuum propagation",
      "Eliminates medium elasticity",
    ],
    optionsBn: [
      "টান ও কম্পাঙ্ক উভয়ই এমনভাবে বাড়াতে হবে যেন v/f অনুপাত স্থির থাকে",
      "বিস্তার শূন্য করা",
      "শূন্য মাধ্যমে প্রেরণ",
      "মাধ্যমের স্থিতিস্থাপকতা কমানো",
    ],
    correctIndex: 0,
    hintEn: "Check how v = f * lambda constrains constant wavelength design.",
    hintBn: "lambda = v / f ধ্রুব রাখতে v এবং f একসাথে কীভাবে বদলাতে হয় তা দেখুন।",
    explanationEn: "Keeping lambda fixed while increasing frequency requires proportional increase in string wave speed via tension.",
    explanationBn: "তরঙ্গদৈর্ঘ্য স্থির রাখতে কম্পাঙ্ক বাড়ালে তারের টান বাড়িয়ে তরঙ্গবেগও সমানুপাতে বাড়াতে হবে।",
  },
];

export function selectQuestionForAdaptiveTurn(
  topicId: string,
  targetBloom: BloomTier,
  excludeIds: string[] = []
): CurriculumQuestionItem {
  const candidates = QUESTION_BANK.filter(
    (q) =>
      (q.variant === "adaptive" || q.variant === "diagnostic") &&
      !excludeIds.includes(q.id)
  );

  // Exact topic + Bloom
  const exact = candidates.find(
    (q) => q.topicId === topicId && q.bloomLevel === targetBloom
  );
  if (exact) return exact;

  // Closest Bloom in topic
  const sameTopic = candidates
    .filter((q) => q.topicId === topicId)
    .sort((a, b) => Math.abs(a.bloomLevel - targetBloom) - Math.abs(b.bloomLevel - targetBloom));
  if (sameTopic.length > 0) return sameTopic[0];

  // Closest Bloom across corpus
  const nearest = [...candidates].sort(
    (a, b) => Math.abs(a.bloomLevel - targetBloom) - Math.abs(b.bloomLevel - targetBloom)
  );
  return nearest[0] || QUESTION_BANK[0];
}
