"use client";

import React from "react";
import Link from "next/link";
import { PublicLayout } from "@/components/layout/PublicLayout";
import { PageHeader } from "@/components/shared/PageHeader";
import { NEXMENT_GLOBAL_TEAM, UNICORN_BUSINESS_MODEL } from "@/lib/docs-cms";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import {
  Briefcase,
  Globe2,
  TrendingUp,
  Layers,
  ArrowRight,
  CheckCircle2,
  ClipboardCheck,
  AlertTriangle,
} from "lucide-react";
import { REPORTED_USER_COHORT } from "@/lib/pilot-evidence";

const COMPETITOR_ROWS = [
  {
    platform: "Khanmigo",
    curriculumRag: "US Common Core / Khan",
    latencySlip: "No explicit slip vs gap cutoff",
    banglaSupport: "Limited translation",
    khataReview: "No physical Khata rubric loop",
  },
  {
    platform: "Duolingo",
    curriculumRag: "Language drills",
    latencySlip: "Spaced repetition",
    banglaSupport: "UI localization limited",
    khataReview: "N/A",
  },
  {
    platform: "Century Tech",
    curriculumRag: "UK / International",
    latencySlip: "Neuro-diagnostics (school B2B)",
    banglaSupport: "English-centric",
    khataReview: "No",
  },
  {
    platform: "Coursera Coach",
    curriculumRag: "University MOOC transcripts",
    latencySlip: "Conversational Q&A",
    banglaSupport: "Video subtitles",
    khataReview: "No",
  },
  {
    platform: "Learnescape (Ours)",
    curriculumRag: "OpenStax CC BY 4.0 + NCTB (Physics & Chem)",
    latencySlip: "4-Quadrant Bloom + 3.5s slip / 14s fluency",
    banglaSupport: "Native EN/BN UI, parity-checked prompts & voice",
    khataReview: "Notebook Khata step check + optional 3D arena",
  },
];

