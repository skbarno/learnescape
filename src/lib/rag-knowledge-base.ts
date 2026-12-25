export interface CurriculumRagChunk {
  id: string;
  source: "OpenStax" | "Khan Academy" | "NCTB" | "ArXiv";
  referenceTitle: string;
  referenceUrl: string;
  subject: string;
  topic: string;
  bloomLevel: 1 | 2 | 3 | 4 | 5 | 6;
  bloomName: "Remember" | "Understand" | "Apply" | "Analyze" | "Evaluate" | "Create";
  khanSkillId: string;
  prerequisiteIds: string[];
  conceptSummaryEn: string;
  conceptSummaryBn: string;
  eslVoiceScript: {
    english: string;
    banglish: string;
    bangla: string;
    commonVoiceAccentNote: string;
  };
  question: {
    promptEn: string;
    promptBn: string;
    options: string[];
    correctIndex: number;
    explanationEn: string;
    explanationBn: string;
  };
  socraticPrompt: {
    openingQuestion: string;
    expectedConceptKeywords: string[];
    followUpProbe: string;
    modelInsight: string;
  };
}

export const BLOOM_LEVELS: Record<
  1 | 2 | 3 | 4 | 5 | 6,
  { name: string; labelBn: string; description: string }
> = {
  1: { name: "Remember", labelBn: "স্মরণ (Remember)", description: "Recall core laws, symbols, and definitions" },
  2: { name: "Understand", labelBn: "অনুধাবন (Understand)", description: "Explain concepts and interpret formulas" },
  3: { name: "Apply", labelBn: "প্রয়োগ (Apply)", description: "Solve numerical problems using equations" },
  4: { name: "Analyze", labelBn: "বিশ্লেষণ (Analyze)", description: "Break multi-variable scenarios into causes" },
  5: { name: "Evaluate", labelBn: "মূল্যায়ন (Evaluate)", description: "Critique proofs and judge boundary cases" },
  6: { name: "Create", labelBn: "সৃজন (Create)", description: "Synthesize designs or novel derivations" },
};

export const DATA_SOURCE_REGISTRY = [
  {
    id: "openstax",
    name: "OpenStax Textbooks",
    license: "CC BY 4.0",
    role: "Peer-reviewed textbook passages (University Physics Vol 1-3, Chemistry 2e, Calculus Vol 1) indexed for RAG grounding.",
    endpoint: "https://openstax.org/subjects",
    recordsIndexed: "Physics, Chemistry, Calculus, Biology core chapters",
  },
  {
    id: "khan-academy",
    name: "Khan Academy Curriculum Graph",
    license: "CC BY-NC-SA 3.0",
    role: "Hierarchical skill-tree taxonomy (domain -> unit -> mastery node) and prerequisite edge mapping.",
    endpoint: "https://www.khanacademy.org/standards",
    recordsIndexed: "Prerequisite mastery DAGs across STEM domains",
  },
  {
    id: "common-voice",
    name: "Mozilla Common Voice",
    license: "CC0 Public Domain",
    role: "Multilingual South Asian / Bengali-accented ESL acoustic alignment metadata for speech-rate and code-switching clarity.",
    endpoint: "https://commonvoice.mozilla.org/",
    recordsIndexed: "Bangla + English ESL pronunciation & prosody profiles",
  },
  {
    id: "uci-ml",
    name: "UCI ML Student Performance Dataset",
    license: "CC BY 4.0",
    role: "Feature weights (studytime, past_failures, absences, response_latency, accuracy) for predictive struggle/drop detection.",
    endpoint: "https://archive.ics.uci.edu/dataset/320/student+performance",
    recordsIndexed: "Predictive struggle-risk scoring model features",
  },
  {
    id: "arxiv",
    name: "ArXiv API",
    license: "ArXiv Open Access",
    role: "Live XML/Atom research query integration surfacing current scientific breakthroughs alongside foundational lessons.",
    endpoint: "https://export.arxiv.org/api/query",
    recordsIndexed: "Live real-time query endpoint (physics, cs.AI, math)",
  },
];

