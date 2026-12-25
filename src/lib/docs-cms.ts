import { QUESTION_BANK, TOPIC_GRAPH, getFullCurriculumIndex } from "@/lib/rag-pipeline";
import { NCTB_CLASSES, SUBJECTS_CLASS_10 } from "@/lib/curriculum-data";

export interface TeamMemberRecord {
  id: string;
  name: string;
  initials: string;
  role: string;
  track: string;
  location: string;
  email?: string;
  contribution: string;
}

export const NEXMENT_GLOBAL_TEAM: TeamMemberRecord[] = [
  {
    id: "sandipta",
    name: "Sandipta Karmakar",
    initials: "SK",
    role: "Team Leader & Product Architect",
    track: "Core Lead",
    location: "Bangladesh",
    email: "contactsandipta@gmail.com",
    contribution:
      "Product vision, AI Teacher pedagogy architecture, Class 1-12 curriculum structuring, and 180-second Congress pitch delivery.",
  },
  {
    id: "zawad",
    name: "Zawad Hossain",
    initials: "ZH",
    role: "Full-Stack Developer",
    track: "Engineering",
    location: "Bangladesh",
    contribution:
      "Full-stack web engineering, 3D escape arena integration, Cloudflare Edge Worker orchestration, and RAG workflow stability.",
  },
  {
    id: "nirob",
    name: "TH Nirob",
    initials: "TN",
    role: "NRB Collaborator & Technical Advisor",
    track: "NRB / Virtual",
    location: "Canada",
    contribution:
      "Cross-border system scalability review, international EdTech positioning, and cloud architecture verification.",
  },
  {
    id: "masuma",
    name: "Jannatul Fardaus Masuma",
    initials: "JM",
    role: "Curriculum & Learning Research",
    track: "Pedagogy & QA",
    location: "Bangladesh",
    contribution:
      "NCTB syllabus alignment, Bloom's Taxonomy rubric structuring, and bilingual question validation.",
  },
  {
    id: "shihab",
    name: "MD Mehedi Hasan Shihab",
    initials: "MS",
    role: "Product Testing & Student UX",
    track: "Quality & Field QA",
    location: "Bangladesh",
    contribution:
      "Student usability testing on mobile viewports, task flow verification, and leaderboard/multiplayer testing.",
  },
  {
    id: "tahir",
    name: "Tahir Islam",
    initials: "TI",
    role: "Localization & Operations Support",
    track: "Operations",
    location: "Bangladesh",
    contribution:
      "Bangla localization verification, stakeholder coordination, and competition deployment support.",
  },
];

export interface RevenueEngineRow {
  id: string;
  tier: string;
  segment: string;
  bdPrice: string;
  globalPrice: string;
  valueProp: string;
  statusNote: string;
}