export function PresentationView() {
  return (
    <PublicLayout>
      <div className="mx-auto max-w-7xl px-4 py-10 sm:px-6 lg:px-8 space-y-8">
        <PageHeader
          badge="Rubric 3 & 4: Viability, Scalability & Impact"
          title="Executive Product & Business Presentation"
          description="Target segments, commercial model, clearly labeled unit-economics assumptions, competitor differentiation, and scalability engineering roadmap."
          actions={
            <div className="flex flex-wrap gap-2">
              <Button asChild size="sm">
                <Link href="/pitchdeck" className="gap-1.5">
                  <span>Open 10-Slide Deck</span>
                  <ArrowRight className="h-3.5 w-3.5" />
                </Link>
              </Button>
              <Button asChild size="sm" variant="outline">
                <Link href="/demo">Launch 90s Live Demo</Link>
              </Button>
              <Button asChild size="sm" variant="outline">
                <Link href="/pilot-evidence">Pilot Evidence (N=40)</Link>
              </Button>
            </div>
          }
        />

        {/* Problem -> Solution -> AI -> Impact */}
        <div className="grid grid-cols-1 md:grid-cols-4 gap-4 text-xs">
          {[
            {
              tag: "0:00 Problem",
              title: "50:1 Classroom Ratios & Guessing",
              body: "Secondary STEM learners rely on memorization without personalized pacing. Generic chatbots lack curriculum citations and confuse fast guesses with conceptual gaps.",
            },
            {
              tag: "0:30 Solution",
              title: "Bilingual Adaptive AI Teacher",
              body: "4-probe diagnostic + 4-quadrant Bloom/latency tutor grounded in OpenStax & NCTB Physics/Chemistry, paired with an optional 3D engagement layer.",
            },
            {
              tag: "1:00 AI Core",
              title: "9 Agents + Abstention Gate",
              body: "Tracks why every question was chosen, detects PII/prompt injections, cites exact textbook passages, and abstains on ungrounded off-topic prompts.",
            },
            {
              tag: "2:30 Impact",
              title: "Verified Normalized Gain g",
              body: "Measures learning gain via distinct Pre Form A vs Post Form B tests, feeding Teacher Intervention Insights and CSV institutional exports.",
            },
          ].map((c) => (
            <Card key={c.tag}>
              <CardHeader className="pb-2">
                <Badge variant="outline" className="w-fit font-mono text-[11px]">
                  {c.tag}
                </Badge>
                <CardTitle className="text-sm pt-1">{c.title}</CardTitle>
              </CardHeader>
              <CardContent className="text-muted-foreground leading-relaxed">{c.body}</CardContent>
            </Card>
          ))}
        </div>

        {/* Target Segments & Pricing */}
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          <Card>
            <CardHeader>
              <CardTitle className="text-base flex items-center gap-2">
                <Briefcase className="h-4 w-4 text-primary" />
                <span>Target Customer Segments &amp; Go-To-Market</span>
              </CardTitle>
            </CardHeader>
            <CardContent className="space-y-3 text-xs text-muted-foreground leading-relaxed">
              <div className="rounded-lg border border-border bg-muted/25 p-3">
                <div className="font-semibold text-foreground">Phase 1 GTM: Dhaka &amp; Urban SSC/HSC Coaching Centers</div>
                <p>Cohort join codes + automated Pre/Post gain CSV reports solve coaching centers&apos; need to prove score lift to parents within weeks.</p>
              </div>
              <div className="rounded-lg border border-border bg-muted/25 p-3">
                <div className="font-semibold text-foreground">Phase 2 GTM: Secondary Schools (B2B Institutional License)</div>
                <p>Teacher Intervention Insights highlight UCI-flagged at-risk students early while teachers retain override authority.</p>
              </div>
              <div className="rounded-lg border border-border bg-muted/25 p-3">
                <div className="font-semibold text-foreground">Phase 3 GTM: Global STEM Packs (OpenStax / Regional Languages)</div>
                <p>Modular curriculum ingestion architecture scales into Biology, Calculus, and regional South Asian languages without rewriting UI logic.</p>
              </div>
            </CardContent>
          </Card>

          <Card className="border-amber-500/30">
            <CardHeader>
              <div className="flex items-center justify-between gap-2">
                <Badge variant="warning">MODELED ASSUMPTIONS - NOT MEASURED REVENUE</Badge>
              </div>
              <CardTitle className="text-base flex items-center gap-2 pt-1">
                <TrendingUp className="h-4 w-4 text-primary" />
                <span>Planned Pricing &amp; Unit-Economics Assumptions</span>
              </CardTitle>
              <CardDescription className="text-xs">
                Pre-revenue architectural projections for Congress evaluation; zero historical sales implied.
              </CardDescription>
            </CardHeader>
            <CardContent className="space-y-3 text-xs">
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div className="rounded-lg border border-border bg-muted/25 p-3 space-y-1">
                  <div className="font-semibold text-foreground">B2C Learner Tier (Target)</div>
                  <div className="text-muted-foreground">Free diagnostic + core adaptive practice; ~199 BDT/mo (~USD 1.70) assumed for unlimited Khata vision &amp; full subject packs.</div>
                </div>
                <div className="rounded-lg border border-border bg-muted/25 p-3 space-y-1">
                  <div className="font-semibold text-foreground">B2B School / Coaching Seat (Target)</div>
                  <div className="text-muted-foreground">~60 BDT/student/month assumed for cohort analytics, teacher intervention console, and CSV outcomes.</div>
                </div>
              </div>
              <div className="rounded-lg border border-border bg-card p-3 text-muted-foreground space-y-1">
                <div className="font-semibold text-foreground">Inference Cost Control Design</div>
                <p>
                  Because 4-quadrant selection &amp; chunk retrieval execute deterministically and repeated tutor syntheses share a 300s Cloud Function cache, LLM API cost is concentrated only on novel explanations and handwritten Khata vision turns.
                </p>
              </div>
            </CardContent>
          </Card>
        </div>

        {/* Competitor Matrix */}
        <Card>
          <CardHeader>
            <CardTitle className="text-base flex items-center gap-2">
              <Globe2 className="h-4 w-4 text-primary" />
              <span>Competitive Differentiation Matrix</span>
            </CardTitle>
          </CardHeader>
          <CardContent className="overflow-x-auto">
            <table className="w-full text-left text-xs border-collapse">
              <thead>
                <tr className="border-b border-border text-muted-foreground">
                  <th className="py-2.5 pr-4 font-semibold">Platform</th>
                  <th className="py-2.5 pr-4 font-semibold">Curriculum Grounding</th>
                  <th className="py-2.5 pr-4 font-semibold">Adaptation &amp; Latency</th>
                  <th className="py-2.5 pr-4 font-semibold">Bangla Support</th>
                  <th className="py-2.5 font-semibold">Handwritten / Engagement</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-border">
                {COMPETITOR_ROWS.map((r) => (
                  <tr key={r.platform} className={r.platform.includes("Learnescape") ? "bg-primary/5 font-medium" : ""}>
                    <td className="py-2.5 pr-4 text-foreground flex items-center gap-1.5">
                      {r.platform.includes("Learnescape") && <CheckCircle2 className="h-3.5 w-3.5 text-primary shrink-0" />}
                      <span>{r.platform}</span>
                    </td>
                    <td className="py-2.5 pr-4 text-muted-foreground">{r.curriculumRag}</td>
                    <td className="py-2.5 pr-4 text-muted-foreground">{r.latencySlip}</td>
                    <td className="py-2.5 pr-4 text-muted-foreground">{r.banglaSupport}</td>
                    <td className="py-2.5 text-muted-foreground">{r.khataReview}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </CardContent>
        </Card>

        {/* Scalability & KPIs */}
        <Card>
          <CardHeader>
            <CardTitle className="text-base flex items-center gap-2">
              <Layers className="h-4 w-4 text-primary" />
              <span>Scalability Architecture &amp; Measured Impact KPIs</span>
            </CardTitle>
          </CardHeader>
          <CardContent className="grid grid-cols-1 md:grid-cols-3 gap-4 text-xs text-muted-foreground">
            <div className="rounded-lg border border-border bg-muted/25 p-3.5 space-y-1">
              <div className="font-semibold text-foreground">Stateless Compute &amp; Low-Bandwidth CDN</div>
              <p>Static edge hosting (out/) serves the core adaptive engine and 3D worlds cleanly on 3G Wi-Fi, while Cloudflare Workers handle serverless Gemini inference globally with zero cold-start server maintenance.</p>
            </div>
            <div className="rounded-lg border border-border bg-muted/25 p-3.5 space-y-1">
              <div className="font-semibold text-foreground">Multi-Curriculum Ingestion Pipeline</div>
              <p>ingestCustomDocument() parses and tags new textbooks (subject, grade, chapter, license) cleanly without schema rewrites.</p>
            </div>
            <div className="rounded-lg border border-border bg-muted/25 p-3.5 space-y-1">
              <div className="font-semibold text-foreground">Core Pilot KPIs Tracked</div>
              <p>Normalized gain g = (post - pre)/(100 - pre), time-on-task fluency reduction, hint reliance, and cohort retention.</p>
            </div>
          </CardContent>
        </Card>

        {/* Judge Evidence Walkthrough + Pilot Summary */}
        <Card className="border-primary/25">
          <CardHeader>
            <div className="flex flex-wrap items-center justify-between gap-2">
              <Badge variant="default">5-Stage Product Walkthrough &amp; Pilot Summary</Badge>
              <div className="flex gap-2">
                <Link href="/pilot-evidence" className="text-xs font-medium text-primary hover:underline">
                  Open Pilot Dashboard &rarr;
                </Link>
                <Link href="/pilot-evidence/report" className="text-xs font-medium text-primary hover:underline">
                  Open Validation Report &rarr;
                </Link>
              </div>
            </div>
            <CardTitle className="text-base flex items-center gap-2 pt-1">
              <ClipboardCheck className="h-4 w-4 text-primary" />
              <span>Diagnosis &rarr; Adaptive Lesson &rarr; AI Feedback &rarr; Assessment &rarr; Progress</span>
            </CardTitle>
            <CardDescription className="text-xs">
              Live architectural walkthrough alongside owner-reported 40-user baseline telemetry and honest limitation disclosures.
            </CardDescription>
          </CardHeader>
          <CardContent className="space-y-4 text-xs">
            <div className="grid grid-cols-1 sm:grid-cols-5 gap-2.5">
              {[
                { step: "1. Diagnosis", route: "/demo", detail: "4-probe baseline maps Bloom tier & fluency latency." },
                { step: "2. Adaptive Lesson", route: "/app/tutor", detail: "4-quadrant policy separates 3.5s slip from 14s conceptual gap." },
                { step: "3. AI Feedback", route: "/app/escape/phy-c9-ch01", detail: "Cited OpenStax/NCTB explanations + Sathi native Bangla voice & Khata check." },
                { step: "4. Assessment", route: "/app/tutor", detail: "MCQ, 4-part CQ & matched Form A/B checks with Hake normalized gain g." },
                { step: "5. Progress", route: "/pilot-evidence", detail: "Live Firestore telemetry + Cohort attrition + CSV/PDF audit exports." },
              ].map((s) => (
                <Link
                  key={s.step}
                  href={s.route}
                  className="rounded-lg border border-border bg-muted/20 p-3 space-y-1 hover:border-primary/40 transition-colors"
                >
                  <div className="font-semibold text-primary">{s.step}</div>
                  <p className="text-muted-foreground leading-relaxed">{s.detail}</p>
                </Link>
              ))}
            </div>

            <div className="grid grid-cols-2 sm:grid-cols-5 gap-2.5">
              {REPORTED_USER_COHORT.metrics.map((m) => (
                <div key={m.key} className="rounded-lg border border-amber-500/30 bg-amber-500/5 p-2.5">
                  <div className="text-[11px] text-amber-500 font-medium">Owner-Reported</div>
                  <div className="text-lg font-bold font-mono text-foreground">{m.percentage}%</div>
                  <div className="text-[11px] text-muted-foreground truncate" title={m.labelEn}>
                    {m.count}/40 · {m.labelEn}
                  </div>
                </div>
              ))}
            </div>

            <div className="rounded-lg border border-border bg-muted/20 p-3 flex items-start gap-2.5 text-muted-foreground">
              <AlertTriangle className="h-4 w-4 text-amber-500 shrink-0 mt-0.5" />
              <p className="leading-relaxed">
                <strong className="text-foreground">Honest Disclosure of Limitations:</strong> The 40-user adoption metrics above reflect founder-reported early counts prior to Firestore event instrumentation. Item-level matched Pre/Post score improvement is not yet verified in digital records, Firebase Console OAuth toggles require owner action, and external institutional school RCTs remain planned (`/docs/pilot-validation.md`).
              </p>
            </div>
          </CardContent>
        </Card>

        {/* FDE-G7 $100M ARR Mathematical Capacity Scenario */}
        <Card className="border-amber-500/30 bg-amber-500/5">
          <CardHeader>
            <CardTitle className="text-base">FDE-G7 Unicorn Scale Scenario ($100M Annual Revenue Capacity)</CardTitle>
            <CardDescription className="text-xs">
              {UNICORN_BUSINESS_MODEL.disclosure}
            </CardDescription>
          </CardHeader>
          <CardContent className="grid grid-cols-1 md:grid-cols-3 gap-3 text-xs">
            {UNICORN_BUSINESS_MODEL.cgrsScaleModel.pillars.map((p) => (
              <div key={p.pillar} className="rounded-lg border border-border bg-card p-3.5 space-y-1">
                <div className="font-semibold text-foreground">{p.pillar}</div>
                <div className="text-muted-foreground">{p.targetAccounts}</div>
                <div className="font-mono text-primary font-bold">
                  {p.blendedArpu} &rarr; {p.modeledArr}
                </div>
              </div>
            ))}
          </CardContent>
        </Card>

        {/* Competition Team Roster */}
        <Card>
          <CardHeader>
            <CardTitle className="text-base">International AI Builders Congress 2026 Team Roster (Team Nexment Global)</CardTitle>
            <CardDescription className="text-xs">
              Synced with docs/TEAM.md and official CloudCamp competition roster.
            </CardDescription>
          </CardHeader>
          <CardContent className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3 text-xs">
            {NEXMENT_GLOBAL_TEAM.map((item) => (
              <div key={item.id} className="rounded-lg border border-border bg-muted/25 p-3 space-y-1">
                <div className="font-semibold text-foreground">{item.name}</div>
                <div className="text-primary font-medium">{item.role}</div>
                <div className="font-mono text-[11px] text-muted-foreground">
                  {item.track} ({item.location}){item.email ? ` | ${item.email}` : ""}
                </div>
              </div>
            ))}
          </CardContent>
        </Card>
      </div>
    </PublicLayout>
  );
}
