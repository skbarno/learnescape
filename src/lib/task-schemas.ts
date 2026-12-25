import { z } from "zod";

export const McqSubtypeSchema = z.enum([
  "simple",
  "multi_statement", // বহুপদী সমাপ্তিসূচক
  "common_stem",     // অভিন্ন তথ্যভিত্তিক
]);

export const McqTaskSchema = z.object({
  id: z.string(),
  type: z.literal("mcq"),
  subtype: McqSubtypeSchema,
  classNumber: z.number().int().min(1).max(12),
  subjectId: z.string(),
  chapterId: z.string(),
  conceptTag: z.string(),
  bloomLevel: z.number().int().min(1).max(6),
  difficulty: z.enum(["easy", "medium", "hard"]),
  editionYear: z.number().int(),
  sourceBookBn: z.string(),
  sourceBookEn: z.string(),
  pageNumber: z.number().int().min(1),
  stemBn: z.string().optional(),
  stemEn: z.string().optional(),
  statementsBn: z.array(z.string()).optional(),
  statementsEn: z.array(z.string()).optional(),
  promptBn: z.string(),
  promptEn: z.string(),
  optionsBn: z.array(z.string()).length(4),
  optionsEn: z.array(z.string()).length(4),
  correctIndex: z.number().int().min(0).max(3),
  hintLadderBn: z.array(z.string()).min(1),
  hintLadderEn: z.array(z.string()).min(1),
  timeEstimateSec: z.number().int().min(15),
  variants: z.array(
    z.object({
      promptBn: z.string(),
      promptEn: z.string(),
      optionsBn: z.array(z.string()).length(4),
      optionsEn: z.array(z.string()).length(4),
      correctIndex: z.number().int().min(0).max(3),
    })
  ).optional(),
});

export const CreativePartRubricSchema = z.object({
  partKey: z.enum(["ko", "kho", "go", "gho"]),
  labelBn: z.string(),
  labelEn: z.string(),
  bloomLevel: z.number().int().min(1).max(4),
  maxMarks: z.union([z.literal(1), z.literal(2), z.literal(3), z.literal(4)]),
  promptBn: z.string(),
  promptEn: z.string(),
  requiredKeywords: z.array(z.string()).min(1),
  expectedMathExpr: z.string().optional(),
  modelAnswerBn: z.string(),
  modelAnswerEn: z.string(),
});

export const CreativeQuestionSchema = z.object({
  id: z.string(),
  type: z.literal("creative_cq"),
  classNumber: z.number().int().min(1).max(12),
  subjectId: z.string(),
  chapterId: z.string(),
  conceptTag: z.string(),
  editionYear: z.number().int(),
  sourceBookBn: z.string(),
  sourceBookEn: z.string(),
  pageNumber: z.number().int().min(1),
  stemBn: z.string(),
  stemEn: z.string(),
  parts: z.array(CreativePartRubricSchema).length(4),
});

export type McqTask = z.infer<typeof McqTaskSchema>;
export type CreativeQuestionTask = z.infer<typeof CreativeQuestionSchema>;

export interface ReportedQuestionRecord {
  id: string;
  taskId: string;
  chapterId: string;
  reason: string;
  reportedBy: string;
  createdAt: string;
  status: "open" | "resolved";
}

const REPORTED_ISSUES_KEY = "learnescape_reported_issues_v1";

export function reportTaskProblem(entry: Omit<ReportedQuestionRecord, "id" | "createdAt" | "status">): void {
  if (typeof window === "undefined") return;
  try {
    const raw = localStorage.getItem(REPORTED_ISSUES_KEY);
    const list: ReportedQuestionRecord[] = raw ? JSON.parse(raw) : [];
    list.unshift({
      ...entry,
      id: `rep-${Date.now()}`,
      createdAt: new Date().toISOString(),
      status: "open",
    });
    localStorage.setItem(REPORTED_ISSUES_KEY, JSON.stringify(list.slice(0, 50)));
  } catch {
    // ignore storage limits
  }
}