export const UNICORN_BUSINESS_MODEL: {
  disclosure: string;
  engines: RevenueEngineRow[];
  cgrsScaleModel: {
    targetArrUsd: string;
    pillars: { pillar: string; targetAccounts: string; blendedArpu: string; modeledArr: string }[];
    unitEconomics: { metric: string; modeledValue: string; rationale: string }[];
  };
  competitors: {
    product: string;
    languageFocus: string;
    latencyAware: string;
    curriculumRag: string;
    worldExperience: string;
  }[];
} = {
  disclosure:
    "Pre-revenue architecture projection: all pricing tiers, unit economics, and USD 100M ARR scale numbers below are modeled planning assumptions for the FDE-G7 commercial viability scenario, clearly separated from measured codebase metrics.",
  engines: [
    {
      id: "b2c",
      tier: "B2C Freemium Student Membership",
      segment: "Class 1-12 Students & Exam Candidates",
      bdPrice: "Free tier + ~199 BDT / mo (~$1.75 USD)",
      globalPrice: "$6.99 / mo ($69 / yr)",
      valueProp:
        "Free diagnostic & flagship escape level; Pro unlocks unlimited custom PDF/photo-to-3D escape worlds, Khata photo grading, and unlimited Bangla/English Sathi voice tutoring.",
      statusNote: "Modeled B2C Pricing Assumption",
    },
    {
      id: "b2b",
      tier: "B2B Schools & Coaching Institutions",
      segment: "High Schools, Academies & Coaching Batches",
      bdPrice: "~60 BDT / student / mo (~$6.60 USD / yr)",
      globalPrice: "$12 - $18 / student / yr",
      valueProp:
        "Bulk seat provisioning, pre/post normalized gain cohorts, CSV assessment exports, and at-risk learner struggle triage analytics.",
      statusNote: "Modeled B2B Pricing Assumption",
    },
    {
      id: "sdk",
      tier: "B2B2C Exam Prep & Publisher MCP SDK Licensing",
      segment: "IELTS/SAT/Admission Prep & EdTech Publishers",
      bdPrice: "Custom Cohort / Exam Packs",
      globalPrice: "$12 - $19 / mo or API License",
      valueProp:
        "Turn licensed textbooks and test-prep PDFs into playable 3D escape modules and adaptive tutoring via Learnescape MCP servers (mcp/*).",
      statusNote: "Modeled Enterprise Expansion",
    },
  ],
  cgrsScaleModel: {
    targetArrUsd: "$100.1M Modeled Annual Revenue Capacity (Scenario)",
    pillars: [
      {
        pillar: "Global & Regional B2C Pro Learners",
        targetAccounts: "4.2M paying learners (Asia, MENA, ESL diaspora)",
        blendedArpu: "$15.00 / yr blended",
        modeledArr: "$63.0M",
      },
      {
        pillar: "Institutional School & Coaching Seats",
        targetAccounts: "3.8M licensed institutional seats",
        blendedArpu: "$6.60 / seat / yr",
        modeledArr: "$25.1M",
      },
      {
        pillar: "Publisher MCP SDK & Standardized Exam Packs",
        targetAccounts: "Test-prep cohorts + textbook publisher licenses",
        blendedArpu: "Enterprise SaaS + usage tiers",
        modeledArr: "$12.0M",
      },
    ],
    unitEconomics: [
      {
        metric: "Deterministic Routing Cost",
        modeledValue: "$0 / transition",
        rationale:
          "4-quadrant Bloom + response-latency policy and local TF-IDF/cosine RAG re-ranking run deterministically without LLM tokens.",
      },
      {
        metric: "Projected AI Inference COGS",
        modeledValue: "~8% to ~14% of B2C ARPU",
        rationale:
          "3-tier Gemini Flash-Lite/Flash fallback, 300s Cloudflare edge caching, and concise pre-chunked prompts keep token cost minimal.",
      },
      {
        metric: "Target Gross Margin at Scale",
        modeledValue: "> 80% modeled gross margin",
        rationale:
          "Static CDN frontend (Firebase Hosting) + scale-to-zero Cloudflare Workers minimize fixed server overhead.",
      },
    ],
  },
  competitors: [
    {
      product: "Learnescape (Ours)",
      languageFocus: "Bangla-first + English code-switching + human-native TTS",
      latencyAware: "Yes (4-quadrant 3.5s slip / 14s fluency rule)",
      curriculumRag: "Yes (NCTB + OpenStax + user PDF/photo OCR with 0.14 abstention)",
      worldExperience: "Full 3D Escape Rooms + Custom PDF-to-3D Game Builder",
    },
    {
      product: "Khanmigo",
      languageFocus: "English-first (limited Bengali pedagogy)",
      latencyAware: "No explicit slip-vs-gap latency split",
      curriculumRag: "Khan Academy content only",
      worldExperience: "Text chat interface only",
    },
    {
      product: "Duolingo",
      languageFocus: "Strong gamification, weak secondary STEM depth",
      latencyAware: "Streak & XP heuristics",
      curriculumRag: "Closed proprietary language tree",
      worldExperience: "2D streak & quiz path",
    },
    {
      product: "Century Tech",
      languageFocus: "UK/English schools focus",
      latencyAware: "Micro-nugget mastery paths",
      curriculumRag: "UK national curriculum only",
      worldExperience: "2D institutional dashboard",
    },
    {
      product: "Coursera Coach",
      languageFocus: "Higher-ed MOOC companion",
      latencyAware: "Session Q&A only",
      curriculumRag: "Video lecture transcripts",
      worldExperience: "Sidebar chat widget",
    },
  ],
};

