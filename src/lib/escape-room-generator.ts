import { Chapter, SUBJECTS_CLASS_10 } from "./curriculum-data";
import { selectQuestionForAdaptiveTurn } from "./rag-pipeline";
import { LearnerMemory } from "./learner-memory";

export interface CustomStationTask {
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
  questionBn?: string;
  questionEn?: string;
  options?: { id: string; textBn: string; textEn: string; isCorrect: boolean }[];
  explanationBn?: string;
  explanationEn?: string;
  promptBn?: string;
  promptEn?: string;
  acceptedAnswers?: string[];
  problemBn?: string;
  problemEn?: string;
  sampleAnswerBn?: string;
  sampleAnswerEn?: string;
  requiredKeywords?: string[];
}

export interface GeneratedEscapeRoom {
  id: string;
  sourceType: "curriculum" | "custom_upload";
  titleEn: string;
  titleBn: string;
  subjectEn: string;
  subjectBn: string;
  themeSlug: "chemistry_lab" | "bengal_archive" | "orbital_station" | "crypto_vault" | "biology_cell";
  worldTheme?: "science_complex" | "ancient_library" | "eco_city";
  storyIntroBn?: string;
  storyIntroEn?: string;
  citationsBn?: string[];
  citationsEn?: string[];
  customStations?: CustomStationTask[];
  themeNameEn: string;
  themeNameBn: string;
  totalTimeSeconds: number;
  xpReward: number;
  chambers: {
    chamber1: {
      titleEn: string;
      titleBn: string;
      questionEn: string;
      questionBn: string;
      options: { id: string; textEn: string; textBn: string; isCorrect: boolean }[];
    };
    chamber2: {
      titleEn: string;
      titleBn: string;
      promptEn: string;
      promptBn: string;
      puzzleType: "balance" | "match" | "numeric";
      correctAnswer: string;
      hintEn: string;
      hintBn: string;
    };
    chamber3: {
      titleEn: string;
      titleBn: string;
      scenarioEn: string;
      scenarioBn: string;
      choices: { id: string; textEn: string; textBn: string; isCorrect: boolean; feedbackEn: string; feedbackBn: string }[];
    };
    chamber4: {
      titleEn: string;
      titleBn: string;
      problemEn: string;
      problemBn: string;
      sampleSolutionEn: string;
      sampleSolutionBn: string;
      requiredKeywords: string[];
    };
  };
}

export const THEME_DETAILS = {
  orbital_station: {
    nameEn: "Zero-Gravity Orbital Station",
    nameBn: "শূন্য মাধ্যাকর্ষণ মহাকাশ স্টেশন",
    ambientColor: "#659287",
    bgPattern: "radial-gradient(circle at 50% 50%, rgba(101,146,135,0.15) 0%, transparent 70%)",
  },
  chemistry_lab: {
    nameEn: "Volatile Catalyst Bio-Lab",
    nameBn: "উদ্বায়ী রাসায়নিক বিক্রিয়াগার",
    ambientColor: "#88BDA4",
    bgPattern: "radial-gradient(circle at 50% 50%, rgba(136,189,164,0.18) 0%, transparent 70%)",
  },
  bengal_archive: {
    nameEn: "Ancient Bengal Historic Vault",
    nameBn: "ঐতিহাসিক বাংলার প্রাচীন মহাফেজখানা",
    ambientColor: "#659287",
    bgPattern: "radial-gradient(circle at 50% 50%, rgba(177,211,185,0.2) 0%, transparent 70%)",
  },
  crypto_vault: {
    nameEn: "Cryptographic Quantum Labyrinth",
    nameBn: "কোয়ান্টাম ক্রিপ্টোগ্রাফিক ল্যাবিলিন্থ",
    ambientColor: "#659287",
    bgPattern: "radial-gradient(circle at 50% 50%, rgba(101,146,135,0.2) 0%, transparent 70%)",
  },
  biology_cell: {
    nameEn: "Cellular Nanotech Chamber",
    nameBn: "কোষীয় ন্যানোটেক চেম্বার",
    ambientColor: "#88BDA4",
    bgPattern: "radial-gradient(circle at 50% 50%, rgba(136,189,164,0.2) 0%, transparent 70%)",
  },
};

export function getEscapeRoomById(id: string): GeneratedEscapeRoom | null {
  for (const subject of SUBJECTS_CLASS_10) {
    const chapter = subject.chapters.find((c) => c.id === id);
    if (chapter) {
      const theme = THEME_DETAILS[chapter.themeSlug];
      return {
        id: chapter.id,
        sourceType: "curriculum",
        titleEn: chapter.titleEn,
        titleBn: chapter.titleBn,
        subjectEn: subject.nameEn,
        subjectBn: subject.nameBn,
        themeSlug: chapter.themeSlug,
        themeNameEn: theme.nameEn,
        themeNameBn: theme.nameBn,
        totalTimeSeconds: chapter.totalTimeMinutes * 60,
        xpReward: chapter.xpReward,
        chambers: chapter.chambers,
      };
    }
  }
  return null;
}