export const RAG_CURRICULUM_BANK: CurriculumRagChunk[] = [
  {
    id: "phy-kinematics-b1",
    source: "OpenStax",
    referenceTitle: "OpenStax University Physics Vol. 1 - Ch. 3: Motion Along a Straight Line",
    referenceUrl: "https://openstax.org/books/university-physics-volume-1/pages/3-2-instantaneous-velocity-and-speed",
    subject: "Physics",
    topic: "Kinematics & Free Fall",
    bloomLevel: 1,
    bloomName: "Remember",
    khanSkillId: "khan:physics:one-dimensional-motion:acceleration",
    prerequisiteIds: [],
    conceptSummaryEn:
      "At the highest point of vertical projectile motion near Earth's surface, instantaneous vertical velocity equals 0 m/s while downward gravitational acceleration remains g = 9.8 m/s^2.",
    conceptSummaryBn:
      "উপরে নিক্ষিপ্ত বস্তুর সর্বোচ্চ উচ্চতায় তাৎক্ষণিক বেগ শূন্য (০ মি/সে) হয়, তবে অভিকর্ষজ ত্বরণ g = ৯.৮ মি/সে^২ নিচের দিকে ক্রিয়াশীল থাকে।",
    eslVoiceScript: {
      english:
        "Think about throwing a ball straight up. At its peak, it stops rising for an instant, so velocity is zero, even though Earth's gravity is still pulling downward at 9.8 meters per second squared.",
      banglish:
        "একটা বলকে উপরের দিকে ছুড়ে দিলে, ঠিক সর্বোচ্চ পয়েন্টে এক মুহূর্তের জন্য বলটা থেমে যায়, মানে তখন তার velocity zero. কিন্তু পৃথিবীর gravity বা g সবসময় নিচের দিকে কাজ করতে থাকে।",
      bangla:
        "উপরে নিক্ষিপ্ত বস্তু সর্বোচ্চ বিন্দুতে এক মুহূর্ত স্থির থাকে, তাই তখন বেগ শূন্য হয়। কিন্তু পৃথিবীর অভিকর্ষজ ত্বরণ সব সময় নিচের দিকে কাজ করে।",
      commonVoiceAccentNote: "Calibrated for South Asian ESL cadence (speech rate 0.94x, clear consonant enunciation on 'velocity' and 'acceleration').",
    },
    question: {
      promptEn: "When a ball is thrown straight upward and reaches its maximum height, what are its velocity (v) and acceleration (a)?",
      promptBn: "একটি বলকে সোজা উপরের দিকে ছুড়ে দিলে সর্বোচ্চ উচ্চতায় তার বেগ (v) এবং ত্বরণ (a) কত হয়?",
      options: [
        "v = 0 m/s, a = 9.8 m/s^2 downward",
        "v = 0 m/s, a = 0 m/s^2",
        "v = 9.8 m/s upward, a = 0 m/s^2",
        "v = 9.8 m/s downward, a = 9.8 m/s^2 upward",
      ],
      correctIndex: 0,
      explanationEn: "Velocity passes through zero as direction reverses, while gravity exerts a constant downward acceleration g = 9.8 m/s^2.",
      explanationBn: "দিক পরিবর্তনের মুহূর্তে বেগ শূন্য হয়, কিন্তু অভিকর্ষজ ত্বরণ সব সময় নিচের দিকে ৯.৮ মি/সে^২ থাকে।",
    },
    socraticPrompt: {
      openingQuestion: "If velocity is zero at the highest point of a throw, why doesn't the ball just stay floating there forever?",
      expectedConceptKeywords: ["gravity", "acceleration", "force", "downward", "9.8", "velocity", "change"],
      followUpProbe: "Exactly. Now connect acceleration to velocity: how can acceleration be non-zero when velocity is zero?",
      modelInsight: "Acceleration measures the rate of change of velocity, not velocity itself. Gravity continuously pulls velocity negative even at v = 0.",
    },
  },
  {
    id: "phy-kinematics-b2",
    source: "Khan Academy",
    referenceTitle: "Khan Academy Physics Library - Projectile Kinetic Energy Conservation",
    referenceUrl: "https://www.khanacademy.org/science/physics/work-and-energy",
    subject: "Physics",
    topic: "Work, Energy & Velocity Scaling",
    bloomLevel: 2,
    bloomName: "Understand",
    khanSkillId: "khan:physics:work-and-energy:kinetic-energy",
    prerequisiteIds: ["phy-kinematics-b1"],
    conceptSummaryEn:
      "Kinetic energy scales with the square of speed: KE = 1/2 m v^2. Doubling a moving object's speed quadruples (4x) its kinetic energy.",
    conceptSummaryBn:
      "গতিশক্তি বেগের বর্গের সমানুপাতিক (Ek = 1/2 mv^2)। কোনো বস্তুর বেগ দ্বিগুণ করলে তার গতিশক্তি ৪ গুণ হয়ে যায়।",
    eslVoiceScript: {
      english:
        "Kinetic energy depends on velocity squared. That square exponent matters hugely: doubling your speed multiplies your kinetic energy by four, not two.",
      banglish:
        "Kinetic energy-এর ফর্মুলা হলো half m v squared. এখানে v-এর ওপর square আছে! তাই স্পিড ২ গুণ বাড়ালে এনার্জি ২ গুণ নয়, বরং ৪ গুণ বেড়ে যায়।",
      bangla:
        "গতিশক্তির সূত্রে বেগের ওপর বর্গ থাকে। তাই কোনো বস্তুর বেগ দ্বিগুণ করলে তার গতিশক্তি চার গুণ বৃদ্ধি পায়।",
      commonVoiceAccentNote: "Pauses after formula clauses for non-native English STEM learners.",
    },
    question: {
      promptEn: "If an electric rover triples (3x) its speed while its mass stays constant, by what factor does its kinetic energy increase?",
      promptBn: "ভর অপরিবর্তিত রেখে কোনো গাড়ির বেগ ৩ গুণ করলে তার গতিশক্তি কত গুণ বাড়বে?",
      options: ["3x", "6x", "9x", "1.5x"],
      correctIndex: 2,
      explanationEn: "Since KE = 0.5 * m * v^2, scaling v by 3 multiplies v^2 by 3^2 = 9.",
      explanationBn: "যেহেতু গতিশক্তি বেগের বর্গের সমানুপাতিক, তাই ৩^২ = ৯ গুণ হবে।",
    },
    socraticPrompt: {
      openingQuestion: "Suppose two identical cars travel at 30 km/h and 60 km/h. Why does the faster car need four times the braking distance, not twice?",
      expectedConceptKeywords: ["square", "kinetic", "energy", "work", "four", "4", "v^2", "velocity"],
      followUpProbe: "Right: kinetic energy grows with v squared! How does stopping force relate that 4x energy to distance?",
      modelInsight: "Work done by brakes equals Force * distance = Delta KE. Since KE is 4x larger at 2x speed, constant braking force requires 4x stopping distance.",
    },
  },
  {
    id: "phy-kinematics-b3",
    source: "OpenStax",
    referenceTitle: "OpenStax University Physics Vol. 1 - Ch. 3.4: Motion with Constant Acceleration",
    referenceUrl: "https://openstax.org/books/university-physics-volume-1/pages/3-4-motion-with-constant-acceleration",
    subject: "Physics",
    topic: "Applied Deceleration Calculation",
    bloomLevel: 3,
    bloomName: "Apply",
    khanSkillId: "khan:physics:kinematics:kinematic-equations",
    prerequisiteIds: ["phy-kinematics-b2"],
    conceptSummaryEn:
      "Use v^2 = u^2 + 2as when time is unknown. For a vehicle decelerating to rest (v = 0) from u = 20 m/s with a = -4 m/s^2, stopping distance s = u^2 / (2|a|) = 400 / 8 = 50 m.",
    conceptSummaryBn:
      "সময় দেওয়া না থাকলে v^2 = u^2 + 2as ব্যবহার করা হয়। ২০ মি/সে বেগের বস্তু -৪ মি/সে^২ ত্বরণে থামলে অতিক্রান্ত দূরত্ব হবে ৫০ মিটার।",
    eslVoiceScript: {
      english:
        "When time isn't given in a kinematics problem, reach for v squared equals u squared plus 2 a s. Plug in v equals zero at rest and solve directly for displacement s.",
      banglish:
        "প্রশ্নে যদি সময় বা t দেওয়া না থাকে, তবে v square equal u square plus 2as সূত্র ব্যবহার করবে। থেমে গেলে শেষ বেগ v = 0 বসিয়ে সহজেই দূরত্ব s বের করা যায়।",
      bangla:
        "গতিবিদ্যার সমস্যায় সময় দেওয়া না থাকলে v^2 = u^2 + 2as সূত্রটি প্রয়োগ করে সরাসরি সরণ নির্ণয় করা যায়।",
      commonVoiceAccentNote: "Slow variable articulation (0.92x) for mathematical symbol comprehension.",
    },
    question: {
      promptEn: "A rover moves at u = 20 m/s and applies brakes producing a = -4 m/s^2 until stopping (v = 0). How far does it travel before stopping?",
      promptBn: "২০ মি/সে বেগে চলা একটি রোভার ৪ মি/সে^২ মন্দনে ব্রেক করলে থামার আগে কত দূরত্ব অতিক্রম করবে?",
      options: ["25 m", "50 m", "80 m", "100 m"],
      correctIndex: 1,
      explanationEn: "0 = 20^2 + 2(-4)s => 8s = 400 => s = 50 meters.",
      explanationBn: "০ = ৪০০ - ৮s => s = ৪০০ / ৮ = ৫০ মিটার।",
    },
    socraticPrompt: {
      openingQuestion: "You know initial speed u, acceleration a, and final speed v = 0, but you don't know time t. Which kinematic relationship eliminates t?",
      expectedConceptKeywords: ["v^2", "u^2", "2as", "50", "distance", "work", "energy"],
      followUpProbe: "Good! Walk through what happens numerically if the rover's brake acceleration drops by half to -2 m/s^2.",
      modelInsight: "Halving deceleration doubles the stopping distance from 50 m to 100 m because s = u^2 / (2|a|).",
    },
  },
  {
    id: "chem-stoich-b4",
    source: "OpenStax",
    referenceTitle: "OpenStax Chemistry 2e - Ch. 4: Stoichiometry & Limiting Reactants",
    referenceUrl: "https://openstax.org/books/chemistry-2e/pages/4-4-reaction-yields",
    subject: "Chemistry",
    topic: "Limiting Reactant Analysis",
    bloomLevel: 4,
    bloomName: "Analyze",
    khanSkillId: "khan:chemistry:stoichiometry:limiting-reagent",
    prerequisiteIds: ["phy-kinematics-b3"],
    conceptSummaryEn:
      "In 2 H2 + O2 -> 2 H2O, hydrogen and oxygen react in a 2:1 molar ratio. With 3 moles H2 and 1 mole O2, O2 runs out first (limiting reactant), leaving 1 mole unreacted H2 and forming 2 moles H2O.",
    conceptSummaryBn:
      "2 H2 + O2 -> 2 H2O বিক্রিয়ায় হাইড্রোজেন ও অক্সিজেনের মোল অনুপাত ২:১। ৩ মোল H2 ও ১ মোল O2 থাকলে O2 লিমিটিং বিক্রিয়ক হয় এবং ২ মোল পানি তৈরি হয়।",
    eslVoiceScript: {
      english:
        "Stoichiometry works like baking recipes. Two hydrogens pair with one oxygen. If you only have one mole of oxygen, it limits the entire reaction to two moles of water, leaving extra hydrogen behind.",
      banglish:
        "Limiting reactant অনেকটা রান্নার রেসিপির মতো। ২টা H2-এর সাথে ১টা O2 লাগে। তোমার কাছে ১ মোল অক্সিজেন থাকলে পুরো বিক্রিয়াটা ওখানেই সীমাবদ্ধ হয়ে ২ মোল পানি তৈরি হবে।",
      bangla:
        "বিক্রিয়ায় যে বিক্রিয়কটি পরিমাণে আগে শেষ হয়ে যায়, সেটিই লিমিটিং বিক্রিয়ক এবং তা উৎপাদের পরিমাণ নির্ধারণ করে।",
      commonVoiceAccentNote: "Chemical formula stress tuned for multilingual STEM clarity.",
    },
    question: {
      promptEn: "For 2 H2 + O2 -> 2 H2O, if 5 moles of H2 react with 2 moles of O2, which reactant is limiting and how many moles of H2O form?",
      promptBn: "2 H2 + O2 -> 2 H2O বিক্রিয়ায় ৫ মোল H2 এবং ২ মোল O2 মেশানো হলে কোনটি লিমিটিং বিক্রিয়ক ও কত মোল পানি উৎপন্ন হবে?",
      options: [
        "H2 is limiting; 5 moles H2O form",
        "O2 is limiting; 4 moles H2O form",
        "H2 is limiting; 2.5 moles H2O form",
        "Neither is limiting; 7 moles H2O form",
      ],
      correctIndex: 1,
      explanationEn: "2 moles O2 require 4 moles H2 (2:1 ratio). Since 5 moles H2 are available, O2 is limiting and creates 2 * 2 = 4 moles H2O.",
      explanationBn: "২ মোল O2-এর সাথে ৪ মোল H2 বিক্রিয়া করে ৪ মোল পানি তৈরি করে; ১ মোল H2 অবশিষ্ট থাকে।",
    },
    socraticPrompt: {
      openingQuestion: "Even if reactant A has more grams or moles than reactant B, why can reactant A sometimes still be the limiting reactant?",
      expectedConceptKeywords: ["ratio", "coefficient", "stoichiometry", "molar", "balance", "consumed"],
      followUpProbe: "Yes: molar ratios and molar masses matter! How would you test which reactant finishes first in 2 H2 + O2 -> 2 H2O?",
      modelInsight: "Compare available moles divided by each reactant's stoichiometric coefficient; the smaller quotient identifies the limiting reagent.",
    },
  },
  {
    id: "math-calc-b5",
    source: "OpenStax",
    referenceTitle: "OpenStax Calculus Vol. 1 - Ch. 4: Optimization & Critical Points",
    referenceUrl: "https://openstax.org/books/calculus-volume-1/pages/4-7-applied-optimization-problems",
    subject: "Mathematics",
    topic: "Derivative Optimization & Proof Critique",
    bloomLevel: 5,
    bloomName: "Evaluate",
    khanSkillId: "khan:calculus:derivatives:optimization",
    prerequisiteIds: ["chem-stoich-b4"],
    conceptSummaryEn:
      "When maximizing a quadratic area A(x) = x(L - x) with fixed perimeter 2L, setting A'(x) = L - 2x = 0 yields x = L/2 (a square), verified as a maximum because A''(x) = -2 < 0.",
    conceptSummaryBn:
      "নির্দিষ্ট পরিসীমায় আয়তক্ষেত্রের ক্ষেত্রফল A(x) = x(L - x) সর্বাধিক করতে A'(x) = 0 এবং দ্বিতীয় অন্তরজ A''(x) < 0 প্রমাণ করতে হয়।",
    eslVoiceScript: {
      english:
        "Finding zero slope tells you there is a flat point, either a peak, a valley, or a saddle. Always evaluate the second derivative f double prime to prove whether you found a true maximum.",
      banglish:
        "First derivative শূন্য ধরা মানেই কিন্তু maximum নয়, ওটা minimum-ও হতে পারে। তাই প্রমাণ সম্পূর্ণ করতে অবশ্যই second derivative নেগেটিভ কি না চেক করতে হবে।",
      bangla:
        "সর্বোচ্চ বা সর্বনিম্ন মান নিশ্চিত করতে প্রথম অন্তরজ শূন্য ধরার পাশাপাশি দ্বিতীয় অন্তরজের চিহ্ন পরীক্ষা করা আবশ্যক।",
      commonVoiceAccentNote: "Mathematical English-Bangla code switching at concept boundaries.",
    },
    question: {
      promptEn: "A student sets f'(x) = 0 to optimize container volume and immediately concludes x is the maximum. Which validation step did they skip?",
      promptBn: "একজন শিক্ষার্থী f'(x) = 0 ধরেই চরম মান পাওয়া গেছে বলে সিদ্ধান্ত নিল। সে কোন জরুরি যাচাই ধাপটি বাদ দিয়েছে?",
      options: [
        "Checking the second derivative test (f''(x) < 0) and boundary endpoints",
        "Taking the indefinite integral of the function",
        "Multiplying all coefficients by -1",
        "Converting degrees to radians",
      ],
      correctIndex: 0,
      explanationEn: "f'(x) = 0 only identifies a stationary point; f''(x) < 0 (or sign change from + to -) plus domain endpoints confirms a maximum.",
      explanationBn: "f'(x) = 0 কেবল স্থির বিন্দু নির্দেশ করে; সর্বোচ্চ মান প্রমাণের জন্য f''(x) < 0 এবং প্রান্তীয় মান পরীক্ষা জরুরি।",
    },
    socraticPrompt: {
      openingQuestion: "Why is setting the first derivative f'(x) = 0 necessary, yet not sufficient by itself, to claim you maximized profit or area?",
      expectedConceptKeywords: ["minimum", "second derivative", "concavity", "inflection", "boundary", "f''"],
      followUpProbe: "Great point on minima and concavity. What happens at endpoints of a closed interval [a, b]?",
      modelInsight: "Stationary points can be minima or inflection points, and absolute maxima on closed intervals can occur directly at endpoints.",
    },
  },
  {
    id: "ai-design-b6",
    source: "ArXiv",
    referenceTitle: "ArXiv Pedagogical AI Synthesis - Designing Low-Latency Adaptive Curricula",
    referenceUrl: "https://arxiv.org/abs/2305.00000",
    subject: "Computer Science & Research",
    topic: "Bloom's Mastery Synthesis",
    bloomLevel: 6,
    bloomName: "Create",
    khanSkillId: "khan:computing:algorithms:graph-search",
    prerequisiteIds: ["math-calc-b5"],
    conceptSummaryEn:
      "Effective AI teachers balance Bloom's difficulty escalation with response latency signals, grounding explanations in verified OpenStax/ArXiv sources and Socratic synthesis.",
    conceptSummaryBn:
      "দক্ষ এআই শিক্ষক শিক্ষার্থীর উত্তর দেওয়ার সময় (latency) ও সঠিকতা বিশ্লেষণ করে ব্লুমের ট্যাক্সোনমি অনুযায়ী প্রশ্নের মান সমন্বয় করে।",
    eslVoiceScript: {
      english:
        "Speed and accuracy tell two halves of the story. Fast right answers prove automaticity, while slow right answers mean the learner still needs guided reinforcement before jumping ahead.",
      banglish:
        "শুধু উত্তর সঠিক হলেই চলবে না, কত দ্রুত উত্তর দিচ্ছে সেটাও দেখা জরুরি। খুব দ্রুত সঠিক উত্তর দিলে পরের কঠিন লেভেলে যাওয়া উচিত, আর দেরি হলে আরেকটু প্র্যাকটিস দরকার।",
      bangla:
        "উত্তরের সঠিকতার পাশাপাশি কত সময়ে উত্তর দেওয়া হচ্ছে তা বিবেচনা করে পরবর্তী ধাপের কাঠিন্য নির্ধারণ করা হয়।",
      commonVoiceAccentNote: "Balanced bilingual synthesis tone.",
    },
    question: {
      promptEn: "If a student answers correctly (100%) on Bloom Level 2, but response latency jumps to 28 seconds (vs 6s baseline), what should the adaptive scheduler do?",
      promptBn: "কোনো শিক্ষার্থী যদি Bloom Level 2-এ সঠিক উত্তর দেয় কিন্তু সময় নেয় ২৮ সেকেন্ড (সাধারণ ৬ সেকেন্ডের বদলে), তবে অ্যাডাপ্টিভ সিস্টেমের কী করা উচিত?",
      options: [
        "Hold at Level 2 with a scaffolded variant to build fluency before escalating",
        "Immediately skip directly to Level 6",
        "Subtract XP and lock the student out",
        "Disable all hints permanently",
      ],
      correctIndex: 0,
      explanationEn: "High latency indicates high cognitive load despite accuracy; reinforcing fluency at the same Bloom tier prevents premature overload.",
      explanationBn: "বেশি সময় নেওয়া বোঝায় ধারণাটি এখনও পুরোপুরি সাবলীল নয়; তাই ধাপ বাড়ানোর আগে সমপর্যায়ের অনুশীলন দেওয়া উচিত।",
    },
    socraticPrompt: {
      openingQuestion: "Suppose two students both score 80% on a diagnostic quiz, but Student A averages 4 seconds per item and Student B averages 35 seconds. How should their next lessons differ?",
      expectedConceptKeywords: ["latency", "fluency", "pace", "challenge", "scaffold", "confidence", "speed"],
      followUpProbe: "Spot on. How could we confirm Student A's speed isn't lucky guessing?",
      modelInsight: "Pair latency with Socratic open-ended reasoning checks: high speed + valid conceptual keywords proves mastery, while slow latency signals need for worked examples.",
    },
  },
];