export interface RubricAlignmentRow {
  code: string;
  pillar: string;
  requirement: string;
  implementation: string;
  verificationRoute: string;
}

export const AIBC_CHALLENGE_AND_FDE_ALIGNMENT: RubricAlignmentRow[] = [
  {
    code: "Challenge 3.1 - Impact",
    pillar: "Learning Gains & Inclusion",
    requirement: "Measurable baseline & Pre/Post score improvement across underserved K-12 learners.",
    implementation:
      "Separate Form A Pre-Test & Form B Post-Test computing normalized gain g = (post - pre)/(100 - pre), isolated from 30-learner simulated baseline.",
    verificationRoute: "/app/tutor -> Impact & Eval | /demo",
  },
  {
    code: "Challenge 3.1 - Creativity",
    pillar: "Adaptive Pedagogy & Multilingual Instruction",
    requirement: "Bloom's Taxonomy + latency-aware adaptivity + multilingual instruction + novel engagement.",
    implementation:
      "9 single-responsibility agents, 4-quadrant Bloom L1-L6 x response latency rule, Bangla/English code-switching, Sathi native Bangla voice, and PDF-to-3D escape game generation.",
    verificationRoute: "/architecture | /app/my-games | /app/escape/phy-c9-ch01",
  },
  {
    code: "Challenge 3.1 - Commercial",
    pillar: "Assessments, Learner Testing & Institutional Pricing",
    requirement: "Working assessments + clear institutional pricing and unit economics.",
    implementation:
      "MCQ, 4-part Creative Question (CQ), Khata handwritten vision + mathjs verification, B2C ~199 BDT / B2B ~60 BDT institution tiers, plus FDE-G7 USD 100M capacity model.",
    verificationRoute: "/docs#business-model | /presentation",
  },
  {
    code: "Challenge 3.1 - Tech & Safety",
    pillar: "Curriculum, Minors' Privacy & Accessibility",
    requirement: "Grounded curriculum citations, minors safety, WCAG/mobile responsiveness, bilingual parity.",
    implementation:
      "0.14 cosine abstention gate, @username-only public display (no stranger chat), PII redaction, prompt-injection blocklist, export/delete memory, 100% EN/BN parity check.",
    verificationRoute: "/security | /data | /audit",
  },
  {
    code: "Challenge 3.1 - Demo Flow",
    pillar: "Diagnosis -> Lesson -> Feedback -> Progress",
    requirement: "End-to-end live walkthrough completable inside 180 seconds.",
    implementation:
      "Zero-login /demo (90s guided loop) + /demo-user (one-click student workspace) proving diagnostic -> adaptive question -> cited explanation -> progress update.",
    verificationRoute: "/demo | /demo-user",
  },
  {
    code: "FDE-D (30 pts)",
    pillar: "Domain Value & Commercial Fit",
    requirement: "D1-D6: Beneficiary clarity, baseline gain, domain-fit workflow, data lineage, adoption route, sustainable pricing.",
    implementation:
      "Targets 37M+ Bangladesh Class 1-12 students + global ESL learners; Bijoy legacy PDF OCR recovery; NCTB + OpenStax + user uploads.",
    verificationRoute: "/docs#pitch-deck | /data",
  },
  {
    code: "FDE-A (35 pts)",
    pillar: "AI Engineering & Architecture",
    requirement: "A1-A7: Multi-agent orchestration, grounded RAG, deterministic evals, Edge API secret isolation, MCP interfaces.",
    implementation:
      "Cloudflare Worker Gemini proxy (per-IP rate limits, cached responses, secret key isolation) + 5 TypeScript @modelcontextprotocol/sdk servers (22 tools).",
    verificationRoute: "/architecture | /audit",
  },
  {
    code: "FDE-G (35 pts)",
    pillar: "Governance, Sovereignty & $100M Scale",
    requirement: "G1-G7: Minors privacy, bilingual fairness, explainability, human oversight, staged execution, USD 100M capacity readiness.",
    implementation:
      "Full explainability ('Why this question?' + agent trace), learner memory portability, explicit pre-revenue vs live telemetry boundaries, modeled $100M ARR path.",
    verificationRoute: "/docs#scalability | /security | /requirements",
  },
];

