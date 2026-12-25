export interface Chapter {
  id: string;
  chapterNumber: number;
  titleEn: string;
  titleBn: string;
  summaryEn: string;
  summaryBn: string;
  editionYear?: number;
  sourceBookBn?: string;
  bookPageRange?: string;
  isUnlocked: boolean;
  masteryPercent: number;
  themeSlug: "chemistry_lab" | "bengal_archive" | "orbital_station" | "crypto_vault" | "biology_cell";
  totalTimeMinutes: number;
  xpReward: number;
  keyFormulas: string[];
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

export interface Subject {
  id: string;
  code: string;
  nameEn: string;
  nameBn: string;
  iconName: string;
  classNumber: number;
  chapters: Chapter[];
}

export const NCTB_CLASSES = [
  { classNumber: 1, nameEn: "Class 1 (Primary)", nameBn: "১ম শ্রেণি (প্রাথমিক)" },
  { classNumber: 2, nameEn: "Class 2 (Primary)", nameBn: "২য় শ্রেণি (প্রাথমিক)" },
  { classNumber: 3, nameEn: "Class 3 (Primary)", nameBn: "৩য় শ্রেণি (প্রাথমিক)" },
  { classNumber: 4, nameEn: "Class 4 (Primary)", nameBn: "৪র্থ শ্রেণি (প্রাথমিক)" },
  { classNumber: 5, nameEn: "Class 5 (Primary)", nameBn: "৫ম শ্রেণি (প্রাথমিক)" },
  { classNumber: 6, nameEn: "Class 6 (Junior)", nameBn: "৬ষ্ঠ শ্রেণি (মাধ্যমিক)" },
  { classNumber: 7, nameEn: "Class 7 (Junior)", nameBn: "৭ম শ্রেণি (মাধ্যমিক)" },
  { classNumber: 8, nameEn: "Class 8 (JSC / Junior)", nameBn: "৮ম শ্রেণি (জেএসসি)" },
  { classNumber: 9, nameEn: "Class 9 (Secondary)", nameBn: "৯ম শ্রেণি (এসএসসি ১ম বর্ষ)" },
  { classNumber: 10, nameEn: "Class 10 (SSC Candidate)", nameBn: "১০ম শ্রেণি (এসএসসি পরীক্ষার্থী)" },
  { classNumber: 11, nameEn: "Class 11 (College / HSC 1st)", nameBn: "১১শ শ্রেণি (এইচএসসি ১ম বর্ষ)" },
  { classNumber: 12, nameEn: "Class 12 (College / HSC Candidate)", nameBn: "১২শ শ্রেণি (এইচএসসি পরীক্ষার্থী)" },
  { classNumber: 99, nameEn: "Others / Higher Ed / Custom", nameBn: "অন্যান্য / উচ্চশিক্ষা / স্ব-উদ্যোগ" },
];

export const SUBJECTS_CLASS_10: Subject[] = [
  {
    id: "sub-c10-phy",
    code: "PHY910",
    nameEn: "Physics",
    nameBn: "পদার্থবিজ্ঞান",
    iconName: "Zap",
    classNumber: 9,
    chapters: [
      {
        id: "phy-c9-ch01",
        chapterNumber: 1,
        titleEn: "Physical Quantities And Their Measurement",
        titleBn: "ভৌত রাশি এবং তাদের পরিমাপ",
        summaryEn:
          "7 SI base units, prefixes, dimensional equation [F] = [MLT^-2], slide calipers (VC = 0.1 mm), screw gauge (LC = 0.01 mm), and relative error (NCTB 2026 Ed., pp. 1-31).",
        summaryBn:
          "৭টি মৌলিক SI একক, উপসর্গ, মাত্রা সমীকরণ [F] = [MLT^-2], ভার্নিয়ার স্কেল, স্ক্রু-গেইজ ও পরিমাপের আপেক্ষিক ত্রুটি (NCTB ২০২৬ সংস্করণ, পৃষ্ঠা ১-৩১)।",
        editionYear: 2026,
        sourceBookBn: "NCTB পদার্থবিজ্ঞান (৯ম-১০ম শ্রেণি), ২০২৬",
        bookPageRange: "পৃষ্ঠা ১-৩১",
        isUnlocked: true,
        masteryPercent: 0,
        themeSlug: "orbital_station",
        totalTimeMinutes: 12,
        xpReward: 350,
        keyFormulas: ["$L = M + V \\times VC$", "$VC = \\frac{1\\,\\text{mm}}{10} = 0.1\\,\\text{mm}$", "$[F] = [MLT^{-2}]$", "$\\text{Relative Error} = \\frac{\\Delta x}{x}$"],
        chambers: {
          chamber1: {
            titleEn: "SI Base Units",
            titleBn: "মৌলিক রাশি ও একক",
            questionEn: "Which of the following represents the dimensional equation of Force ($F = ma$)?",
            questionBn: "নিচের কোনটি বল ($F = ma$)-এর সঠিক মাত্রা সমীকরণ?",
            options: [
              { id: "a", textEn: "$[MLT^{-2}]$", textBn: "$[MLT^{-2}]$", isCorrect: true },
              { id: "b", textEn: "$[ML^2T^{-2}]$", textBn: "$[ML^2T^{-2}]$", isCorrect: false },
              { id: "c", textEn: "$[ML^{-1}T^{-2}]$", textBn: "$[ML^{-1}T^{-2}]$", isCorrect: false },
              { id: "d", textEn: "$[MLT^{-1}]$", textBn: "$[MLT^{-1}]$", isCorrect: false },
            ],
          },
          chamber2: {
            titleEn: "Vernier Constant Lock",
            titleBn: "ভার্নিয়ার ধ্রুবক গণনা",
            promptEn:
              "If 10 vernier scale divisions equal 9 main scale divisions (each $1\\,\\text{mm}$), find the vernier constant ($VC = \\frac{s}{n}$) in $\\text{mm}$ (enter decimal number e.g. 0.1).",
            promptBn:
              "ভার্নিয়ার স্কেলের ১০ ভাগ মূল স্কেলের ৯ ভাগের ($s = 1\\,\\text{mm}$) সমান হলে ভার্নিয়ার ধ্রুবক ($VC = \\frac{s}{n}$) কত $\\text{mm}$ হবে? (দশমিক সংখ্যা লিখো, যেমন 0.1)",
            puzzleType: "numeric",
            correctAnswer: "0.1",
            hintEn: "Use $VC = \\frac{1\\,\\text{mm}}{10}$.",
            hintBn: "সূত্র ব্যবহার করো: $VC = \\frac{1\\,\\text{mm}}{10}$।",
          },
          chamber3: {
            titleEn: "Measurement Error Check",
            titleBn: "ত্রুটি ও সূক্ষ্মতা যাচাই",
            scenarioEn:
              "A student measures a cube edge as $L = 10\\,\\text{cm}$ with $\\pm 0.2\\,\\text{cm}$ error. How does percentage error affect cube volume $V = L^3$?",
            scenarioBn:
              "একটি ঘনকের বাহু $L = 10\\,\\text{cm}$ পরিমাপে $\\pm 0.2\\,\\text{cm}$ ($2\\%$) ত্রুটি হলে আয়তন $V = L^3$ নির্ণয়ে শতকরা সর্বোচ্চ ত্রুটি কত হবে?",
            choices: [
              {
                id: "c1",
                textEn: "$3 \\times 2\\% = 6\\%$ approximate error in volume",
                textBn: "আয়তনে প্রায় $3 \\times 2\\% = 6\\%$ ত্রুটি হবে",
                isCorrect: true,
                feedbackEn: "Volume scales with $L^3$, so relative error multiplies by power 3 ($6\\%$).",
                feedbackBn: "সঠিক! $V = L^3$ হওয়ায় ত্রুটির শতকরা হার ঘাত ৩ দিয়ে গুণ হয়ে $6\\%$ হয়।",
              },
              {
                id: "c2",
                textEn: "Only $2\\%$ error unchanged",
                textBn: "কেবল $2\\%$ ত্রুটি অপরিবর্তিত থাকবে",
                isCorrect: false,
                feedbackEn: "When multiplying three lengths ($L \\times L \\times L$), relative errors add up.",
                feedbackBn: "ভুল: তিনটি দৈর্ঘ্য গুণ করলে আপেক্ষিক ত্রুটিগুলো যোগ হয়ে ৩ গুণ হয়।",
              },
            ],
          },
          chamber4: {
            titleEn: "Creative & Paper Proof: Screw Gauge",
            titleBn: "খাতায় সমাধান: স্ক্রু-গজ ও ব্যাস নির্ণয়",
            problemEn:
              "On paper, draw a labeled sketch or write full steps finding diameter $d = L + N \\times LC$ when main scale reads $2\\,\\text{mm}$, circular scale is at $35$, pitch $= 1\\,\\text{mm}$, and divisions $= 100$.",
            problemBn:
              "তোমার খাতায় লেখো: একটি স্ক্রু-গজের রৈখিক স্কেল পাঠ $2\\,\\text{mm}$, বৃত্তাকার স্কেলের ভাগ সংখ্যা $35$, পিচ $1\\,\\text{mm}$ ও মোট ভাগ $100$ হলে তারটির ব্যাস $d = L + N \\times LC$ নির্ণয় করো।",
            sampleSolutionEn: "LC = 1/100 = 0.01 mm; d = 2 + 35 * 0.01 = 2.35 mm.",
            sampleSolutionBn: "নূন্যতম গণনা LC = 1/100 = 0.01 mm; ব্যাস d = 2 + (35 × 0.01) = 2.35 mm।",
            requiredKeywords: ["0.01", "2.35"],
          },
        },
      },
      {
        id: "phy-c10-ch02",
        chapterNumber: 2,
        titleEn: "Motion",
        titleBn: "গতি",
        summaryEn: "Scalar and vector quantities, uniform acceleration equations, falling body laws (Galileo), and velocity-time graphs (NCTB 2026 Ed., pp. 32-61).",
        summaryBn: "স্কেলার ও ভেক্টর রাশি, সমত্বরণে গতির সমীকরণ, গ্যালিলিওর পড়ন্ত বস্তুর সূত্র ও বেগ-সময় লেখচিত্র (NCTB ২০২৬ সংস্করণ, পৃষ্ঠা ৩২-৬১)।",
        editionYear: 2026,
        sourceBookBn: "NCTB পদার্থবিজ্ঞান (৯ম-১০ম শ্রেণি), ২০২৬",
        bookPageRange: "পৃষ্ঠা ৩২-৬১",
        isUnlocked: true,
        masteryPercent: 85,
        themeSlug: "orbital_station",
        totalTimeMinutes: 20,
        xpReward: 350,
        keyFormulas: ["$v = u + at$", "$s = ut + \\frac{1}{2}at^2$", "$v^2 = u^2 + 2as$", "$h = \\frac{1}{2}gt^2$"],
        chambers: {
          chamber1: {
            titleEn: "Chamber 1: Gravitational Vector Lock",
            titleBn: "চেম্বার ১: অভিকর্ষজ ভেক্টর লক",
            questionEn: "A projectile is launched vertically upward at 29.4 m/s. Taking g = 9.8 m/s^2, what is its velocity at the peak altitude?",
            questionBn: "একটি প্রজেক্টাইল ২৯.৪ মি/সে বেগে খাড়া উপরের দিকে নিক্ষেপ করা হলো। g = ৯.৮ মি/সে^২ হলে সর্বোচ্চ উচ্চতায় এর বেগ কত?",
            options: [
              { id: "opt-1", textEn: "0 m/s (Instantaneous rest)", textBn: "০ মি/সে (মুহূর্তের স্থির অবস্থা)", isCorrect: true },
              { id: "opt-2", textEn: "9.8 m/s downward", textBn: "৯.৮ মি/সে নিচের দিকে", isCorrect: false },
              { id: "opt-3", textEn: "29.4 m/s upward", textBn: "২৯.৪ মি/সে উপরের দিকে", isCorrect: false },
              { id: "opt-4", textEn: "14.7 m/s", textBn: "১৪.৭ মি/সে", isCorrect: false },
            ],
          },
          chamber2: {
            titleEn: "Chamber 2: Kinetic Deceleration Code",
            titleBn: "চেম্বার ২: গতিশক্তি মন্দন কোড",
            promptEn: "A vehicle traveling at 20 m/s applies constant brakes and halts across 40 meters. Calculate the magnitude of deceleration in m/s^2. Enter the numeric value below.",
            promptBn: "২০ মি/সে বেগে চলমান একটি গাড়ি ব্রেক চেপে ৪০ মিটার দূরত্বে থেমে যায়। মন্দনের মান (মি/সে^২) বের করুন। নিচে কেবল সংখ্যাটি লিখুন।",
            puzzleType: "numeric",
            correctAnswer: "5",
            hintEn: "Apply formula: v^2 = u^2 - 2as where v = 0, u = 20, s = 40.",
            hintBn: "সূত্র প্রয়োগ করুন: v^2 = u^2 - 2as যেখানে v = ০, u = ২০, s = ৪০।",
          },
          chamber3: {
            titleEn: "Chamber 3: Orbital De-orbit Stabilization",
            titleBn: "চেম্বার ৩: অরবিটাল কক্ষপথ স্থিতিশীলকরণ সংকট",
            scenarioEn: "The telemetry relay module is losing altitude at 15 m/s. An emergency thruster can deliver 3 m/s^2 forward thrust. Ground control must determine the exact burn duration to reverse velocity to +15 m/s to escape thermal atmospheric entry.",
            scenarioBn: "টেলিমেট্রি রিলে মডিউলটি প্রতি সেকেন্ডে ১৫ মিটার বেগে নিচে নামছে। একটি জরুরি থ্রাস্টার ৩ মি/সে^২ ত্বরণ প্রদান করতে পারে। বায়ুমণ্ডলে পুড়ে যাওয়া এড়াতে বেগ +১৫ মি/সে এ রূপান্তর করতে কত সেকেন্ড থ্রাস্টার চালু রাখতে হবে?",
            choices: [
              { id: "c3-opt1", textEn: "10 seconds burn", textBn: "১০ সেকেন্ড থ্রাস্টার বার্ন", isCorrect: true, feedbackEn: "Accurate! delta v = 30 m/s; t = 30 / 3 = 10s.", feedbackBn: "সঠিক! মোট বেগের পরিবর্তন = ৩০ মি/সে; সময় = ৩০ / ৩ = ১০ সেকেন্ড।" },
              { id: "c3-opt2", textEn: "5 seconds burn", textBn: "৫ সেকেন্ড থ্রাস্টার বার্ন", isCorrect: false, feedbackEn: "Insufficient thrust; craft would only reach 0 m/s.", feedbackBn: "অপর্যাপ্ত সময়; মডিউলটি কেবল শূন্য বেগে পৌঁছাবে।" },
              { id: "c3-opt3", textEn: "15 seconds burn", textBn: "১৫ সেকেন্ড থ্রাস্টার বার্ন", isCorrect: false, feedbackEn: "Overthrust would rupture guidance fuel cell.", feedbackBn: "অতিরিক্ত থ্রাস্টে ফুয়েল সেল ক্ষতিগ্রস্ত হবে।" },
            ],
          },
          chamber4: {
            titleEn: "Chamber 4: The Khata Proof Vault Lock",
            titleBn: "চেম্বার ৪: খাতা প্রুফ ভল্ট লক",
            problemEn: "Derive the kinematic formula s = ut + 0.5at^2 starting from average velocity (v_avg = (u + v)/2) and acceleration definition (a = (v - u)/t). Write the 4-step derivation on your paper notebook (khata), photograph it, and upload.",
            problemBn: "গড় বেগ (v_avg = (u + v)/২) এবং ত্বরণের সংজ্ঞা (a = (v - u)/t) থেকে s = ut + ০.৫at^২ সমীকরণটি প্রতিপাদন করুন। আপনার খাতায় ৪টি ধাপে প্রমাণটি লিখুন, ছবি তুলুন এবং আপলোড করুন।",
            sampleSolutionEn: "1. s = v_avg * t\n2. v_avg = (u + v) / 2\n3. Substitute v = u + at into v_avg: (u + u + at)/2 = u + 0.5at\n4. s = (u + 0.5at) * t = ut + 0.5at^2 [Q.E.D.]",
            sampleSolutionBn: "১. s = v_avg * t\n২. v_avg = (u + v) / ২\n৩. v = u + at বসিয়ে: (u + u + at)/২ = u + ০.৫at\n৪. s = (u + ০.৫at) * t = ut + ০.৫at^২ [প্রমাণিত]",
            requiredKeywords: ["average velocity", "v = u + at", "ut + 0.5at^2", "s ="],
          },
        },
      },
      {
        id: "phy-c10-ch04",
        chapterNumber: 4,
        titleEn: "Work, Power & Energy",
        titleBn: "কাজ, ক্ষমতা ও শক্তি",
        summaryEn: "Kinetic and potential energy conservation, mechanical power, efficiency calculations, work done against gravity (NCTB 2026 Ed., pp. 98-126).",
        summaryBn: "গতিশক্তি ও বিভব শক্তির নিত্যতা সূত্র, যান্ত্রিক ক্ষমতা, কর্মদক্ষতা হিসাব, অভিকর্ষের বিপরীতে সম্পাদিত কাজ (NCTB ২০২৬ সংস্করণ, পৃষ্ঠা ৯৮-১২৬)।",
        editionYear: 2026,
        sourceBookBn: "NCTB পদার্থবিজ্ঞান (৯ম-১০ম শ্রেণি), ২০২৬",
        bookPageRange: "পৃষ্ঠা ৯৮-১২৬",
        isUnlocked: true,
        masteryPercent: 62,
        themeSlug: "orbital_station",
        totalTimeMinutes: 25,
        xpReward: 400,
        keyFormulas: ["W = F * s * cos(theta)", "Ek = 0.5 * m * v^2", "Ep = m * g * h", "P = W / t", "eta = (P_out / P_in) * 100%"],
        chambers: {
          chamber1: {
            titleEn: "Chamber 1: Conservation Principle Lock",
            titleBn: "চেম্বার ১: শক্তির নিত্যতা সূত্র লক",
            questionEn: "A 2 kg mass is dropped from 20 meters. What is its kinetic energy at the instant it strikes the ground? (g = 9.8 m/s^2)",
            questionBn: "২ কেজি ভরের একটি বস্তুকে ২০ মিটার উঁচু থেকে ফেলে দেওয়া হলো। মাটিতে আঘাতের মুহূর্তে এর গতিশক্তি কত? (g = ৯.৮ মি/সে^২)",
            options: [
              { id: "w-opt1", textEn: "392 Joules", textBn: "৩৯২ জুল", isCorrect: true },
              { id: "w-opt2", textEn: "196 Joules", textBn: "১৯৬ জুল", isCorrect: false },
              { id: "w-opt3", textEn: "98 Joules", textBn: "৯৮ জুল", isCorrect: false },
              { id: "w-opt4", textEn: "784 Joules", textBn: "৭৮৪ জুল", isCorrect: false },
            ],
          },
          chamber2: {
            titleEn: "Chamber 2: Mechanical Efficiency Code",
            titleBn: "চেম্বার ২: যান্ত্রিক কর্মদক্ষতা কোড",
            promptEn: "An electric water pump of 2000 Watts input power lifts 1000 kg of water to a height of 10 meters in 60 seconds (take g = 9.8 m/s^2). What is its efficiency percentage (rounded to 1 decimal)? Enter numeric value.",
            promptBn: "২০০০ ওয়াট ইনপুট ক্ষমতার একটি মোটর ৬০ সেকেন্ডে ১০০০ কেজি পানি ১০ মিটার উঁচুতে তোলে (g = ৯.৮ মি/সে^২)। এর কর্মদক্ষতা কত শতাংশ? কেবল সংখ্যা লিখুন।",
            puzzleType: "numeric",
            correctAnswer: "81.7",
            hintEn: "Work done = m*g*h = 98000 J. Output Power = 98000/60 = 1633.3 W. Efficiency = (1633.3 / 2000) * 100.",
            hintBn: "কাজের পরিমাণ = m*g*h = ৯৮০০০ জুল। আউটপুট ক্ষমতা = ৯৮০০০/৬০ = ১৬৩৩.৩ ওয়াট। কর্মদক্ষতা = (১৬৩৩.৩ / ২০০০) * ১০০।",
          },
          chamber3: {
            titleEn: "Chamber 3: Hydro-Generator Overheat Crisis",
            titleBn: "চেম্বার ৩: হাইড্রো-জেনারেটর অতিরিক্ত উত্তাপ সংকট",
            scenarioEn: "The turbine sluice gate is jammed at 45% aperture. The water head drops by 12 meters while flow rate surges to 400 L/s. To prevent thermal meltdown, which power dispatch adjustment maintains constant kinetic dissipation?",
            scenarioBn: "টারবাইনের স্লুইস গেট ৪৫% খোলায় আটকে গেছে। পানির উচ্চতা ১২ মিটার কমে গেছে অথচ প্রবাহ হার ৪০০ লি/সে এ উন্নীত হয়েছে। মেল্টডাউন রুখতে কোন ব্যবস্থাটি গ্রহণ করবেন?",
            choices: [
              { id: "c3-w1", textEn: "Engage auxiliary eddy-current brake at 47 kW load", textBn: "৪৭ কিলোওয়াট লোডে এডি-কারেন্ট ব্রেক সংযুক্ত করুন", isCorrect: true, feedbackEn: "Optimal thermal stabilization achieved.", feedbackBn: "সঠিক ভারসাম্য অর্জিত হয়েছে।" },
              { id: "c3-w2", textEn: "Shut down cooling pumps completely", textBn: "কুলিং পাম্প সম্পূর্ণ বন্ধ করুন", isCorrect: false, feedbackEn: "Catastrophic heat buildup!", feedbackBn: "মারাত্মক উত্তাপে টারবাইন ধ্বংস হবে!" },
            ],
          },
          chamber4: {
            titleEn: "Chamber 4: The Khata Proof Vault Lock",
            titleBn: "চেম্বার ৪: খাতা প্রুফ ভল্ট লক",
            problemEn: "Prove that the sum of kinetic energy and potential energy of a freely falling body of mass m from height h remains constant at all intermediate points x. Show all steps on your paper notebook (khata) and upload.",
            problemBn: "প্রমাণ করুন যে, h উচ্চতা থেকে মুক্তভাবে পড়ন্ত m ভরের বস্তুর যেকোনো বিন্দু x-এ মোট যান্ত্রিক শক্তি (Ep + Ek) ধ্রুব থাকে। খাতায় পরিষ্কারভাবে প্রমাণটি লিখে ছবি আপলোড করুন।",
            sampleSolutionEn: "At point A (height h): Ep = mgh, Ek = 0 -> Total = mgh.\nAt point B (fallen distance x): Ep = mg(h - x), Ek = 0.5*m*(2gx) = mgx -> Total = mgh.\nAt point C (ground): Ep = 0, Ek = 0.5*m*(2gh) = mgh -> Total = mgh. Proved.",
            sampleSolutionBn: "বিন্দু A (উচ্চতা h): Ep = mgh, Ek = ০ -> মোট = mgh।\nবিন্দু B (x দূরত্ব পতনে): Ep = mg(h - x), Ek = ০.৫*m*(২gx) = mgx -> মোট = mgh।\nবিন্দু C (ভূমিতে): Ep = ০, Ek = ০.৫*m*(২gh) = mgh -> মোট = mgh। প্রমাণিত।",
            requiredKeywords: ["Ep = mgh", "Ek = 0.5mv^2", "Total = mgh", "constant"],
          },
        },
      },
    ],
  },
  {
    id: "sub-c10-chem",
    code: "CHEM102",
    nameEn: "Chemistry",
    nameBn: "রসায়ন",
    iconName: "FlaskConical",
    classNumber: 10,
    chapters: [
      {
        id: "chem-c10-ch05",
        chapterNumber: 5,
        titleEn: "Chemical Bonds & Molecular Orbitals",
        titleBn: "রাসায়নিক বন্ধন ও আণবিক গঠন",
        summaryEn: "Ionic, covalent, and metallic bonds, octet and duplet rules, electron dot formulas, polar covalent molecules.",
        summaryBn: "আয়নিক, সমযোজী ও ধাতব বন্ধন, অষ্টক ও দুইয়ের নিয়ম, লুইস ডট গঠন, পোলার সমযোজী অণু।",
        isUnlocked: true,
        masteryPercent: 70,
        themeSlug: "chemistry_lab",
        totalTimeMinutes: 20,
        xpReward: 380,
        keyFormulas: ["Octet Rule", "Delta EN > 1.7 (Ionic)", "0.5 < Delta EN < 1.7 (Polar)", "Lattice Energy"],
        chambers: {
          chamber1: {
            titleEn: "Chamber 1: Electronegativity Difference Lock",
            titleBn: "চেম্বার ১: তড়িৎ ঋণাত্মকতার পার্থক্য লক",
            questionEn: "Which molecule exhibits a polar covalent bond due to a moderate electronegativity difference between its bonded atoms?",
            questionBn: "পরমাণুদ্বয়ের মধ্যে পরিমিত তড়িৎ ঋণাত্মকতার পার্থক্যের কারণে নিচের কোন অণুটি পোলার সমযোজী বন্ধন প্রদর্শন করে?",
            options: [
              { id: "ch1-opt1", textEn: "H2O (Water)", textBn: "H2O (পানি)", isCorrect: true },
              { id: "ch1-opt2", textEn: "CH4 (Methane)", textBn: "CH4 (মিথেন)", isCorrect: false },
              { id: "ch1-opt3", textEn: "NaCl (Sodium Chloride)", textBn: "NaCl (সোডিয়াম ক্লোরাইড)", isCorrect: false },
              { id: "ch1-opt4", textEn: "O2 (Oxygen gas)", textBn: "O2 (অক্সিজেন গ্যাস)", isCorrect: false },
            ],
          },
          chamber2: {
            titleEn: "Chamber 2: Lewis Electron Structure Lock",
            titleBn: "চেম্বার ২: লুইস ইলেকট্রন বিন্যাস লক",
            promptEn: "How many total lone pair electrons are present on the central oxygen atom in a water (H2O) molecule? Enter single digit.",
            promptBn: "একটি পানির অণুর (H2O) কেন্দ্রীয় অক্সিজেন পরমাণুতে কতটি মুক্তজোড় (lone pair) ইলেকট্রন জোড়া বিদ্যমান? সংখ্যা লিখুন।",
            puzzleType: "numeric",
            correctAnswer: "2",
            hintEn: "Oxygen has 6 valence electrons; 2 form single bonds with Hydrogen, leaving 4 electrons (2 lone pairs).",
            hintBn: "অক্সিজেনের যোজনী স্তরে ৬টি ইলেকট্রন থাকে; ২টি হাইড্রোজেনের সাথে বন্ধন গঠন করে, বাকি ৪টি অর্থাৎ ২টি মুক্তজোড় থাকে।",
          },
          chamber3: {
            titleEn: "Chamber 3: Volatile Acid Reactor Stabilization",
            titleBn: "চেম্বার ৩: উদ্বায়ী অ্যাসিড রিঅ্যাক্টর স্থিতিশীলকরণ",
            scenarioEn: "Concentrated sulfuric acid (H2SO4) has breached the primary cooling duct. An exothermic reaction is raising temperatures by 4 degrees per second. Which reagent must be introduced in exact stoichiometry to neutralize the spill safely without violent thermal vapor release?",
            scenarioBn: "গাঢ় সালফিউরিক অ্যাসিড (H2SO4) শীতলীকরণ লাইনে লিক হয়েছে। তীব্র তাপোৎপাদী বিক্রিয়ায় প্রতি সেকেন্ডে ৪ ডিগ্রি তাপমাত্রা বাড়ছে। বাষ্প বিস্ফোরণ না ঘটিয়ে নিরাপদ প্রশমনে কোন বিকারকটি সঠিক অনুপাতে যোগ করবেন?",
            choices: [
              { id: "ch3-opt1", textEn: "Dilute Sodium Bicarbonate (NaHCO3) solution with buffer cooling", textBn: "বাফার কুলিং সহ লঘু সোডিয়াম বাইকার্বনেট (NaHCO3) দ্রবণ", isCorrect: true, feedbackEn: "Safe neutralization with controlled gas release and thermal control.", feedbackBn: "নিয়ন্ত্রিত প্রশমন সফল হয়েছে।" },
              { id: "ch3-opt2", textEn: "Pure solid Sodium Hydroxide (NaOH) pellets", textBn: "সরাসরি কঠিন সোডিয়াম হাইড্রক্সাইড (NaOH)", isCorrect: false, feedbackEn: "Extreme exothermic escalation: explosion imminent!", feedbackBn: "মারাত্মক তাপে বিস্ফোরিত হবে!" },
            ],
          },
          chamber4: {
            titleEn: "Chamber 4: The Khata Proof Vault Lock",
            titleBn: "চেম্বার ৪: খাতা প্রুফ ভল্ট লক",
            problemEn: "Draw the complete electron transfer dot-and-cross diagram showing the formation of Magnesium Chloride (MgCl2) from Mg and Cl atoms. Indicate electron loss, gain, and resulting ionic charges [Mg2+] and 2[Cl-]. Solve on paper notebook (khata) and photograph.",
            problemBn: "Mg এবং Cl পরমাণু থেকে ম্যাগনেসিয়াম ক্লোরাইড (MgCl2) গঠনের সম্পূর্ণ ইলেকট্রন আদান-প্রদান ডট ও ক্রস ডায়াগ্রাম আঁকুন। ইলেকট্রন ত্যাগ, গ্রহণ ও উৎপন্ন আয়নিক চার্জ [Mg2+] ও ২[Cl-] খাতায় এঁকে ছবি আপলোড করুন।",
            sampleSolutionEn: "1. Mg: 2, 8, 2 -> loses 2 electrons to become Mg2+ [2, 8]\n2. 2 Cl atoms: 2, 8, 7 each gain 1 electron to become 2 Cl- [2, 8, 8]\n3. Ionic formula: Mg2+ + 2Cl- -> MgCl2",
            sampleSolutionBn: "১. Mg: ২, ৮, ২ -> ২টি ইলেকট্রন ত্যাগ করে Mg2+ [২, ৮] হয়\n২. ২টি Cl পরমাণু: ২, ৮, ৭ প্রতিটি ১টি করে ইলেকট্রন গ্রহণ করে ২Cl- [২, ৮, ৮] হয়\n৩. আয়নিক বন্ধন: Mg2+ + ২Cl- -> MgCl2",
            requiredKeywords: ["Mg2+", "Cl-", "electron transfer", "2,8,2", "octet"],
          },
        },
      },
    ],
  },
  {
    id: "sub-c10-math",
    code: "MATH103",
    nameEn: "Higher Mathematics",
    nameBn: "উচ্চতর গণিত",
    iconName: "Calculator",
    classNumber: 10,
    chapters: [
      {
        id: "math-c10-ch09",
        chapterNumber: 9,
        titleEn: "Exponential & Logarithmic Functions",
        titleBn: "সূচকীয় ও লগারিদমীয় ফাংশন",
        summaryEn: "Laws of indices, logarithmic transformations, domain and range of exponential functions, logarithmic equations.",
        summaryBn: "সূচকের নিয়মাবলী, লগারিদমের রূপান্তর সূত্র, সূচকীয় ফাংশনের ডোমেন ও রেঞ্জ, লগ সমীকরণ সমাধান।",
        isUnlocked: true,
        masteryPercent: 78,
        themeSlug: "crypto_vault",
        totalTimeMinutes: 25,
        xpReward: 420,
        keyFormulas: ["log_a(x * y) = log_a(x) + log_a(y)", "a^(log_a(x)) = x", "log_b(a) = 1 / log_a(b)"],
        chambers: {
          chamber1: {
            titleEn: "Chamber 1: Logarithmic Base Transformation",
            titleBn: "চেম্বার ১: লগারিদম ভিত্তি রূপান্তর লক",
            questionEn: "If log_x(324) = 4, what is the positive real value of the base x?",
            questionBn: "যদি log_x(৩২৪) = ৪ হয়, তবে ভিত্তিমূল x-এর ধনাত্মক বাস্তব মান কত?",
            options: [
              { id: "m-opt1", textEn: "3 * sqrt(2)", textBn: "৩ * রুট(২)", isCorrect: true },
              { id: "m-opt2", textEn: "2 * sqrt(3)", textBn: "২ * রুট(৩)", isCorrect: false },
              { id: "m-opt3", textEn: "6", textBn: "৬", isCorrect: false },
              { id: "m-opt4", textEn: "18", textBn: "১৮", isCorrect: false },
            ],
          },
          chamber2: {
            titleEn: "Chamber 2: Exponential Cryptographic Hash",
            titleBn: "চেম্বার ২: সূচকীয় ক্রিপ্টোগ্রাফিক হ্যাশ কোড",
            promptEn: "Solve for x in the equation: 2^(2x + 1) = 128. What is the value of x? Enter single digit.",
            promptBn: "সমীকরণটি সমাধান করুন: ২^(২x + ১) = ১২৮। x-এর মান কত? কেবল সংখ্যা লিখুন।",
            puzzleType: "numeric",
            correctAnswer: "3",
            hintEn: "128 = 2^7. Therefore 2x + 1 = 7, so 2x = 6.",
            hintBn: "১২৮ = ২^৭। সুতরাং ২x + ১ = ৭, অতএব ২x = ৬, x = ৩।",
          },
          chamber3: {
            titleEn: "Chamber 3: Algorithmic Key Derivation Failure",
            titleBn: "চেম্বার ৩: অ্যালগরিদমিক কী রূপান্তর বিপর্যয়",
            scenarioEn: "A secure blockchain vault node is locked in an exponential decay loop with factor e^(-0.05t). At t = 0, initial state is 1000 units. To abort the purge countdown before it hits the critical threshold of 135 units, what integer elapsed second t matches the closest floor estimate? (Take ln(0.135) approx -2.00)",
            scenarioBn: "একটি সিকিউর ব্লকচেন ভল্ট নোড e^(-০.০৫t) হারে ক্ষয় চক্রে আটকে গেছে। শুরুতে মান ছিল ১০০০। সংকটজনক সীমা ১৩৫ ইউনিটে পৌঁছার সময় t বের করুন। (ln(০.১৩৫) প্রায় -২.০০)",
            choices: [
              { id: "m3-opt1", textEn: "t = 40 seconds", textBn: "t = ৪০ সেকেন্ড", isCorrect: true, feedbackEn: "Accurate! -0.05t = -2.00 -> t = 40s.", feedbackBn: "সঠিক গণনা! -০.০৫t = -২.০০ -> t = ৪০ সেকেন্ড।" },
              { id: "m3-opt2", textEn: "t = 20 seconds", textBn: "t = ২০ সেকেন্ড", isCorrect: false, feedbackEn: "Too early; state is still above threshold.", feedbackBn: "ভুল সময়।" },
            ],
          },
          chamber4: {
            titleEn: "Chamber 4: The Khata Proof Vault Lock",
            titleBn: "চেম্বার ৪: খাতা প্রুফ ভল্ট লক",
            problemEn: "Solve the logarithmic equation on your physical notebook (khata): log_10(x + 2) + log_10(x - 1) = 1. Show quadratic factorization, reject extraneous negative roots, and state the exact positive root. Upload photo.",
            problemBn: "আপনার খাতায় লগারিদমীয় সমীকরণটি সমাধান করুন: log_10(x + ২) + log_10(x - ১) = ১। দ্বিঘাত সমীকরণ গঠন ও উৎপাদকে বিশ্লেষণ দেখান, ঋণাত্মক মান বর্জনের কারণ লিখুন এবং চূড়ান্ত মান উল্লেখ করে ছবি আপলোড করুন।",
            sampleSolutionEn: "1. log_10((x + 2)(x - 1)) = 1\n2. (x + 2)(x - 1) = 10^1 = 10\n3. x^2 + x - 2 - 10 = 0 -> x^2 + x - 12 = 0\n4. (x + 4)(x - 3) = 0\n5. x = 3 (since x = -4 makes log argument negative). Final root: x = 3.",
            sampleSolutionBn: "১. log_10((x + ২)(x - ১)) = ১\n২. x^২ + x - ২ = ১০\n৩. x^২ + x - ১২ = ০\n৪. (x + ৪)(x - ৩) = ০\n৫. x = ৩ (লগের মান ঋণাত্মক হতে পারে না বলে x = -৪ অগ্রাহ্য)। চূড়ান্ত উত্তর: x = ৩।",
            requiredKeywords: ["x^2 + x - 12 = 0", "(x + 4)(x - 3)", "x = 3", "extraneous"],
          },
        },
      },
    ],
  },
  {
    id: "sub-c10-bgs",
    code: "BGS104",
    nameEn: "Bangladesh & Global Studies",
    nameBn: "বাংলাদেশ ও বিশ্বপরিচয়",
    iconName: "Globe",
    classNumber: 10,
    chapters: [
      {
        id: "bgs-c10-ch01",
        chapterNumber: 1,
        titleEn: "The Language Movement & Historic Struggle",
        titleBn: "পূর্ব বাংলার আন্দোলন ও জাতীয়তাবাদের উত্থান (১৯৪৭-১৯৭০)",
        summaryEn: "1952 Language Movement, United Front 1954, 6-Point Movement 1966, Mass Uprising 1969, and 1970 General Elections.",
        summaryBn: "১৯৫২ সালের ভাষা আন্দোলন, ১৯৫৪ সালের যুক্তফ্রন্ট নির্বাচন, ১৯৬৬ সালের ঐতিহাসিক ৬ দফা, ১৯৬৯ সালের গণঅভ্যুত্থান এবং ১৯৭০ সালের সাধারণ নির্বাচন।",
        isUnlocked: true,
        masteryPercent: 90,
        themeSlug: "bengal_archive",
        totalTimeMinutes: 20,
        xpReward: 360,
        keyFormulas: ["1952: Language Movement", "1966: 6-Point Magna Carta", "1969: Mass Uprising", "1970: 167 of 169 Seats"],
        chambers: {
          chamber1: {
            titleEn: "Chamber 1: Historic Chronology Lock",
            titleBn: "চেম্বার ১: ঐতিহাসিক কালানুক্রমিক লক",
            questionEn: "In which historic year was the 6-Point Programme, often hailed as the Magna Carta of Bengali national liberation, proclaimed by Bangabandhu Sheikh Mujibur Rahman in Lahore?",
            questionBn: "বাঙালি জাতির মুক্তির সনদ হিসেবে পরিচিত ঐতিহাসিক ৬-দফা কর্মসূচি কত সালে লাহোরে বঙ্গবন্ধু শেখ মুজিবুর রহমান উত্থাপন করেন?",
            options: [
              { id: "bgs-opt1", textEn: "1966", textBn: "১৯৬৬", isCorrect: true },
              { id: "bgs-opt2", textEn: "1952", textBn: "১৯৫২", isCorrect: false },
              { id: "bgs-opt3", textEn: "1969", textBn: "১৯৬৯", isCorrect: false },
              { id: "bgs-opt4", textEn: "1970", textBn: "১৯৭০", isCorrect: false },
            ],
          },
          chamber2: {
            titleEn: "Chamber 2: 1970 Election Mandate Code",
            titleBn: "চেম্বার ২: ১৯৭০ সালের নির্বাচন ম্যান্ডেট কোড",
            promptEn: "Out of the 169 National Assembly seats allocated to East Pakistan in the 1970 General Election, how many seats did the Awami League win in an overwhelming landslide? Enter numeric value.",
            promptBn: "১৯৭০ সালের সাধারণ নির্বাচনে পূর্ব পাকিস্তানের জন্য বরাদ্দকৃত ১৬৯টি জাতীয় পরিষদ আসনের মধ্যে আওয়ামী লীগ কতটি আসনে নিরঙ্কুশ বিজয় লাভ করেছিল? সংখ্যা লিখুন।",
            puzzleType: "numeric",
            correctAnswer: "167",
            hintEn: "The party won 160 direct constituency seats plus all 7 reserved women seats.",
            hintBn: "সরাসরি ১৬০টি আসন এবং ৭টি সংরক্ষিত নারী আসন সহ মোট আসন সংখ্যা।",
          },
          chamber3: {
            titleEn: "Chamber 3: Archive Restoration Crisis",
            titleBn: "চেম্বার ৩: গোপন আর্কাইভ উদ্ধার সংকট",
            scenarioEn: "Colonial secret police archives from 1954 are decrypting. You must verify which historical alliance formed the United Front (Jukta Front) that decisively dismantled the Muslim League ministry in East Bengal.",
            scenarioBn: "১৯৫৪ সালের ঐতিহাসিক রাজনৈতিক নথিপত্র নষ্ট হয়ে যাচ্ছে। পূর্ব বাংলায় মুসলিম লীগের আধিপত্য ধূলিসাৎ করে কোন কোন দলের সমন্বয়ে যুক্তফ্রন্ট গঠিত হয়েছিল তা নিশ্চিত করুন।",
            choices: [
              { id: "bgs3-opt1", textEn: "Awami Muslim League, Krishak Sramik Party, Nezam-e-Islam, and Ganatantri Dal", textBn: "আওয়ামী মুসলিম লীগ, কৃষক শ্রমিক পার্টি, নেজামে ইসলাম এবং গণতন্ত্রী দল", isCorrect: true, feedbackEn: "Historical record verified! United Front 21-point charter restored.", feedbackBn: "ঐতিহাসিক তথ্য যাচাইকৃত! ২১ দফা চার্টার সফলভাবে উদ্ধার।" },
              { id: "bgs3-opt2", textEn: "Congress Party and Muslim League Coalition", textBn: "কংগ্রেস ও মুসলিম লীগ জোট", isCorrect: false, feedbackEn: "Inaccurate historical coalition.", feedbackBn: "ঐতিহাসিকভাবে ভুল তথ্য।" },
            ],
          },
          chamber4: {
            titleEn: "Chamber 4: The Khata Proof Vault Lock",
            titleBn: "চেম্বার ৪: খাতা প্রুফ ভল্ট লক",
            problemEn: "Write a structured analytical summary on your paper notebook (khata) detailing the core points of the 1966 6-Point Movement (Federation, Currency, Taxation, Foreign Trade, Paramilitary militia). Conclude why it was the catalyst for the 1971 Liberation War. Snap photo and upload.",
            problemBn: "আপনার খাতায় ১৯৬৬ সালের ঐতিহাসিক ৬-দফা আন্দোলনের মূল প্রস্তাবনাগুলো (যুক্তরাষ্ট্রীয় শাসন, মুদ্রা ব্যবস্থা, কর আদায়ের ক্ষমতা, বৈদেশিক বাণিজ্য ও প্যারামিলিটারি মিলিশিয়া) সংক্ষেপে লিখুন এবং কেন এটি স্বাধীনতা যুদ্ধের ভিত্তি রচনা করেছিল তা বিশ্লেষণ করে ছবি তুলুন।",
            sampleSolutionEn: "1. Federal parliamentary system.\n2. Separate easily convertible currency or separate reserve banks.\n3. State governments retain taxing and revenue collection authority.\n4. Separate foreign exchange accounts.\n5. Authority to form indigenous paramilitary or militia force for regional defense.",
            sampleSolutionBn: "১. যুক্তরাষ্ট্রীয় শাসন ও সংসদীয় সরকার।\n২. দুই অঞ্চলের জন্য পৃথক ও সহজ বিনিময়যোগ্য মুদ্রা ব্যবস্থা।\n৩. কর ও শুল্ক ধার্য ও আদায়ের পূর্ণ ক্ষমতা আঞ্চলিক সরকারের।\n৪. বৈদেশিক মুদ্রা ও বাণিজ্যে পৃথক হিসাব।\n৫. আঞ্চলিক নিরাপত্তার জন্য আধা-সামরিক বাহিনী (প্যারা-মিলিটারি) গঠনের ক্ষমতা।",
            requiredKeywords: ["6-point", "currency", "taxation", "militia", "Bangabandhu"],
          },
        },
      },
    ],
  },
];

export const WEAK_SPOTS_TANVIR = [
  {
    subject: "Physics",
    subjectBn: "পদার্থবিজ্ঞান",
    chapter: "Work, Power & Energy (Ch 4)",
    chapterBn: "কাজ, ক্ষমতা ও শক্তি (৪র্থ অধ্যায়)",
    accuracy: 62,
    failureType: "Efficiency calculation and kinetic energy derivation under friction",
    suggestedAction: "Practice Khata Proof Lock on Hydro-Pump Efficiency",
    actionLink: "/app/escape/phy-c10-ch04",
  },
  {
    subject: "Chemistry",
    subjectBn: "রসায়ন",
    chapter: "Chemical Bonds (Ch 5)",
    chapterBn: "রাসায়নিক বন্ধন (৫ম অধ্যায়)",
    accuracy: 70,
    failureType: "Lone pair identification in polar covalent structures",
    suggestedAction: "Attempt Chamber 2 Lewis Structure Drills",
    actionLink: "/app/escape/chem-c10-ch05",
  },
];

export const LEADERBOARD_CLASS_10 = [
  { rank: 1, handle: "@farhan_ssc26", name: "Farhan Kabir", xp: 6240, streak: 28, tier: "Grandmaster", avatar: "", syllabusPct: 94 },
  { rank: 2, handle: "@sadia_coder", name: "Sadia Rahman", xp: 5890, streak: 21, tier: "Platinum Master", avatar: "", syllabusPct: 88 },
  { rank: 3, handle: "@tanvir_09", name: "Tanvir Ahmed (You)", xp: 4850, streak: 14, tier: "Gold Tactician", avatar: "", syllabusPct: 68 },
  { rank: 4, handle: "@nafis_physics", name: "Nafis Imtiaz", xp: 4420, streak: 11, tier: "Gold Tactician", avatar: "", syllabusPct: 64 },
  { rank: 5, handle: "@anika_chem", name: "Anika Tabassum", xp: 3950, streak: 8, tier: "Silver Scholar", avatar: "", syllabusPct: 56 },
];

export function getSubjectsForClass(classNumber: number): Subject[] {
  if (classNumber === 9 || classNumber === 10) {
    return SUBJECTS_CLASS_10.map((sub) => ({ ...sub, classNumber }));
  }
  // Honest empty state: no fake/cloned chapters for unloaded classes
  return [];
}