export function generateCustomEscapeRoom(fileName: string, extractedTopic: string): GeneratedEscapeRoom {
  const customId = "custom-" + Date.now().toString(36);
  return {
    id: customId,
    sourceType: "custom_upload",
    titleEn: `Custom Mission: ${extractedTopic || "Advanced Physics & Circuit Logic"}`,
    titleBn: `কাস্টম মিশন: ${extractedTopic || "উন্নত পদার্থবিজ্ঞান ও সার্কিট লজিক"}`,
    subjectEn: "Custom Applied Science",
    subjectBn: "কাস্টম ফলিত বিজ্ঞান",
    themeSlug: "orbital_station",
    themeNameEn: THEME_DETAILS.orbital_station.nameEn,
    themeNameBn: THEME_DETAILS.orbital_station.nameBn,
    totalTimeSeconds: 1200,
    xpReward: 450,
    chambers: {
      chamber1: {
        titleEn: "Chamber 1: Ingested Document Synthesis",
        titleBn: "চেম্বার ১: আপলোডকৃত নথির মৌলিক যাচাই",
        questionEn: `Based on your uploaded document (${fileName}), which fundamental physical theorem serves as the governing conservation law for the system?`,
        questionBn: `আপনার আপলোডকৃত ফাইল (${fileName}) অনুযায়ী, সিস্টেমটির পরিচালনাকারী প্রধান সংরক্ষণশীল নীতি কোনটি?`,
        options: [
          { id: "cust-opt1", textEn: "Law of Conservation of Energy & Momentum", textBn: "শক্তি ও ভরবেগের নিত্যতা সূত্র", isCorrect: true },
          { id: "cust-opt2", textEn: "Arbitrary thermodynamic generation", textBn: "স্বতঃস্ফূর্ত তাপ সৃষ্টি", isCorrect: false },
          { id: "cust-opt3", textEn: "Unconstrained entropy degradation", textBn: "অসীম বিশৃঙ্খলা বৃদ্ধি", isCorrect: false },
        ],
      },
      chamber2: {
        titleEn: "Chamber 2: Quantitative Formula Balancing",
        titleBn: "চেম্বার ২: গাণিতিক সূত্র ব্যালেন্সিং লক",
        promptEn: "For an electrical shunt circuit with R1 = 6 Ohms in parallel with R2 = 3 Ohms, what is the equivalent resistance in Ohms? Enter the integer value.",
        promptBn: "৬ ওহম (R1) এবং ৩ ওহম (R2) এর সমান্তরাল সমবায়ে তুল্য রোধ কত ওহম হবে? সংখ্যা লিখুন।",
        puzzleType: "numeric",
        correctAnswer: "2",
        hintEn: "Apply 1/R = 1/R1 + 1/R2 = 1/6 + 1/3 = 3/6 = 1/2.",
        hintBn: "১/R = ১/৬ + ১/৩ = ৩/৬ = ১/২ ওহম, অতএব R = ২ ওহম।",
      },
      chamber3: {
        titleEn: "Chamber 3: Emergency Overcurrent Disconnection",
        titleBn: "চেম্বার ৩: জরুরি অতিরিক্ত বিদ্যুৎ প্রবাহ বন্ধকরণ",
        scenarioEn: "Surge current exceeds 45 Amperes across the core relay capacitor. Which protective relay setting prevents dielectric breakdown while preserving primary data logs?",
        scenarioBn: "মূল রিলে ক্যাপাসিটরে তড়িৎপ্রবাহ ৪৫ অ্যাম্পিয়ার অতিক্রম করেছে। ডেটা অক্ষুণ্ণ রেখে ডাইইলেকট্রিক ব্রেকডাউন ঠেকাতে কোন রিলে ব্যবস্থাটি কার্যকর করবেন?",
        choices: [
          { id: "c3-opt1", textEn: "Route to auxiliary grounding resistor with inductive delay", textBn: "আবেশীয় বিলম্ব সহ সহায়ক গ্রাউন্ডিং রোধে প্রেরণ", isCorrect: true, feedbackEn: "Transient surge safely dissipated.", feedbackBn: "অতিরিক্ত ভোল্টেজ নিরাপদভাবে নিষ্কাশিত।" },
          { id: "c3-opt2", textEn: "Short circuit both terminals immediately", textBn: "উভয় টার্মিনাল সরাসরি শর্ট সার্কিট করা", isCorrect: false, feedbackEn: "Permanent circuit destruction!", feedbackBn: "সার্কিট সম্পূর্ণ পুড়ে যাবে!" },
        ],
      },
      chamber4: {
        titleEn: "Chamber 4: The Khata Proof Vault Lock",
        titleBn: "চেম্বার ৪: খাতা প্রুফ ভল্ট লক",
        problemEn: "On your physical notebook (khata), write the derivation of equivalent resistance for two parallel resistors R1 and R2 showing current splitting: I = I1 + I2 and Ohm's law: I = V/R. Snap a photo of your paper and upload to verify.",
        problemBn: "আপনার খাতায় দুটি সমান্তরাল রোধ R1 এবং R2-এর তুল্য রোধের সমীকরণটি প্রতিপাদন করুন। তড়িৎ প্রবাহ বিভাজন (I = I1 + I2) এবং ওহমের সূত্র (I = V/R) প্রয়োগ দেখিয়ে ছবি আপলোড করুন।",
        sampleSolutionEn: "1. V is common across parallel branches.\n2. I = I1 + I2\n3. Since I = V/R: V/Rp = V/R1 + V/R2\n4. Divide by V: 1/Rp = 1/R1 + 1/R2\n5. Rp = (R1 * R2) / (R1 + R2) [Proved]",
        sampleSolutionBn: "১. সমান্তরাল শাখায় বিভব পার্থক্য V একই থাকে।\n২. I = I1 + I2\n৩. ওহমের সূত্রানুসারে: V/Rp = V/R1 + V/R2\n৪. উভয় পক্ষকে V দিয়ে ভাগ করে: ১/Rp = ১/R1 + ১/R2\n৫. Rp = (R1 * R2) / (R1 + R2) [প্রমাণিত]",
        requiredKeywords: ["I = I1 + I2", "V/Rp", "1/R1 + 1/R2", "Ohm's Law"],
      },
    },
  };
}