export interface DocsSectionEdit {
  title?: string;
  subtitle?: string;
  customNote?: string;
  status?: "published" | "draft";
}

export interface DocsRevisionEntry {
  version: number;
  timestampIso: string;
  summary: string;
}

export interface DocsCmsConfig {
  enabled: boolean;
  scheduleEnabled: boolean;
  schedulePreset: "congress_live" | "june_window" | "custom";
  scheduleStartIso: string;
  scheduleEndIso: string;
  adminBypassPreview: boolean;
  sectionOrder: string[];
  sectionEdits: Record<string, DocsSectionEdit>;
  versionHistory: DocsRevisionEntry[];
  updatedAtIso: string;
}

export const DOCS_DEFAULT_SECTION_ORDER: { id: string; group: "pitch" | "tech"; defaultTitle: string }[] = [
  { id: "pitch-deck", group: "pitch", defaultTitle: "A. YC-Style Pitch Deck & Problem/Solution" },
  { id: "business-model", group: "pitch", defaultTitle: "B. Unicorn Business Model & $100M ARR Capacity" },
  { id: "team-roster", group: "pitch", defaultTitle: "C. Team Nexment Global & Contributors" },
  { id: "product-overview", group: "tech", defaultTitle: "D. Product Overview & Feature Matrix" },
  { id: "architecture-diagrams", group: "tech", defaultTitle: "E. System Architecture & Data Flow Diagrams" },
  { id: "tech-stack-api", group: "tech", defaultTitle: "F. Tech Stack, Worker API & 5 MCP Servers" },
  { id: "data-layer", group: "tech", defaultTitle: "G. Curriculum Data Layer, RAG & Bijoy OCR" },
  { id: "ai-layer", group: "tech", defaultTitle: "H. 9-Agent AI Layer, Bloom Policy & PDF-to-3D" },
  { id: "rubric-traceability", group: "tech", defaultTitle: "I. AIBC Challenge 3.1 & FDE (30/35/35) Matrix" },
  { id: "security-rai", group: "tech", defaultTitle: "J. Security, Minors Safety & Responsible AI" },
  { id: "scalability-roadmap", group: "tech", defaultTitle: "K. Scalability, KPIs, Roadmap & Changelog" },
];

export const DEFAULT_DOCS_CMS_CONFIG: DocsCmsConfig = {
  enabled: true,
  scheduleEnabled: false,
  schedulePreset: "congress_live",
  scheduleStartIso: "2026-12-21T00:00",
  scheduleEndIso: "2026-12-31T23:59",
  adminBypassPreview: false,
  sectionOrder: DOCS_DEFAULT_SECTION_ORDER.map((s) => s.id),
  sectionEdits: {},
  versionHistory: [
    {
      version: 1,
      timestampIso: "2026-12-25T20:45:00Z",
      summary: "Congress Live baseline published (Public access ON)",
    },
  ],
  updatedAtIso: "2026-12-25T20:45:00Z",
};

const DOCS_CMS_STORAGE_KEY = "l2s_docs_cms_v1";

export function loadDocsCmsConfig(): DocsCmsConfig {
  if (typeof window === "undefined") return DEFAULT_DOCS_CMS_CONFIG;
  try {
    const raw = window.localStorage.getItem(DOCS_CMS_STORAGE_KEY);
    if (!raw) return DEFAULT_DOCS_CMS_CONFIG;
    const parsed = JSON.parse(raw) as Partial<DocsCmsConfig>;
    return {
      ...DEFAULT_DOCS_CMS_CONFIG,
      ...parsed,
      sectionOrder:
        Array.isArray(parsed.sectionOrder) && parsed.sectionOrder.length > 0
          ? parsed.sectionOrder
          : DEFAULT_DOCS_CMS_CONFIG.sectionOrder,
      sectionEdits: parsed.sectionEdits && typeof parsed.sectionEdits === "object" ? parsed.sectionEdits : {},
    };
  } catch {
    return DEFAULT_DOCS_CMS_CONFIG;
  }
}