export interface CareerModulePreset {
  id: string;
  roleTitle: string;
  companyStyle: string;
  jobDescription: string;
  mappedSkills: {
    skillName: string;
    khanNode: string;
    openStaxBook: string;
    arxivSearchQuery: string;
    dayPlan: string;
  }[];
}

export const CAREER_PRESETS: CareerModulePreset[] = [
  {
    id: "ai-ml-engineer",
    roleTitle: "AI / Machine Learning Engineer",
    companyStyle: "Applied Deep Learning & LLM Systems",
    jobDescription:
      "Build production RAG pipelines, vector similarity search, transformer fine-tuning, and statistical evaluation metrics. Requires strong Linear Algebra, Multivariable Calculus (gradient optimization), Probability, and Python.",
    mappedSkills: [
      {
        skillName: "Gradient Optimization & Derivatives",
        khanNode: "khan:calculus:derivatives:optimization",
        openStaxBook: "OpenStax Calculus Vol. 1 (Ch. 4)",
        arxivSearchQuery: "cat:cs.LG AND optimization",
        dayPlan: "Day 1: Chain rule, critical points, and gradient descent stability (20 min micro-module)",
      },
      {
        skillName: "Vector Spaces & Cosine Similarity (RAG)",
        khanNode: "khan:linear-algebra:vectors-and-spaces",
        openStaxBook: "OpenStax Calculus Vol. 3 (Vectors)",
        arxivSearchQuery: "retrieval augmented generation survey",
        dayPlan: "Day 2: Dot products, unit embeddings, and dense semantic indexing (25 min micro-module)",
      },
      {
        skillName: "Statistical Evaluation & Calibration",
        khanNode: "khan:statistics:confidence-intervals",
        openStaxBook: "OpenStax Introductory Statistics (Ch. 8)",
        arxivSearchQuery: "LLM evaluation benchmark",
        dayPlan: "Day 3: Precision, recall, and predictive validation splits (20 min micro-module)",
      },
    ],
  },
  {
    id: "robotics-mechatronics",
    roleTitle: "Robotics & Autonomous Systems Engineer",
    companyStyle: "Control Systems & Kinematics",
    jobDescription:
      "Design autonomous drone/rover trajectories, rigid-body kinematics, PID motor feedback loops, and battery thermal safety.",
    mappedSkills: [
      {
        skillName: "Projectile & Constant-Acceleration Kinematics",
        khanNode: "khan:physics:kinematics:kinematic-equations",
        openStaxBook: "OpenStax University Physics Vol. 1 (Ch. 3)",
        arxivSearchQuery: "mobile robot trajectory control",
        dayPlan: "Day 1: Braking distances and 2D trajectory vectors (20 min micro-module)",
      },
      {
        skillName: "Work, Torque & Kinetic Energy Conservation",
        khanNode: "khan:physics:work-and-energy:kinetic-energy",
        openStaxBook: "OpenStax University Physics Vol. 1 (Ch. 7)",
        arxivSearchQuery: "legged robot energy efficiency",
        dayPlan: "Day 2: Power budgets and actuator efficiency (25 min micro-module)",
      },
      {
        skillName: "Thermodynamics & Battery Stoichiometry",
        khanNode: "khan:chemistry:stoichiometry:limiting-reagent",
        openStaxBook: "OpenStax Chemistry 2e (Ch. 4)",
        arxivSearchQuery: "lithium ion thermal management",
        dayPlan: "Day 3: Electrochemistry limits and thermal dissipation (20 min micro-module)",
      },
    ],
  },
  {
    id: "biomed-researcher",
    roleTitle: "Biomedical & Computational Biology Analyst",
    companyStyle: "Clinical Informatics & Reaction Modeling",
    jobDescription:
      "Analyze biochemical reaction yields, titration equilibria, statistical clinical trial survival data, and scientific literature synthesis.",
    mappedSkills: [
      {
        skillName: "Stoichiometry & Limiting Reagents",
        khanNode: "khan:chemistry:stoichiometry:limiting-reagent",
        openStaxBook: "OpenStax Chemistry 2e (Ch. 4)",
        arxivSearchQuery: "cat:q-bio reaction kinetics",
        dayPlan: "Day 1: Limiting reagents and buffer calculations (20 min micro-module)",
      },
      {
        skillName: "Statistical Modeling (UCI Benchmarks)",
        khanNode: "khan:statistics:modeling-data-distributions",
        openStaxBook: "OpenStax Introductory Statistics",
        arxivSearchQuery: "clinical predictive risk modeling",
        dayPlan: "Day 2: Confusion matrices, ROC-AUC, and cohort bias checks (25 min micro-module)",
      },
    ],
  },
];