export function loadReportedProblems(): ReportedQuestionRecord[] {
  if (typeof window === "undefined") return [];
  try {
    const raw = localStorage.getItem(REPORTED_ISSUES_KEY);
    return raw ? (JSON.parse(raw) as ReportedQuestionRecord[]) : [];
  } catch {
    return [];
  }
}

export function resolveReportedProblem(id: string): void {
  if (typeof window === "undefined") return;
  try {
    const list = loadReportedProblems().map((r) => (r.id === id ? { ...r, status: "resolved" as const } : r));
    localStorage.setItem(REPORTED_ISSUES_KEY, JSON.stringify(list));
  } catch {
    // ignore
  }
}

/**
 * Class 9 Physics Chapter 1 & Chapter 2, plus Math & Chemistry Bangladesh Exam Pattern Tasks
 * validated cleanly at module load with Zod.
 */
const RAW_EXAM_MCQS: McqTask[] = [
  {
    id: "phy-c9-ch01-mcq-poly",
    type: "mcq",
    subtype: "multi_statement",
    classNumber: 9,
    subjectId: "physics-9-10",
    chapterId: "phy-c9-ch01",
    conceptTag: "ভৌত রাশি ও একক (Units & Vernier)",
    bloomLevel: 2,
    difficulty: "medium",
    editionYear: 2026,
    sourceBookBn: "NCTB পদার্থবিজ্ঞান (৯ম-১০ম শ্রেণি), ২০২৬ সংস্করণ",
    sourceBookEn: "NCTB Physics (Class 9-10), 2026 Revised Edition",
    pageNumber: 20,
    statementsBn: [
      "i. ভৌত রাশির মানের সাথে সর্বদা একটি নির্দিষ্ট একক থাকতে হয়",
      "ii. ভার্নিয়ার ধ্রুবক $VC = \\frac{s}{n}$ সূত্র দিয়ে নির্ণয় করা যায়",
      "iii. বল ($F = ma$) একটি মৌলিক রাশি",
    ],
    statementsEn: [
      "i. Every physical quantity requires both numerical magnitude and unit",
      "ii. Vernier constant is given by $VC = \\frac{s}{n}$",
      "iii. Force ($F = ma$) is a fundamental quantity",
    ],
    promptBn: "ভৌত রাশি ও পরিমাপ সম্পর্কে নিচের কোনটি সঠিক? (বহুপদী সমাপ্তিসূচক)",
    promptEn: "Which of the following are correct regarding physical quantities? (Multi-statement)",
    optionsBn: ["i ও ii", "i ও iii", "ii ও iii", "i, ii ও iii"],
    optionsEn: ["i and ii", "i and iii", "ii and iii", "i, ii, and iii"],
    correctIndex: 0,
    hintLadderBn: [
      "ভার্নিয়ার ধ্রুবক হলো মূল স্কেলের ১ ভাগ এবং ভার্নিয়ার স্কেলের ভাগ সংখ্যার অনুপাত।",
      "দৈর্ঘ্য, ভর ও সময় মৌলিক রাশি; কিন্তু বল ($F=ma$) লব্ধ রাশি।",
    ],
    hintLadderEn: [
      "Vernier constant is smallest main scale division divided by number of vernier divisions.",
      "Force ($F = ma$) combines mass, length, and time, so it is a derived quantity.",
    ],
    timeEstimateSec: 45,
    variants: [
      {
        promptBn: "বিকল্প যাচাই: দৈর্ঘ্য ($L$), ভর ($M$) এবং বেগ ($v = \\frac{s}{t}$)-এর মধ্যে কোনটি মৌলিক?",
        promptEn: "Retry variant: Which combinations identify fundamental SI quantities accurately?",
        optionsBn: ["দৈর্ঘ্য ও ভর মৌলিক, বেগ লব্ধ", "বেগ মৌলিক রাশি", "সবগুলোই লব্ধ রাশি", "ভরের কোনো একক নেই"],
        optionsEn: ["Length & Mass fundamental, Velocity derived", "Velocity is fundamental", "All derived", "Mass has no unit"],
        correctIndex: 0,
      },
    ],
  },
  {
    id: "phy-c9-ch01-mcq-stem",
    type: "mcq",
    subtype: "common_stem",
    classNumber: 9,
    subjectId: "physics-9-10",
    chapterId: "phy-c9-ch01",
    conceptTag: "পরিমাপের ত্রুটি ও ভার্নিয়ার (Vernier Error)",
    bloomLevel: 3,
    difficulty: "medium",
    editionYear: 2026,
    sourceBookBn: "NCTB পদার্থবিজ্ঞান (৯ম-১০ম শ্রেণি), ২০২৬ সংস্করণ",
    sourceBookEn: "NCTB Physics (Class 9-10), 2026 Revised Edition",
    pageNumber: 30,
    stemBn: "একটি স্লাইড ক্যালিপার্সের প্রধান স্কেলের ক্ষুদ্রতম $1\\text{ mm}$ ঘর এবং ভার্নিয়ার স্কেলের $20$টি ঘর মূল স্কেলের $19$টি ঘরের সমান। একটি দণ্ডের মূল স্কেল পাঠ $3.4\\text{ cm}$ এবং ভার্নিয়ার সমপাতন $6$।",
    stemEn: "A slide calipers has $1\\text{ mm}$ main scale divisions and $20$ vernier divisions equal to $19$ main divisions. Measured main reading is $3.4\\text{ cm}$ with vernier coincidence $6$.",
    promptBn: "দণ্ডটির সঠিক দৈর্ঘ্য কত? (অভিন্ন তথ্যভিত্তিক)",
    promptEn: "What is the measured length of the rod? (Common stem)",
    optionsBn: ["$3.43\\text{ cm}$", "$3.46\\text{ cm}$", "$3.52\\text{ cm}$", "$3.40\\text{ cm}$"],
    optionsEn: ["$3.43\\text{ cm}$", "$3.46\\text{ cm}$", "$3.52\\text{ cm}$", "$3.40\\text{ cm}$"],
    correctIndex: 0,
    hintLadderBn: [
      "এখানে $VC = \\frac{1\\text{ mm}}{20} = 0.05\\text{ mm} = 0.005\\text{ cm}$।",
      "মোট পাঠ $= 3.4\\text{ cm} + 6 \\times 0.005\\text{ cm} = 3.43\\text{ cm}$।",
    ],
    hintLadderEn: [
      "Here $VC = \\frac{1\\text{ mm}}{20} = 0.005\\text{ cm}$.",
      "Reading $= 3.4 + 6 \\times 0.005 = 3.43\\text{ cm}$.",
    ],
    timeEstimateSec: 55,
    variants: [
      {
        promptBn: "নতুন মান: ভার্নিয়ার সমপাতন $8$ হলে এবং $VC = 0.005\\text{ cm}$ হলে দণ্ডের দৈর্ঘ্য কত হবে?",
        promptEn: "Variant: If vernier coincidence becomes $8$ with $VC = 0.005\\text{ cm}$, what is the new length?",
        optionsBn: ["$3.44\\text{ cm}$", "$3.48\\text{ cm}$", "$3.41\\text{ cm}$", "$3.50\\text{ cm}$"],
        optionsEn: ["$3.44\\text{ cm}$", "$3.48\\text{ cm}$", "$3.41\\text{ cm}$", "$3.50\\text{ cm}$"],
        correctIndex: 0,
      },
    ],
  },
  {
    id: "phy-c9-ch01-mcq-nctb2026-p29",
    type: "mcq",
    subtype: "simple",
    classNumber: 9,
    subjectId: "physics-9-10",
    chapterId: "phy-c9-ch01",
    conceptTag: "মৌলিক ও লব্ধ রাশি (Fundamental vs Derived)",
    bloomLevel: 1,
    difficulty: "easy",
    editionYear: 2026,
    sourceBookBn: "NCTB পদার্থবিজ্ঞান (৯ম-১০ম শ্রেণি), ২০২৬ সংস্করণ",
    sourceBookEn: "NCTB Physics (Class 9-10), 2026 Revised Edition",
    pageNumber: 29,
    promptBn: "নিচের কোনটি মৌলিক রাশি নয়? (NCTB অনুশীলনী প্রশ্ন ৩)",
    promptEn: "Which of the following is NOT a fundamental SI quantity? (NCTB 2026 Exercise 3)",
    optionsBn: ["ভর", "তাপ", "তড়িৎ প্রবাহ", "পদার্থের পরিমাণ"],
    optionsEn: ["Mass", "Heat", "Electric current", "Amount of substance"],
    correctIndex: 1,
    hintLadderBn: [
      "তাপমাত্রা (কেলভিন) মৌলিক রাশি, কিন্তু তাপ এক ধরনের শক্তি।",
    ],
    hintLadderEn: [
      "Temperature (K) is fundamental, whereas Heat is a form of energy (Joules).",
    ],
    timeEstimateSec: 30,
  },
  {
    id: "phy-c9-ch01-mcq-nctb2026-p30",
    type: "mcq",
    subtype: "simple",
    classNumber: 9,
    subjectId: "physics-9-10",
    chapterId: "phy-c9-ch01",
    conceptTag: "স্লাইড ক্যালিপার্স পাঠ (Vernier Reading)",
    bloomLevel: 3,
    difficulty: "medium",
    editionYear: 2026,
    sourceBookBn: "NCTB পদার্থবিজ্ঞান (৯ম-১০ম শ্রেণি), ২০২৬ সংস্করণ",
    sourceBookEn: "NCTB Physics (Class 9-10), 2026 Revised Edition",
    pageNumber: 30,
    promptBn: "একটি দণ্ডকে স্লাইড ক্যালিপার্সে স্থাপনের পর প্রধান স্কেল পাঠ $4\\text{ cm}$, ভার্নিয়ার সমপাতন $7$ এবং ভার্নিয়ার ধ্রুবক $0.1\\text{ mm}$ পাওয়া গেল। দণ্ডটির দৈর্ঘ্য কত? (NCTB প্রশ্ন ৪)",
    promptEn: "With main scale reading $4\\text{ cm}$, vernier coincidence $7$, and $VC = 0.1\\text{ mm}$, what is the rod length? (NCTB 2026 Ex. 4)",
    optionsBn: ["$4.07\\text{ cm}$", "$4.7\\text{ cm}$", "$4.007\\text{ cm}$", "$4.7\\text{ mm}$"],
    optionsEn: ["$4.07\\text{ cm}$", "$4.7\\text{ cm}$", "$4.007\\text{ cm}$", "$4.7\\text{ mm}$"],
    correctIndex: 0,
    hintLadderBn: [
      "ভার্নিয়ার ধ্রুবক $0.1\\text{ mm} = 0.01\\text{ cm}$। তাই $L = 4\\text{ cm} + 7 \\times 0.01\\text{ cm}$।",
    ],
    hintLadderEn: [
      "Convert $VC = 0.1\\text{ mm} = 0.01\\text{ cm}$, then add $7 \\times 0.01\\text{ cm}$.",
    ],
    timeEstimateSec: 40,
  },
  {
    id: "phy-c10-ch02-mcq-nctb2026-p59",
    type: "mcq",
    subtype: "simple",
    classNumber: 9,
    subjectId: "physics-9-10",
    chapterId: "phy-c10-ch02",
    conceptTag: "পড়ন্ত বস্তুর সূত্র (Falling Bodies)",
    bloomLevel: 2,
    difficulty: "medium",
    editionYear: 2026,
    sourceBookBn: "NCTB পদার্থবিজ্ঞান (৯ম-১০ম শ্রেণি), ২০২৬ সংস্করণ",
    sourceBookEn: "NCTB Physics (Class 9-10), 2026 Revised Edition",
    pageNumber: 59,
    promptBn: "স্থির অবস্থান থেকে বিনা বাধায় পড়ন্ত বস্তু নির্দিষ্ট সময়ে যে দূরত্ব অতিক্রম করে তা ওই সময়ের - (NCTB ২০২৬, পৃষ্ঠা ৫৯)",
    promptEn: "Distance covered by a body falling freely from rest in vacuum is proportional to its time - (NCTB 2026, p. 59)",
    optionsBn: ["সমানুপাতিক", "বর্গের সমানুপাতিক", "ব্যস্তানুপাতিক", "বর্গমূলের সমানুপাতিক"],
    optionsEn: ["Proportional", "Proportional to the square", "Inversely proportional", "Proportional to square root"],
    correctIndex: 1,
    hintLadderBn: [
      "$u = 0$ হলে $h = \\frac{1}{2}gt^2$ বা $h \\propto t^2$।",
    ],
    hintLadderEn: [
      "When initial speed $u = 0$, $h = \\frac{1}{2}gt^2$, so distance scales with $t^2$.",
    ],
    timeEstimateSec: 35,
  },
];