export function saveDocsCmsConfig(cfg: DocsCmsConfig, note = "Updated /docs configuration"): DocsCmsConfig {
  const prevHistory = Array.isArray(cfg.versionHistory) ? cfg.versionHistory : DEFAULT_DOCS_CMS_CONFIG.versionHistory;
  const nextVer = (prevHistory[0]?.version ?? 0) + 1;
  const nowIso = new Date().toISOString();
  const next: DocsCmsConfig = {
    ...cfg,
    versionHistory: [{ version: nextVer, timestampIso: nowIso, summary: note }, ...prevHistory].slice(0, 15),
    updatedAtIso: nowIso,
  };
  if (typeof window !== "undefined") {
    try {
      window.localStorage.setItem(DOCS_CMS_STORAGE_KEY, JSON.stringify(next));
    } catch {
      // Ignore storage quota issues safely
    }
  }
  return next;
}

export function resetDocsCmsConfig(): DocsCmsConfig {
  if (typeof window !== "undefined") {
    try {
      window.localStorage.removeItem(DOCS_CMS_STORAGE_KEY);
    } catch {
      // Ignore safely
    }
  }
  return DEFAULT_DOCS_CMS_CONFIG;
}

export function evaluateDocsAccess(
  cfg: DocsCmsConfig,
  isAdminUser: boolean,
  nowMs: number = Date.now()
): { allowed: boolean; reason: "ok" | "disabled" | "before_window" | "after_window"; windowLabel: string } {
  const windowLabel = cfg.scheduleEnabled
    ? `${cfg.scheduleStartIso.replace("T", " ")} to ${cfg.scheduleEndIso.replace("T", " ")}`
    : "Always Public (Unscheduled)";

  if (isAdminUser && cfg.adminBypassPreview) {
    return { allowed: true, reason: "ok", windowLabel };
  }

  if (!cfg.enabled) {
    return { allowed: false, reason: "disabled", windowLabel };
  }

  if (cfg.scheduleEnabled) {
    const startMs = Date.parse(cfg.scheduleStartIso);
    const endMs = Date.parse(cfg.scheduleEndIso);
    if (!Number.isNaN(startMs) && nowMs < startMs) {
      return { allowed: false, reason: "before_window", windowLabel };
    }
    if (!Number.isNaN(endMs) && nowMs > endMs) {
      return { allowed: false, reason: "after_window", windowLabel };
    }
  }

  return { allowed: true, reason: "ok", windowLabel };
}