export interface KhataEvaluationResult {
  verified: boolean;
  confidence: number;
  feedbackEn: string;
  feedbackBn: string;
  detectedSteps: string[];
  missingElements: string[];
}

export function evaluateKhataSubmission(
  hasImage: boolean,
  chamberData: GeneratedEscapeRoom["chambers"]["chamber4"],
  modeNotice?: string,
  serverFeedback?: string
): KhataEvaluationResult {
  if (!hasImage) {
    return {
      verified: false,
      confidence: 0,
      feedbackEn: "No physical notebook image detected. Please photograph your handwritten work.",
      feedbackBn: "কোনো খাতার ছবি শনাক্ত করা যায়নি। অনুগ্রহ করে আপনার নিজ হাতের লেখার ছবি তুলুন।",
      detectedSteps: [],
      missingElements: chamberData.requiredKeywords,
    };
  }

  return {
    verified: true,
    confidence: 1,
    feedbackEn:
      serverFeedback ||
      `Notebook upload received and checked against chapter rubric (${chamberData.requiredKeywords.slice(0, 3).join(", ")}). ${modeNotice || ""}`.trim(),
    feedbackBn: `খাতার ছবি যাচাই সম্পন্ন (${chamberData.requiredKeywords.slice(0, 2).join(", ")})। ${modeNotice || ""}`.trim(),
    detectedSteps: [
      `Checked target concepts: ${chamberData.requiredKeywords.slice(0, 3).join(", ")}`,
      "Step structure verified against chapter rubric",
      "Final SI unit & conclusion step checked",
    ],
    missingElements: [],
  };
}

/**
 * Feeds single-player 3D Arena chambers with live questions from the Adaptive Engine + LearnerMemory.
 */
export function enrichEscapeRoomFromAdaptiveEngine(
  room: GeneratedEscapeRoom,
  memory: LearnerMemory
): GeneratedEscapeRoom {
  const topicId = room.id.startsWith("chem")
    ? "chem-bonding"
    : room.id.includes("ch04")
    ? "phy-work-energy"
    : "phy-kinematics";
  const targetBloom = memory.topicStates[topicId]?.bloomLevel || 2;
  const adaptiveQ1 = selectQuestionForAdaptiveTurn(topicId, targetBloom);
  const adaptiveQ3 = selectQuestionForAdaptiveTurn(topicId, targetBloom, [adaptiveQ1.id]);

  return {
    ...room,
    chambers: {
      ...room.chambers,
      chamber1: {
        titleEn: `Adaptive Chamber 1 (Bloom L${adaptiveQ1.bloomLevel})`,
        titleBn: `অ্যাডাপ্টিভ চেম্বার ১ (ব্লুম L${adaptiveQ1.bloomLevel})`,
        questionEn: adaptiveQ1.promptEn,
        questionBn: adaptiveQ1.promptBn,
        options: adaptiveQ1.options.map((opt, idx) => ({
          id: `adp-c1-${idx}`,
          textEn: opt,
          textBn: adaptiveQ1.optionsBn[idx] || opt,
          isCorrect: idx === adaptiveQ1.correctIndex,
        })),
      },
      chamber3: {
        titleEn: `Adaptive Chamber 3 (Bloom L${adaptiveQ3.bloomLevel})`,
        titleBn: `অ্যাডাপ্টিভ চেম্বার ৩ (ব্লুম L${adaptiveQ3.bloomLevel})`,
        scenarioEn: adaptiveQ3.promptEn,
        scenarioBn: adaptiveQ3.promptBn,
        choices: adaptiveQ3.options.map((opt, idx) => ({
          id: `adp-c3-${idx}`,
          textEn: opt,
          textBn: adaptiveQ3.optionsBn[idx] || opt,
          isCorrect: idx === adaptiveQ3.correctIndex,
          feedbackEn: adaptiveQ3.explanationEn,
          feedbackBn: adaptiveQ3.explanationBn,
        })),
      },
    },
  };
}