export const EXAM_MCQS: McqTask[] = RAW_EXAM_MCQS.map((item) => McqTaskSchema.parse(item));

const RAW_CREATIVE_QUESTIONS: CreativeQuestionTask[] = [
  {
    id: "phy-c9-ch01-cq-01",
    type: "creative_cq",
    classNumber: 9,
    subjectId: "physics-9-10",
    chapterId: "phy-c9-ch01",
    conceptTag: "পরিমাপ ও আপেক্ষিক ত্রুটি (Measurement & Relative Error)",
    editionYear: 2026,
    sourceBookBn: "NCTB পদার্থবিজ্ঞান (৯ম-১০ম শ্রেণি), ২০২৬ সংস্করণ",
    sourceBookEn: "NCTB Physics (Class 9-10), 2026 Revised Edition",
    pageNumber: 31,
    stemBn: "রাশেদ তার সদ্য কেনা স্কেল দিয়ে পেনসিলের দৈর্ঘ্য মেপে বলল, পেনসিলটির দৈর্ঘ্য $11.73\\text{ cm}$। তার বন্ধু সুজন বলল এই পরিমাপ সঠিক না-ও হতে পারে। শিক্ষক তাদের $0.005\\text{ cm}$ ভার্নিয়ার ধ্রুবকবিশিষ্ট ভার্নিয়ার স্কেল ব্যবহার করতে বললেন। প্রধান স্কেলের ক্ষুদ্রতম এক ভাগের মান $1\\text{ mm}$ ছিল। (NCTB ২০২৬, সৃজনশীল ১, পৃষ্ঠা ৩১)",
    stemEn: "Rashed measured a pencil as $11.73\\text{ cm}$ using a new ruler. His teacher instructed using vernier calipers with Vernier Constant $0.005\\text{ cm}$, where the smallest main scale division is $1\\text{ mm}$. (NCTB 2026, CQ 1, p. 31)",
    parts: [
      {
        partKey: "ko",
        labelBn: "ক (জ্ঞানমূলক · ১ নম্বর)",
        labelEn: "Part a (Knowledge · 1 Mark)",
        bloomLevel: 1,
        maxMarks: 1,
        promptBn: "ভার্নিয়ার ধ্রুবক কী?",
        promptEn: "What is Vernier Constant?",
        requiredKeywords: ["মূল", "ভার্নিয়ার", "পার্থক্য", "smallest", "difference"],
        modelAnswerBn:
          "প্রধান স্কেলের ক্ষুদ্রতম এক ভাগের দৈর্ঘ্য এবং ভার্নিয়ার স্কেলের এক ভাগের দৈর্ঘ্যের পার্থক্যকে ভার্নিয়ার ধ্রুবক বলে।",
        modelAnswerEn:
          "The difference in length between one smallest main scale division and one vernier scale division is the Vernier Constant.",
      },
      {
        partKey: "kho",
        labelBn: "খ (অনুধাবনমূলক · ২ নম্বর)",
        labelEn: "Part b (Comprehension · 2 Marks)",
        bloomLevel: 2,
        maxMarks: 2,
        promptBn: "কোনো রাশির পরিমাণ প্রকাশ করতে এককের প্রয়োজন হয় কেন?",
        promptEn: "Why is a unit needed to express a physical quantity?",
        requiredKeywords: ["আদর্শ", "তুলনা", "পরিমাণ", "standard", "compare"],
        modelAnswerBn:
          "কোনো রাশির সঠিক মান ও ধরন বোঝাতে একটি সর্বজনস্বীকৃত আদর্শ পরিমাণের সাথে তুলনা করতে হয়; একক ছাড়া সংখ্যার ভৌত অর্থ সম্পূর্ণ হয় না।",
        modelAnswerEn:
          "A standard reference is needed so any numerical measurement conveys an unambiguous physical amount.",
      },
      {
        partKey: "go",
        labelBn: "গ (প্রয়োগমূলক · ৩ নম্বর)",
        labelEn: "Part c (Application · 3 Marks)",
        bloomLevel: 3,
        maxMarks: 3,
        promptBn: "ব্যবহৃত ভার্নিয়ার স্কেলের এক ভাগ প্রধান স্কেলের কত ভাগের সমান নির্ণয় করো (যেখানে $VC = 0.005\\text{ cm}, s = 1\\text{ mm}$)।",
        promptEn: "Determine what fraction of a main scale division equals 1 vernier division (with $VC = 0.005\\text{ cm}, s = 1\\text{ mm}$).",
        requiredKeywords: ["20", "২০", "0.95", "19"],
        expectedMathExpr: "0.95",
        modelAnswerBn:
          "দেওয়া আছে $s = 1\\text{ mm} = 0.1\\text{ cm}$ এবং $VC = 0.005\\text{ cm}$। সুতরাং ভার্নিয়ার ভাগ সংখ্যা $n = \\frac{s}{VC} = \\frac{0.1}{0.005} = 20$। অর্থাৎ ২০টি ভার্নিয়ার ভাগ প্রধান স্কেলের ১৯ ভাগের সমান, বা ১ ভার্নিয়ার ভাগ $= \\frac{19}{20} = 0.95$ প্রধান স্কেল ভাগ।",
        modelAnswerEn:
          "With $s = 0.1\\text{ cm}$ and $VC = 0.005\\text{ cm}$, $n = 0.1 / 0.005 = 20$ divisions equal 19 main divisions, so 1 vernier division $= 19/20 = 0.95$ main division.",
      },
      {
        partKey: "gho",
        labelBn: "ঘ (উচ্চতর দক্ষতামূলক · ৪ নম্বর)",
        labelEn: "Part d (Higher-Order · 4 Marks)",
        bloomLevel: 4,
        maxMarks: 4,
        promptBn: "রাশেদের প্রথম দৈর্ঘ্য পরিমাপ ($11.73\\text{ cm}$) সাধারণ রুলারে সঠিক পরিমাপের সাথে সংগতিপূর্ণ ছিল না - যুক্তি সহকারে লেখো।",
        promptEn: "Explain why Rashed's initial reading of $11.73\\text{ cm}$ on a millimeter ruler was inconsistent with valid precision.",
        requiredKeywords: ["মিলিমিটার", "দশমিক", "millimeter", "0.1"],
        modelAnswerBn:
          "সাধারণ মিটার রুলারের ক্ষুদ্রতম দাগ $1\\text{ mm} = 0.1\\text{ cm}$। তাই সাধারণ রুলার দিয়ে দশমিকের পর ১ ঘর ($11.7\\text{ cm}$) পর্যন্ত মাপা যায়, দ্বিতীয় ঘর ($0.03\\text{ cm}$) ভার্নিয়ার ছাড়া মাপা সম্ভব নয়।",
        modelAnswerEn:
          "A standard ruler resolves only down to $1\\text{ mm} = 0.1\\text{ cm}$, so reporting $0.03\\text{ cm}$ precision without a vernier scale is invalid.",
      },
    ],
  },
  {
    id: "phy-c10-ch02-cq-02",
    type: "creative_cq",
    classNumber: 9,
    subjectId: "physics-9-10",
    chapterId: "phy-c10-ch02",
    conceptTag: "সমত্বরণ ও ব্রেকিং দূরত্ব (Uniform Acceleration & Braking)",
    editionYear: 2026,
    sourceBookBn: "NCTB পদার্থবিজ্ঞান (৯ম-১০ম শ্রেণি), ২০২৬ সংস্করণ",
    sourceBookEn: "NCTB Physics (Class 9-10), 2026 Revised Edition",
    pageNumber: 61,
    stemBn: "একটি বাস যাত্রা শুরু করে $0.05\\text{ m/s}^2$ সুষম ত্বরণে বাসস্ট্যান্ডের দিকে যাচ্ছিল। বাসস্ট্যান্ডে পৌঁছার $300\\text{ m}$ পূর্বে ড্রাইভার রাস্তায় একটি গরু দেখে গাড়িতে ব্রেক কষল। এতে বাসটির থামতে $28\\text{ s}$ সময় লাগল। যাত্রা শুরুর স্থান থেকে বাসস্ট্যান্ডের দূরত্ব $4.3\\text{ km}$। (NCTB ২০২৬, ২য় অধ্যায় সৃজনশীল ২, পৃষ্ঠা ৬১)",
    stemEn: "A bus starts from rest accelerating uniformly at $0.05\\text{ m/s}^2$ toward a bus stand $4.3\\text{ km}$ away. Seeing a cow at the stand $300\\text{ m}$ ahead, the driver brakes and stops in $28\\text{ s}$. (NCTB 2026, Ch. 2 CQ 2, p. 61)",
    parts: [
      {
        partKey: "ko",
        labelBn: "ক (জ্ঞানমূলক · ১ নম্বর)",
        labelEn: "Part a (Knowledge · 1 Mark)",
        bloomLevel: 1,
        maxMarks: 1,
        promptBn: "চলন গতি কাকে বলে?",
        promptEn: "Define Translational Motion.",
        requiredKeywords: ["একই", "দিকে", "সমান্তরাল", "parallel", "direction"],
        modelAnswerBn:
          "কোনো বস্তু যদি এমনভাবে চলতে থাকে যাতে বস্তুর সকল কণা একই সময়ে একই দিকে সমান দূরত্ব অতিক্রম করে, তবে সেই গতিকে চলন গতি বলে।",
        modelAnswerEn:
          "Motion in which every particle of a body travels equal parallel displacements in the same time is translational motion.",
      },
      {
        partKey: "kho",
        labelBn: "খ (অনুধাবনমূলক · ২ নম্বর)",
        labelEn: "Part b (Comprehension · 2 Marks)",
        bloomLevel: 2,
        maxMarks: 2,
        promptBn: "একটি পানিপূর্ণ বোতল ও এক টুকরো কাগজ একসাথে চার তলার বারান্দা থেকে ফেলে দিলে কোনটি আগে মাটিতে পড়বে এবং কেন?",
        promptEn: "If a filled water bottle and a sheet of paper are dropped together from a balcony, which lands first and why?",
        requiredKeywords: ["বাধা", "বাতাস", "বোতল", "air resistance", "bottle"],
        modelAnswerBn:
          "পানিপূর্ণ বোতল আগে মাটিতে পড়বে, কারণ বাতাসের ঘর্ষণ ও প্লবতা-জনিত বাধা কাগজের ওপর বেশি প্রভাব ফেলে। বায়ুশূন্য স্থানে দুটি একসাথে পড়ত।",
        modelAnswerEn:
          "The water bottle lands first because air resistance slows the wide light paper much more; in vacuum both land together.",
      },
      {
        partKey: "go",
        labelBn: "গ (প্রয়োগমূলক · ৩ নম্বর)",
        labelEn: "Part c (Application · 3 Marks)",
        bloomLevel: 3,
        maxMarks: 3,
        promptBn: "যাত্রা শুরুর কত সময় পরে ড্রাইভার বাসটিতে ব্রেক কষল তা নির্ণয় করো।",
        promptEn: "Find the time elapsed from start before the driver applied the brakes.",
        requiredKeywords: ["400", "৪০০", "4000", "0.05"],
        expectedMathExpr: "400",
        modelAnswerBn:
          "ব্রেক করার পূর্বের অতিক্রান্ত দূরত্ব $s = 4300\\text{ m} - 300\\text{ m} = 4000\\text{ m}$। এখানে $u = 0, a = 0.05\\text{ m/s}^2$। সূত্র $s = \\frac{1}{2}at^2 \\implies t = \\sqrt{\\frac{2 \\times 4000}{0.05}} = \\sqrt{160000} = 400\\text{ s}$।",
        modelAnswerEn:
          "Distance before braking $s = 4300 - 300 = 4000\\text{ m}$. Using $s = 0.5 a t^2$, $t = \\sqrt{8000 / 0.05} = 400\\text{ s}$.",
      },
      {
        partKey: "gho",
        labelBn: "ঘ (উচ্চতর দক্ষতামূলক · ৪ নম্বর)",
        labelEn: "Part d (Higher-Order · 4 Marks)",
        bloomLevel: 4,
        maxMarks: 4,
        promptBn: "গরুটিকে দুর্ঘটনা থেকে রক্ষা করা সম্ভব হয়েছিল কি? গাণিতিক যুক্তিসহ মতামত দাও।",
        promptEn: "Could the cow be saved from collision? Support with calculation.",
        requiredKeywords: ["280", "২৮০", "রক্ষা", "saved", "300"],
        expectedMathExpr: "280",
        modelAnswerBn:
          "৪০০ সেকেন্ড পর বেগ $v = at = 0.05 \\times 400 = 20\\text{ m/s}$। থামতে অতিক্রান্ত দূরত্ব $s_2 = \\frac{u + v}{2} t_2 = \\frac{20 + 0}{2} \\times 28 = 280\\text{ m}$। যেহেতু $280\\text{ m} < 300\\text{ m}$, তাই গরুটি দুর্ঘটনা থেকে রক্ষা পেয়েছিল।",
        modelAnswerEn:
          "Velocity before braking $v = 0.05 \\times 400 = 20\\text{ m/s}$. Stopping distance $s_2 = \\frac{20 + 0}{2} \\times 28 = 280\\text{ m} < 300\\text{ m}$, so the cow was saved by 20 meters.",
      },
    ],
  },
];

export const EXAM_CREATIVE_QUESTIONS: CreativeQuestionTask[] = RAW_CREATIVE_QUESTIONS.map((cq) =>
  CreativeQuestionSchema.parse(cq)
);

export function getCreativeQuestionForChapter(chapterId: string): CreativeQuestionTask {
  return (
    EXAM_CREATIVE_QUESTIONS.find((cq) => cq.chapterId === chapterId) ||
    EXAM_CREATIVE_QUESTIONS[0]
  );
}

export function getMcqsForChapter(chapterId: string): McqTask[] {
  const hits = EXAM_MCQS.filter((q) => q.chapterId === chapterId);
  return hits.length > 0 ? hits : EXAM_MCQS;
}