export function generateDocsMarkdownExport(params: {
  workerStatus: string;
  parityPct: number;
  simGainDelta: number;
  customEdits?: Record<string, DocsSectionEdit>;
}): string {
  const chunksCount = getFullCurriculumIndex().length;
  const totalChapters = SUBJECTS_CLASS_10.reduce((sum, s) => sum + s.chapters.length, 0);
  const lines: string[] = [
    "# Learnescape - Technical Documentation, YC Pitch Deck & Business Whitepaper",
    "",
    `- Live URL: https://learnescape.web.app`,
    `- Docs URL: https://learnescape.web.app/docs`,
    `- Repository: https://github.com/skbarno/learnescape`,
    `- Event: International AI Builders Congress 2026 (LearnSphere AI - Challenge 3.1: AI Teacher)`,
    `- Team: Nexment Global (Lead: Sandipta Karmakar, contactsandipta@gmail.com)`,
    "",
    "## Live Verified System Telemetry",
    `- Indexed RAG Passages: ${chunksCount}`,
    `- Curriculum Question Bank: ${QUESTION_BANK.length} bilingual EN/BN items`,
    `- Concept Prerequisite Nodes: ${TOPIC_GRAPH.length}`,
    `- Registered Flagship Subjects: ${SUBJECTS_CLASS_10.length} (${totalChapters} escape chapters across ${NCTB_CLASSES.length} class/track slots)`,
    `- Bilingual EN/BN Parity Coverage: ${params.parityPct}%`,
    `- Simulated 30-Learner Baseline Gain Delta (Isolated): +${params.simGainDelta.toFixed(3)}`,
    `- Cloudflare Gemini Proxy Health: ${params.workerStatus}`,
    "",
    "## Part I: YC-Style Pitch Deck",
    "1. **Problem:** Classrooms of 50:1 lack individualized attention; generic LLM wrappers hallucinate ungrounded answers and treat 2-second impulsive slips identically to 25-second conceptual struggles; Bangladesh students need native Bangla curriculum support.",
    "2. **Solution:** Turn any Class 1-12 textbook chapter or uploaded PDF/photo into a playable 3D Escape Game powered by a 9-agent adaptive AI teacher, 4-quadrant Bloom+latency difficulty engine, grounded RAG (0.14 abstention gate), Khata handwritten grading, and Sathi human-native Bangla voice guide.",
    "3. **Why Now:** Edge serverless inference (Cloudflare Workers + Gemini Flash-Lite/Flash) enables low-latency bilingual tutoring and procedural 3D level blueprints at near-zero fixed hosting cost on mobile browsers.",
    "4. **Unicorn Business Model & $100M ARR Scenario (Modeled Pre-Revenue Assumptions):**",
  ];

  for (const eng of UNICORN_BUSINESS_MODEL.engines) {
    lines.push(`   - **${eng.tier}** (${eng.segment}): BD ${eng.bdPrice} | Global ${eng.globalPrice} - ${eng.valueProp}`);
  }
  lines.push(`   - **Scale Capacity Scenario:** ${UNICORN_BUSINESS_MODEL.cgrsScaleModel.targetArrUsd}`);
  for (const p of UNICORN_BUSINESS_MODEL.cgrsScaleModel.pillars) {
    lines.push(`     - ${p.pillar}: ${p.targetAccounts} @ ${p.blendedArpu} = ${p.modeledArr}`);
  }

  lines.push("", "## Team Nexment Global");
  for (const m of NEXMENT_GLOBAL_TEAM) {
    lines.push(`- **${m.name}** (${m.role}, ${m.track}${m.email ? `, ${m.email}` : ""}) - ${m.contribution}`);
  }

  lines.push("", "## Part II: Architecture, Data & Responsible AI");
  lines.push("- **9 Single-Responsibility Agents:** GuardrailAgent, ProfilerAgent, RetrieverAgent, DifficultyControllerAgent, QuestionGeneratorAgent, SocraticTutorAgent, HandwritingReviewerAgent, LanguageCoachAgent, ProgressAnalystAgent.");
  lines.push("- **4-Quadrant Policy:** fast_correct (<=14s) -> Bloom +1; slow_correct (>14s) -> hold Bloom; fast_wrong (<=3.5s) -> rapid_guess_slip hold + hint; slow_wrong (>3.5s) -> Bloom -1 + re-teach grounded passage.");
  lines.push("- **5 Custom MCP Servers (22 Tools):** vision-evaluator, nctb-curriculum, chamber-engine, scholar-telemetry, classroom-sync.");
  lines.push("- **Data Lineage:** NCTB Secondary Physics 2026 (with Bijoy legacy PDF garbage detector + vision OCR), OpenStax Physics/Chemistry CC BY 4.0, Private Student PDF/Photo uploads.");
  lines.push("- **Curriculum Subjects (Secondary Flagship + Dynamic Uploads):** " + SUBJECTS_CLASS_10.map((b) => `${b.nameEn} (${b.chapters.length} chapters)`).join("; "));

  if (params.customEdits && Object.keys(params.customEdits).length > 0) {
    lines.push("", "## Admin Custom Notes");
    for (const [secId, edit] of Object.entries(params.customEdits)) {
      if (edit.customNote) {
        lines.push(`- [${secId}]: ${edit.customNote}`);
      }
    }
  }

  return lines.join("\n");
}
