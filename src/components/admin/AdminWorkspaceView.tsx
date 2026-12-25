"use client";

import React, { useState, useEffect, Suspense } from "react";
import { useSearchParams } from "next/navigation";
import { useLanguage } from "@/lib/language-context";
import { NCTB_CLASSES, getSubjectsForClass, Subject } from "@/lib/curriculum-data";
import { NCTB_PHYSICS_2026_BOOK } from "@/lib/nctb-physics-2026";
import {
  TOPIC_GRAPH,
  getFullCurriculumIndex,
  ingestCustomDocument,
  QUESTION_BANK,
} from "@/lib/rag-pipeline";
import {
  DEFAULT_AGENT_SETTINGS,
  loadAgentSettings,
  saveAgentSettings,
} from "@/lib/agent-settings";
import {
  detectLegacyBijoyGarbage,
  BijoyDetectionReport,
  loadDraftQuestionQueue,
  saveDraftQuestionQueue,
  IngestedDraftQuestion,
} from "@/lib/pdf-bijoy-detector";
import {
  loadReportedProblems,
  resolveReportedProblem,
  ReportedQuestionRecord,
} from "@/lib/task-schemas";
import {
  runBilingualParityAudit,
  runSimulatedBaselineBenchmark,
} from "@/lib/evaluation-harness";
import { checkBackendHealth, requestServerPageOcr } from "@/lib/server-client";
import { publishApprovedTestimonialToFirestore } from "@/lib/firebase-client";
import {
  PilotFeedbackSubmission,
  aggregatePilotEvents,
  loadLocalPilotEvents,
  loadLocalPilotFeedback,
  moderatePilotFeedback,
} from "@/lib/pilot-evidence";
import {
  IssueWorkflowStatus,
  TeacherAppReview,
  TeacherContentReview,
  TeacherReviewerProfile,
  TeacherValidationIssue,
  buildPublicTeacherValidationSummary,
  computeOverlappingAgreement,
  loadTeacherAppReviews,
  loadTeacherContentReviews,
  loadTeacherIssues,
  loadTeacherReviewers,
  updateTeacherIssueStatus,
} from "@/lib/teacher-validation";
import {
  listTeacherValidationRemoteBundle,
  publishPublicTeacherSummaryToFirestore,
  signInWithGoogleFirebase,
  subscribeFirebaseAuthEmail,
  updateTeacherIssueInFirestore,
} from "@/lib/firebase-client";
import {
  DOCS_DEFAULT_SECTION_ORDER,
  DocsCmsConfig,
  evaluateDocsAccess,
  loadDocsCmsConfig,
  resetDocsCmsConfig,
  saveDocsCmsConfig,
} from "@/lib/docs-cms";
import { AppShell } from "@/components/layout/AppShell";
import { PageHeader } from "@/components/shared/PageHeader";
import { StatCard } from "@/components/shared/StatCard";
import { DataTable, DataColumn } from "@/components/shared/DataTable";
import { FormField } from "@/components/shared/FormField";
import { useToast } from "@/components/shared/ToastProvider";
import { Tabs, TabsList, TabsTrigger, TabsContent } from "@/components/ui/tabs";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogDescription,
  DialogFooter,
} from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Select } from "@/components/ui/select";
import {
  PlusCircle,
  Users,
  Layers,
  Activity,
  ShieldCheck,
  SlidersHorizontal,
  Upload,
  GripVertical,
  Pencil,
} from "lucide-react";

interface PlatformUserRow {
  id: string;
  name: string;
  handle: string;
  role: "Student" | "Admin";
  institution: string;
  status: "Verified" | "Flagged";
}

const INITIAL_USERS: PlatformUserRow[] = [
  {
    id: "u1",
    name: "Tanvir Ahmed",
    handle: "@tanvir_09",
    role: "Student",
    institution: "Dhaka Residential Model College",
    status: "Verified",
  },
  {
    id: "u3",
    name: "Sandipta Karmakar Barno",
    handle: "contactsandipta@gmail.com",
    role: "Admin",
    institution: "Learnescape Core",
    status: "Verified",
  },
];

function AdminWorkspaceInner() {
  const { language, t } = useLanguage();
  const searchParams = useSearchParams();
  const { toast } = useToast();

  const tabParam = searchParams.get("tab");
  const validTab =
    tabParam === "users" ||
    tabParam === "agents" ||
    tabParam === "curriculum" ||
    tabParam === "monitoring" ||
    tabParam === "docs-cms" ||
    tabParam === "pilot-feedback" ||
    tabParam === "teacher-validation"
      ? tabParam
      : "users";
  const [activeTab, setActiveTab] = useState<string>(validTab);

  useEffect(() => {
    if (
      tabParam === "users" ||
      tabParam === "agents" ||
      tabParam === "curriculum" ||
      tabParam === "monitoring" ||
      tabParam === "docs-cms" ||
      tabParam === "pilot-feedback" ||
      tabParam === "teacher-validation"
    ) {
      setActiveTab(tabParam);
    }
  }, [tabParam]);

  // Tab 1: Users & Roles
  const [users, setUsers] = useState<PlatformUserRow[]>(INITIAL_USERS);
  const [roleFilter, setRoleFilter] = useState<string>("All");

  // Tab 2: Agent Settings
  const [agentSettings, setAgentSettings] = useState(loadAgentSettings);

  // Tab 3: Curriculum & RAG Ingestion
  const [selectedClass, setSelectedClass] = useState<number>(10);
  const [customChapters, setCustomChapters] = useState<
    Record<string, { id: string; title: string; num: number }[]>
  >({});
  const [addTargetSubject, setAddTargetSubject] = useState<Subject | null>(null);
  const [newChapterTitle, setNewChapterTitle] = useState("");
  const [ragTitle, setRagTitle] = useState("");
  const [ragTopicId, setRagTopicId] = useState(TOPIC_GRAPH[0].topicId);
  const [ragBody, setRagBody] = useState("");
  const [chunkCount, setChunkCount] = useState(() => getFullCurriculumIndex().length);
  const [bijoyReport, setBijoyReport] = useState<BijoyDetectionReport | null>(null);
  const [ocrStatus, setOcrStatus] = useState<string | null>(null);
  const [editionYear, setEditionYear] = useState<number>(2026);
  const [draftQueue, setDraftQueue] = useState<IngestedDraftQuestion[]>([]);
  const [reportedQueue, setReportedQueue] = useState<ReportedQuestionRecord[]>([]);

  // Tab 4: Monitoring
  const [healthStatus, setHealthStatus] = useState("Checking Cloudflare Worker proxy...");

  // Tab 5: Docs CMS & Schedule
  const [docsCms, setDocsCms] = useState<DocsCmsConfig>(loadDocsCmsConfig);
  const [pilotFeedbackList, setPilotFeedbackList] = useState<PilotFeedbackSubmission[]>(() =>
    loadLocalPilotFeedback()
  );
  const [pilotTelemetryStats, setPilotTelemetryStats] = useState(() =>
    aggregatePilotEvents(loadLocalPilotEvents())
  );

  // Tab 7: Teacher Validation (Private Logs & Issue Triage)
  const [tReviewers, setTReviewers] = useState<TeacherReviewerProfile[]>(() => loadTeacherReviewers());
  const [tContentReviews, setTContentReviews] = useState<TeacherContentReview[]>(() =>
    loadTeacherContentReviews()
  );
  const [tAppReviews, setTAppReviews] = useState<TeacherAppReview[]>(() => loadTeacherAppReviews());
  const [tIssues, setTIssues] = useState<TeacherValidationIssue[]>(() => loadTeacherIssues());
  const [devActions, setDevActions] = useState<Record<string, string>>({});
  const [firebaseAuthEmail, setFirebaseAuthEmail] = useState<string | null>(null);
  const [remoteBundleError, setRemoteBundleError] = useState<string | null>(null);
  const [remoteLoadedCounts, setRemoteLoadedCounts] = useState<{
    reviewers: number;
    content: number;
    app: number;
    issues: number;
  } | null>(null);

  const refreshTeacherValidation = async () => {
    const localRev = loadTeacherReviewers();
    const localCon = loadTeacherContentReviews();
    const localApp = loadTeacherAppReviews();
    const localIss = loadTeacherIssues();
    setTReviewers(localRev);
    setTContentReviews(localCon);
    setTAppReviews(localApp);
    setTIssues(localIss);

    const bundle = await listTeacherValidationRemoteBundle();
    setFirebaseAuthEmail(bundle.authEmail);
    setRemoteBundleError(bundle.ok ? null : bundle.error || null);
    if (bundle.ok) {
      setRemoteLoadedCounts({
        reviewers: bundle.reviewers.length,
        content: bundle.contentReviews.length,
        app: bundle.appReviews.length,
        issues: bundle.issues.length,
      });
    }

    if (bundle.reviewers.length) {
      const m = new Map(localRev.map((x) => [x.reviewerId, x]));
      for (const r of bundle.reviewers) m.set(r.reviewerId, r);
      setTReviewers(Array.from(m.values()));
    }
    if (bundle.contentReviews.length) {
      const m = new Map(localCon.map((x) => [x.reviewId, x]));
      for (const r of bundle.contentReviews) m.set(r.reviewId, r);
      setTContentReviews(Array.from(m.values()));
    }
    if (bundle.appReviews.length) {
      const m = new Map(localApp.map((x) => [x.reviewId, x]));
      for (const r of bundle.appReviews) m.set(r.reviewId, r);
      setTAppReviews(Array.from(m.values()));
    }
    if (bundle.issues.length) {
      const m = new Map(localIss.map((x) => [x.issueId, x]));
      for (const r of bundle.issues) m.set(r.issueId, r);
      setTIssues(Array.from(m.values()));
    }
  };
  const [draggedSectionId, setDraggedSectionId] = useState<string | null>(null);
  const [editingSectionId, setEditingSectionId] = useState<string | null>(null);
  const [sectionTitleDraft, setSectionTitleDraft] = useState("");
  const [sectionNoteDraft, setSectionNoteDraft] = useState("");

  const handleSaveDocsCms = (nextCfg: DocsCmsConfig, message = "Saved /docs settings") => {
    const saved = saveDocsCmsConfig(nextCfg, message);
    setDocsCms(saved);
    toast({ title: message, variant: "success" });
  };

  const handleReorderDocsSection = (sourceId: string, targetId: string) => {
    if (!sourceId || !targetId || sourceId === targetId) return;
    const fromIdx = docsCms.sectionOrder.indexOf(sourceId);
    const toIdx = docsCms.sectionOrder.indexOf(targetId);
    if (fromIdx < 0 || toIdx < 0) return;
    const nextOrder = [...docsCms.sectionOrder];
    const [moved] = nextOrder.splice(fromIdx, 1);
    nextOrder.splice(toIdx, 0, moved);
    handleSaveDocsCms({ ...docsCms, sectionOrder: nextOrder }, `Reordered ${sourceId} -> position ${toIdx + 1}`);
  };

  const handleStartEditSection = (secId: string, defaultTitle: string) => {
    if (editingSectionId === secId) {
      setEditingSectionId(null);
      return;
    }
    const edit = docsCms.sectionEdits[secId] ?? {};
    setEditingSectionId(secId);
    setSectionTitleDraft(edit.title || defaultTitle);
    setSectionNoteDraft(edit.customNote || "");
  };

  const handleSaveSectionEdit = (secId: string, defaultTitle: string) => {
    const prev = docsCms.sectionEdits[secId] ?? {};
    const cleanTitle = sectionTitleDraft.trim();
    const cleanNote = sectionNoteDraft.trim();
    handleSaveDocsCms(
      {
        ...docsCms,
        sectionEdits: {
          ...docsCms.sectionEdits,
          [secId]: {
            ...prev,
            title: cleanTitle && cleanTitle !== defaultTitle ? cleanTitle : undefined,
            customNote: cleanNote || undefined,
          },
        },
      },
      `Updated content for ${cleanTitle || defaultTitle}`
    );
    setEditingSectionId(null);
  };

  const handleApplySchedulePreset = (preset: "congress_live" | "june_window") => {
    const next: DocsCmsConfig =
      preset === "june_window"
        ? {
            ...docsCms,
            enabled: true,
            scheduleEnabled: true,
            schedulePreset: "june_window",
            scheduleStartIso: "2026-06-10T00:00",
            scheduleEndIso: "2026-06-14T23:59",
          }
        : {
            ...docsCms,
            enabled: true,
            scheduleEnabled: false,
            schedulePreset: "congress_live",
            scheduleStartIso: "2026-12-21T00:00",
            scheduleEndIso: "2026-12-31T23:59",
          };
    handleSaveDocsCms(next, `Applied ${preset} window for /docs`);
  };

  const handleMoveDocsSection = (secId: string, dir: -1 | 1) => {
    const idx = docsCms.sectionOrder.indexOf(secId);
    if (idx < 0) return;
    const swapIdx = idx + dir;
    if (swapIdx < 0 || swapIdx >= docsCms.sectionOrder.length) return;
    const nextOrder = [...docsCms.sectionOrder];
    const tmp = nextOrder[idx];
    nextOrder[idx] = nextOrder[swapIdx];
    nextOrder[swapIdx] = tmp;
    handleSaveDocsCms({ ...docsCms, sectionOrder: nextOrder }, "Updated section order");
  };
  const parity = runBilingualParityAudit();
  const sim = runSimulatedBaselineBenchmark(30, 8);

  useEffect(() => {
    checkBackendHealth().then((h) => setHealthStatus(h.statusText));
    setDraftQueue(loadDraftQuestionQueue());
    setReportedQueue(loadReportedProblems());
    const unsub = subscribeFirebaseAuthEmail((em) => {
      setFirebaseAuthEmail(em);
      void refreshTeacherValidation();
    });
    void refreshTeacherValidation();
    return () => unsub();
  }, []);

  const subjects = getSubjectsForClass(selectedClass);

  const toggleUserStatus = (id: string) => {
    setUsers((prev) =>
      prev.map((u) =>
        u.id === id
          ? { ...u, status: u.status === "Verified" ? "Flagged" : "Verified" }
          : u
      )
    );
    toast({
      title: language === "bn" ? "অ্যাকাউন্ট অবস্থা পরিবর্তিত" : "Account status updated",
      variant: "success",
    });
  };

  const handleSaveAgentSettings = (e: React.FormEvent) => {
    e.preventDefault();
    const saved = saveAgentSettings(agentSettings);
    setAgentSettings(saved);
    toast({
      title: "Agent thresholds updated",
      description: `Slip <= ${saved.slipLatencyMs}ms, Fluency <= ${saved.fluencyLatencyMs}ms, Abstain < ${saved.ragAbstentionThreshold}.`,
      variant: "success",
    });
  };

  const handleResetAgentSettings = () => {
    const reset = saveAgentSettings(DEFAULT_AGENT_SETTINGS);
    setAgentSettings(reset);
    toast({ title: "Agent settings reset to defaults", variant: "success" });
  };

  const handleAddChapter = (e: React.FormEvent) => {
    e.preventDefault();
    if (!addTargetSubject || !newChapterTitle.trim()) return;
    const key = `${selectedClass}-${addTargetSubject.code}`;
    const existing = customChapters[key] || [];
    const created = {
      id: `ch-${Date.now()}`,
      title: newChapterTitle.trim(),
      num: addTargetSubject.chapters.length + existing.length + 1,
    };
    setCustomChapters((prev) => ({
      ...prev,
      [key]: [...existing, created],
    }));
    toast({
      title: language === "bn" ? "অধ্যায় যোগ করা হয়েছে" : "Chapter published",
      description: `${addTargetSubject.nameEn}: ${created.title}`,
      variant: "success",
    });
    setNewChapterTitle("");
    setAddTargetSubject(null);
  };

  const handleIngestPassage = (e: React.FormEvent) => {
    e.preventDefault();
    if (!ragTitle.trim() || !ragBody.trim()) return;
    const node = TOPIC_GRAPH.find((n) => n.topicId === ragTopicId) || TOPIC_GRAPH[0];
    const created = ingestCustomDocument({
      title: ragTitle.trim(),
      rawText: ragBody.trim(),
      subject: node.subject,
      grade: `Class ${selectedClass}`,
      topicName: node.titleEn,
    });
    setChunkCount(getFullCurriculumIndex().length);
    setRagTitle("");
    setRagBody("");
    toast({
      title: `Ingested ${created.length} chunk(s) into vector index`,
      variant: "success",
    });
  };

  const filteredUsers =
    roleFilter === "All" ? users : users.filter((u) => u.role === roleFilter);

  const userColumns: DataColumn<PlatformUserRow>[] = [
    {
      key: "identity",
      header: language === "bn" ? "ব্যবহারকারী" : "User",
      render: (u) => (
        <div>
          <div className="font-semibold text-foreground">{u.name}</div>
          <div className="text-[11px] font-mono text-muted-foreground">{u.handle}</div>
        </div>
      ),
    },
    {
      key: "role",
      header: language === "bn" ? "ভূমিকা" : "Role",
      render: (u) => <Badge variant="outline">{u.role}</Badge>,
    },
    {
      key: "institution",
      header: language === "bn" ? "প্রতিষ্ঠান" : "Institution",
      render: (u) => <span className="text-muted-foreground">{u.institution}</span>,
    },
    {
      key: "status",
      header: language === "bn" ? "অবস্থা" : "Status",
      render: (u) => (
        <Badge variant={u.status === "Verified" ? "success" : "destructive"}>
          {u.status}
        </Badge>
      ),
    },
    {
      key: "action",
      header: language === "bn" ? "ব্যবস্থাপনা" : "Action",
      align: "right",
      render: (u) =>
        u.role === "Admin" ? (
          <span className="text-xs text-muted-foreground">Owner</span>
        ) : (
          <Button size="sm" variant="outline" onClick={() => toggleUserStatus(u.id)}>
            {u.status === "Verified" ? "Flag" : "Verify"}
          </Button>
        ),
    },
  ];

  return (
    <div className="mx-auto max-w-7xl px-4 py-6 sm:px-6 lg:px-8 space-y-6">
      <PageHeader
        badge="contactsandipta@gmail.com"
        title={language === "bn" ? "সিস্টেম অ্যাডমিনিস্ট্রেশন" : "System Administration"}
        description={
          language === "bn"
            ? "ব্যবহারকারী, এজেন্ট থ্রেশহোল্ড, কারিকুলাম র‍্যাগ ইনজেশন এবং সিস্টেম মনিটরিং।"
            : "Manage users and roles, agent difficulty thresholds, curriculum RAG ingestion, and live monitoring."
        }
      />

      {/* Client Demo Governance Banner */}
      <div className="rounded-xl border border-amber-500/30 bg-amber-500/10 px-4 py-2.5 text-xs text-amber-200 flex flex-wrap items-center justify-between gap-2">
        <span>
          <strong>Client Demo Governance Mode:</strong> This static-export admin workspace uses browser session state and is <strong>not server-authoritative</strong> until Firebase Console Auth &amp; Custom Admin Claims are enabled (see /security).
        </span>
      </div>

      <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
        <StatCard
          label="RAG Indexed Chunks"
          value={chunkCount}
          hint={`${QUESTION_BANK.length} bilingual curriculum questions`}
          icon={<Layers className="h-4 w-4" />}
          accent
        />
        <StatCard
          label="Managed Accounts"
          value={users.length}
          icon={<Users className="h-4 w-4" />}
        />
        <StatCard
          label="EN / BN Parity"
          value={`${parity.bilingualCoveragePct}%`}
          icon={<Activity className="h-4 w-4" />}
        />
      </div>

      {/* Exact 4 Admin Tabs per Section 9 */}
      <Tabs value={activeTab} onValueChange={setActiveTab}>
        <TabsList className="w-full justify-start overflow-x-auto">
          <TabsTrigger value="users">{t("sidebar.admin_users")}</TabsTrigger>
          <TabsTrigger value="agents">{t("sidebar.admin_agents")}</TabsTrigger>
          <TabsTrigger value="curriculum">{t("sidebar.admin_curriculum")}</TabsTrigger>
          <TabsTrigger value="monitoring">{t("sidebar.admin_telemetry")}</TabsTrigger>
          <TabsTrigger value="docs-cms">Docs CMS &amp; Schedule</TabsTrigger>
          <TabsTrigger value="pilot-feedback">Feedback &amp; Pilot Review</TabsTrigger>
          <TabsTrigger value="teacher-validation">Teacher Validation</TabsTrigger>
        </TabsList>

        {/* 1. Users & Roles */}
        <TabsContent value="users" className="space-y-4">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <h2 className="type-h2 text-foreground">User &amp; Role Governance</h2>
            <div className="w-44">
              <Select value={roleFilter} onChange={(e) => setRoleFilter(e.target.value)}>
                <option value="All">All Roles</option>
                <option value="Student">Student</option>
                <option value="Admin">Admin</option>
              </Select>
            </div>
          </div>
          <DataTable columns={userColumns} data={filteredUsers} rowKey={(u) => u.id} />
        </TabsContent>

        {/* 2. Agent Settings */}
        <TabsContent value="agents" className="space-y-4">
          <Card>
            <CardHeader>
              <CardTitle className="text-base flex items-center gap-2">
                <SlidersHorizontal className="h-4 w-4 text-primary" />
                <span>4-Quadrant Difficulty &amp; RAG Abstention Thresholds</span>
              </CardTitle>
              <CardDescription className="text-xs">
                Controls DifficultyControllerAgent latency cutoffs and RetrieverAgent minimum similarity cutoff.
              </CardDescription>
            </CardHeader>
            <CardContent>
              <form onSubmit={handleSaveAgentSettings} className="grid grid-cols-1 sm:grid-cols-3 gap-4 text-xs">
                <FormField id="slip-ms" label="Rapid Slip Cutoff (ms)">
                  <Input
                    id="slip-ms"
                    type="number"
                    value={agentSettings.slipLatencyMs}
                    onChange={(e) =>
                      setAgentSettings((s) => ({ ...s, slipLatencyMs: Number(e.target.value) }))
                    }
                  />
                </FormField>
                <FormField id="fluency-ms" label="Fluency Cutoff (ms)">
                  <Input
                    id="fluency-ms"
                    type="number"
                    value={agentSettings.fluencyLatencyMs}
                    onChange={(e) =>
                      setAgentSettings((s) => ({ ...s, fluencyLatencyMs: Number(e.target.value) }))
                    }
                  />
                </FormField>
                <FormField id="abstain-cut" label="RAG Abstention Threshold (0.05-0.45)">
                  <Input
                    id="abstain-cut"
                    type="number"
                    step="0.01"
                    value={agentSettings.ragAbstentionThreshold}
                    onChange={(e) =>
                      setAgentSettings((s) => ({
                        ...s,
                        ragAbstentionThreshold: Number(e.target.value),
                      }))
                    }
                  />
                </FormField>
                <div className="sm:col-span-3 flex flex-wrap gap-2 pt-2">
                  <Button type="submit" size="sm">
                    Save Agent Settings
                  </Button>
                  <Button type="button" size="sm" variant="outline" onClick={handleResetAgentSettings}>
                    Reset Defaults
                  </Button>
                </div>
              </form>
            </CardContent>
          </Card>
        </TabsContent>

        {/* 3. Curriculum Ingestion Manager */}
        <TabsContent value="curriculum" className="space-y-6">
          {/* RAG Ingestion Card */}
          <Card className="border-primary/25">
            <CardHeader>
              <CardTitle className="text-base flex items-center gap-2">
                <Upload className="h-4 w-4 text-primary" />
                <span>Curriculum RAG Chunk Ingestion Manager</span>
              </CardTitle>
              <CardDescription className="text-xs">
                Parse, chunk, embed, and append curriculum passages directly into the vector index. Total indexed chunks: {chunkCount}.
              </CardDescription>
            </CardHeader>
            <CardContent>
              <form onSubmit={handleIngestPassage} className="space-y-3 text-xs">
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  <Input
                    value={ragTitle}
                    onChange={(e) => setRagTitle(e.target.value)}
                    placeholder="Document title (e.g. OpenStax Kinematics Sec 3.4)"
                  />
                  <Select value={ragTopicId} onChange={(e) => setRagTopicId(e.target.value)}>
                    {TOPIC_GRAPH.map((tNode) => (
                      <option key={tNode.topicId} value={tNode.topicId}>
                        {tNode.subject}: {tNode.titleEn}
                      </option>
                    ))}
                  </Select>
                </div>
                <textarea
                  rows={3}
                  value={ragBody}
                  onChange={(e) => setRagBody(e.target.value)}
                  placeholder="Paste curriculum passage text here to chunk & index..."
                  className="w-full rounded-lg border border-input bg-background px-3 py-2 text-xs"
                />
                <div className="flex flex-wrap items-center gap-2">
                  <Button type="submit" size="sm">
                    Parse, Chunk &amp; Index Passage ({editionYear})
                  </Button>
                  <Button
                    type="button"
                    size="sm"
                    variant="outline"
                    onClick={async () => {
                      const sample = ragBody || "Avgvi evsjv eB ‡kÖwY MwZ";
                      const rep = detectLegacyBijoyGarbage(sample);
                      setBijoyReport(rep);
                      if (rep.hasCorruptBijoyText && ragBody.trim()) {
                        const ocr = await requestServerPageOcr({
                          fileName: ragTitle || "bijoy-snippet.txt",
                          rawText: ragBody,
                        });
                        setOcrStatus(ocr.notice);
                        if (ocr.mode === "server" && ocr.extractedText) {
                          setRagBody(ocr.extractedText);
                        }
                      }
                      if (ragTitle.trim() || ragBody.trim()) {
                        const newDraft: IngestedDraftQuestion = {
                          id: `drf-${Date.now()}`,
                          sourceDoc: `${ragTitle || "NCTB Upload"} (${editionYear})`,
                          classNumber: selectedClass,
                          pageNumber: 1,
                          promptBn: `${ragTitle || "নতুন অধ্যায়"} থেকে খসড়া প্রশ্ন (${rep.hasCorruptBijoyText ? "Vision OCR Route" : "Unicode Verified"})`,
                          promptEn: `Draft check from ${ragTitle || "Textbook"} (Edition ${editionYear})`,
                          status: "pending_review",
                        };
                        const updated = [newDraft, ...draftQueue];
                        setDraftQueue(updated);
                        saveDraftQuestionQueue(updated);
                      }
                    }}
                  >
                    Run Bijoy Encoding &amp; OCR Check
                  </Button>
                  <label className="inline-flex cursor-pointer items-center gap-1.5 rounded-md border border-border bg-muted/40 px-3 py-1.5 text-xs font-medium hover:bg-muted">
                    <Upload className="h-3.5 w-3.5 text-primary" />
                    <span>Upload Page Image (Worker OCR)</span>
                    <input
                      type="file"
                      accept="image/png,image/jpeg,image/webp"
                      className="hidden"
                      onChange={(e) => {
                        const file = e.target.files?.[0];
                        if (!file) return;
                        const reader = new FileReader();
                        reader.onload = async () => {
                          const dataUrl = String(reader.result || "");
                          setOcrStatus("Sending page image to Cloudflare Gemini Vision OCR...");
                          const ocr = await requestServerPageOcr({
                            fileName: file.name,
                            imageBase64: dataUrl,
                          });
                          setOcrStatus(ocr.notice);
                          if (ocr.extractedText) setRagBody(ocr.extractedText);
                          if (!ragTitle.trim()) setRagTitle(file.name.replace(/\.[^.]+$/, ""));
                        };
                        reader.readAsDataURL(file);
                      }}
                    />
                  </label>
                  <label className="text-[11px] flex items-center gap-1.5 text-muted-foreground">
                    <span>Edition:</span>
                    <Input
                      type="number"
                      value={editionYear}
                      onChange={(e) => setEditionYear(Number(e.target.value) || 2025)}
                      className="h-7 w-20 text-xs"
                    />
                  </label>
                </div>
                {ocrStatus && (
                  <div className="rounded-lg border border-primary/30 bg-primary/10 px-3 py-2 text-xs text-primary">
                    {ocrStatus}
                  </div>
                )}
                {bijoyReport && (
                  <div
                    className={`rounded-lg border p-3 text-xs space-y-1 ${
                      bijoyReport.hasCorruptBijoyText
                        ? "border-amber-500/40 bg-amber-500/10 text-amber-200"
                        : "border-emerald-500/40 bg-emerald-500/10 text-emerald-300"
                    }`}
                  >
                    <div className="font-semibold">
                      {bijoyReport.hasCorruptBijoyText
                        ? `Legacy Bijoy ANSI Detected (${bijoyReport.confidencePct}% confidence) -> Routed to Page-Image Vision OCR`
                        : `Unicode Bangla Ratio: ${(bijoyReport.banglaUnicodeRatio * 100).toFixed(1)}%`}
                    </div>
                    <p>{language === "bn" ? bijoyReport.recommendationBn : bijoyReport.recommendationEn}</p>
                  </div>
                )}
              </form>
            </CardContent>
          </Card>

          <Card>
            <CardHeader className="pb-2">
              <CardTitle className="text-sm font-semibold">
                {language === "bn"
                  ? "বোর্ড বই সূচিপত্র: পদার্থবিজ্ঞান (২০২৬, ৩৬৬ পৃষ্ঠা)"
                  : "Verified 2026 NCTB Class 9-10 Physics Book (13-Chapter Index)"}
              </CardTitle>
            </CardHeader>
            <CardContent className="space-y-1.5 text-xs">
              <div className="text-muted-foreground pb-1">
                {NCTB_PHYSICS_2026_BOOK.titleBn} ({NCTB_PHYSICS_2026_BOOK.revisedDateBn}, {NCTB_PHYSICS_2026_BOOK.totalPdfPages} pp.)
              </div>
              <div className="max-h-48 overflow-y-auto space-y-1 pr-1">
                {NCTB_PHYSICS_2026_BOOK.chapters.map((ch) => (
                  <div
                    key={ch.chapterNumber}
                    className="flex items-center justify-between gap-2 rounded border border-border px-2.5 py-1.5"
                  >
                    <span className="truncate">
                      {ch.chapterNumber}. {language === "bn" ? ch.titleBn : ch.titleEn} (pp. {ch.bookPageStart}-{ch.bookPageEnd})
                    </span>
                    <Badge variant={ch.ocrStatus === "loaded_full" ? "success" : "secondary"} className="text-[10px] shrink-0">
                      {ch.ocrStatus === "loaded_full" ? "3D + Questions Ready" : "TOC Indexed"}
                    </Badge>
                  </div>
                ))}
              </div>
            </CardContent>
          </Card>

          <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
            <Card>
              <CardHeader className="pb-2">
                <CardTitle className="text-sm font-semibold">
                  Ingestion Review Queue ({draftQueue.length})
                </CardTitle>
              </CardHeader>
              <CardContent className="space-y-2 text-xs">
                {draftQueue.length === 0 ? (
                  <p className="text-muted-foreground">
                    No pending draft questions yet. Run ingestion check above to stage drafts.
                  </p>
                ) : (
                  draftQueue.slice(0, 5).map((item) => (
                    <div key={item.id} className="rounded-lg border border-border p-2.5 flex items-center justify-between gap-2">
                      <div className="min-w-0">
                        <div className="font-semibold truncate">{item.sourceDoc}</div>
                        <div className="text-muted-foreground truncate">{item.promptBn}</div>
                      </div>
                      <Badge variant={item.status === "approved" ? "success" : "outline"}>{item.status}</Badge>
                    </div>
                  ))
                )}
              </CardContent>
            </Card>

            <Card>
              <CardHeader className="pb-2">
                <CardTitle className="text-sm font-semibold">
                  Reported Questions Queue ({reportedQueue.filter((r) => r.status === "open").length} open)
                </CardTitle>
              </CardHeader>
              <CardContent className="space-y-2 text-xs">
                {reportedQueue.length === 0 ? (
                  <p className="text-muted-foreground">
                    Zero reported issues from students right now.
                  </p>
                ) : (
                  reportedQueue.slice(0, 5).map((rep) => (
                    <div key={rep.id} className="rounded-lg border border-border p-2.5 flex items-center justify-between gap-2">
                      <div className="min-w-0">
                        <div className="font-semibold truncate">{rep.taskId} (@{rep.reportedBy})</div>
                        <div className="text-muted-foreground truncate">{rep.reason}</div>
                      </div>
                      {rep.status === "open" ? (
                        <Button
                          size="sm"
                          variant="outline"
                          onClick={() => {
                            resolveReportedProblem(rep.id);
                            setReportedQueue(loadReportedProblems());
                          }}
                        >
                          Resolve
                        </Button>
                      ) : (
                        <Badge variant="success">Resolved</Badge>
                      )}
                    </div>
                  ))
                )}
              </CardContent>
            </Card>
          </div>

          {/* Class 1-12 CMS */}
          <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
            <h2 className="type-h2 text-foreground">Class 1-12 Syllabus CMS</h2>
            <div className="w-full sm:w-64">
              <Select
                aria-label="Filter Class"
                value={selectedClass}
                onChange={(e) => setSelectedClass(Number(e.target.value))}
              >
                {NCTB_CLASSES.map((c) => (
                  <option key={c.classNumber} value={c.classNumber}>
                    {language === "bn" ? c.nameBn : c.nameEn}
                  </option>
                ))}
              </Select>
            </div>
          </div>

          <div className="grid grid-cols-1 gap-4 md:grid-cols-2 lg:grid-cols-3">
            {subjects.map((subject) => {
              const key = `${selectedClass}-${subject.code}`;
              const added = customChapters[key] || [];
              return (
                <Card key={subject.id} className="flex flex-col justify-between">
                  <CardHeader className="pb-3">
                    <div className="flex items-center justify-between gap-2">
                      <CardTitle className="text-sm font-semibold">
                        {language === "bn" ? subject.nameBn : subject.nameEn}
                      </CardTitle>
                      <Badge variant="outline" className="font-mono text-[10px]">
                        {subject.code}
                      </Badge>
                    </div>
                  </CardHeader>
                  <CardContent className="space-y-2.5 flex-1">
                    {subject.chapters.map((ch) => (
                      <div
                        key={ch.id}
                        className="flex items-center justify-between rounded-lg border border-border bg-muted/30 p-2.5 text-xs"
                      >
                        <span className="font-medium text-foreground truncate">
                          Ch {ch.chapterNumber}: {language === "bn" ? ch.titleBn : ch.titleEn}
                        </span>
                        <Badge variant="success">Active</Badge>
                      </div>
                    ))}
                    {added.map((c) => (
                      <div
                        key={c.id}
                        className="flex items-center justify-between rounded-lg border border-primary/40 bg-primary/10 p-2.5 text-xs"
                      >
                        <span className="font-medium text-foreground truncate">
                          Ch {c.num}: {c.title}
                        </span>
                        <Badge variant="success">New</Badge>
                      </div>
                    ))}
                    <Button
                      size="sm"
                      variant="outline"
                      onClick={() => setAddTargetSubject(subject)}
                      className="w-full gap-1.5 mt-2"
                    >
                      <PlusCircle className="h-3.5 w-3.5 text-primary" />
                      <span>Add Chapter</span>
                    </Button>
                  </CardContent>
                </Card>
              );
            })}
          </div>
        </TabsContent>

        {/* 4. Monitoring */}
        <TabsContent value="monitoring" className="space-y-4">
          <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
            <Card>
              <CardContent className="p-5 space-y-2 text-xs">
                <div className="flex items-center gap-2 font-semibold text-sm text-foreground">
                  <ShieldCheck className="h-4 w-4 text-primary" />
                  <span>Cloudflare Worker Proxy &amp; Guardrail Status</span>
                </div>
                <p className="text-muted-foreground leading-relaxed">{healthStatus}</p>
                <div className="text-foreground font-mono">
                  EN/BN Parity: {parity.bilingualCoveragePct}% ({parity.totalQuestionsChecked} items)
                </div>
              </CardContent>
            </Card>
            <Card>
              <CardContent className="p-5 space-y-2 text-xs">
                <div className="flex items-center gap-2 font-semibold text-sm text-foreground">
                  <Activity className="h-4 w-4 text-primary" />
                  <span>Simulation Harness &amp; Assets Manifest</span>
                </div>
                <p className="text-muted-foreground leading-relaxed">
                  Simulated benchmark (30 deterministic learners, labeled non-real): Adaptive gain {sim.adaptivePolicy.avgNormalizedGainG} vs Fixed {sim.fixedBaselinePolicy.avgNormalizedGainG}.
                </p>
                <p className="text-muted-foreground">
                  Assets: 3 friendly GLB characters (Explorer Diya, Scientist Arin, Scholar Tasnim), 1 CC0 HDRI studio map, 5 MCP packages under mcp/.
                </p>
                <div className="pt-2 border-t border-border/60 font-mono text-[11px] text-foreground">
                  Unit Economics Check: Deterministic 4-quadrant adaptive turns = $0 LLM cost | Edge RAG &lt; 30ms | B2C ~199 BDT / B2B ~60 BDT (Modeled Assumptions)
                </div>
              </CardContent>
            </Card>
          </div>
        </TabsContent>

        {/* 5. Docs Access Control, Schedule & Section CMS */}
        <TabsContent value="docs-cms" className="space-y-4">
          {(() => {
            const evalState = evaluateDocsAccess(docsCms, false);
            return (
              <div className="space-y-4">
              <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
                <Card>
                  <CardHeader>
                    <CardTitle className="text-base flex items-center justify-between gap-2">
                      <span>Public /docs Visibility &amp; Schedule Control</span>
                      <Badge variant={evalState.allowed ? "success" : "warning"}>
                        {evalState.allowed ? "Public Access ON" : `Restricted (${evalState.reason})`}
                      </Badge>
                    </CardTitle>
                    <CardDescription className="text-xs">
                      Toggle /docs public visibility ON/OFF or configure start and end date/time availability windows. Note: In this static export, CMS changes apply to the local preview browser (non-authoritative demo control).
                    </CardDescription>
                  </CardHeader>
                  <CardContent className="space-y-4 text-xs">
                    <div className="flex flex-wrap gap-2">
                      <Button
                        size="sm"
                        variant={docsCms.enabled ? "default" : "outline"}
                        onClick={() =>
                          handleSaveDocsCms(
                            { ...docsCms, enabled: !docsCms.enabled },
                            `Public /docs visibility ${!docsCms.enabled ? "enabled" : "disabled"}`
                          )
                        }
                      >
                        Public Access: {docsCms.enabled ? "ON" : "OFF"}
                      </Button>
                      <Button
                        size="sm"
                        variant={docsCms.scheduleEnabled ? "default" : "outline"}
                        onClick={() =>
                          handleSaveDocsCms(
                            { ...docsCms, scheduleEnabled: !docsCms.scheduleEnabled },
                            `Schedule window ${!docsCms.scheduleEnabled ? "activated" : "disabled"}`
                          )
                        }
                      >
                        Schedule Window: {docsCms.scheduleEnabled ? "ON" : "OFF"}
                      </Button>
                      <Button
                        size="sm"
                        variant={docsCms.adminBypassPreview ? "default" : "outline"}
                        onClick={() =>
                          handleSaveDocsCms(
                            { ...docsCms, adminBypassPreview: !docsCms.adminBypassPreview },
                            "Toggled Admin preview bypass"
                          )
                        }
                      >
                        Admin Override: {docsCms.adminBypassPreview ? "ON" : "OFF"}
                      </Button>
                    </div>

                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                      <FormField id="docs-start" label="Start Date & Time">
                        <Input
                          id="docs-start"
                          type="datetime-local"
                          value={docsCms.scheduleStartIso}
                          onChange={(e) =>
                            setDocsCms((c) => ({
                              ...c,
                              schedulePreset: "custom",
                              scheduleStartIso: e.target.value,
                            }))
                          }
                        />
                      </FormField>
                      <FormField id="docs-end" label="End Date & Time">
                        <Input
                          id="docs-end"
                          type="datetime-local"
                          value={docsCms.scheduleEndIso}
                          onChange={(e) =>
                            setDocsCms((c) => ({
                              ...c,
                              schedulePreset: "custom",
                              scheduleEndIso: e.target.value,
                            }))
                          }
                        />
                      </FormField>
                    </div>

                    <div className="flex flex-wrap gap-2">
                      <Button
                        size="sm"
                        variant="outline"
                        onClick={() => handleApplySchedulePreset("congress_live")}
                      >
                        Preset: Congress Live (Unrestricted)
                      </Button>
                      <Button
                        size="sm"
                        variant="outline"
                        onClick={() => handleApplySchedulePreset("june_window")}
                      >
                        Preset: June 10 - June 14 Window
                      </Button>
                    </div>

                    <div className="flex flex-wrap items-center gap-2 pt-2 border-t border-border">
                      <Button size="sm" onClick={() => handleSaveDocsCms(docsCms)}>
                        Save Schedule Settings
                      </Button>
                      <Button
                        size="sm"
                        variant="outline"
                        onClick={() => {
                          setDocsCms(resetDocsCmsConfig());
                          toast({ title: "Reset /docs settings to defaults", variant: "success" });
                        }}
                      >
                        Reset Defaults
                      </Button>
                      <a
                        href="/docs"
                        className="ml-auto text-primary hover:underline font-medium"
                      >
                        Open /docs &rarr;
                      </a>
                    </div>
                  </CardContent>
                </Card>

                <Card>
                  <CardHeader>
                    <CardTitle className="text-base">Section Order, Drag-and-Drop &amp; Content Editor</CardTitle>
                    <CardDescription className="text-xs">
                      Drag rows to reorder /docs sections (or use Up/Down), toggle Draft/Published, and edit custom section titles &amp; editorial notes.
                    </CardDescription>
                  </CardHeader>
                  <CardContent className="space-y-2 max-h-[440px] overflow-y-auto text-xs">
                    {docsCms.sectionOrder.map((secId, idx) => {
                      const def = DOCS_DEFAULT_SECTION_ORDER.find((d) => d.id === secId);
                      if (!def) return null;
                      const edit = docsCms.sectionEdits[secId] ?? {};
                      const isDraft = edit.status === "draft";
                      const isEditing = editingSectionId === secId;
                      const isDragging = draggedSectionId === secId;
                      return (
                        <div
                          key={secId}
                          draggable
                          onDragStart={() => setDraggedSectionId(secId)}
                          onDragOver={(e) => e.preventDefault()}
                          onDrop={(e) => {
                            e.preventDefault();
                            if (draggedSectionId) {
                              handleReorderDocsSection(draggedSectionId, secId);
                            }
                            setDraggedSectionId(null);
                          }}
                          onDragEnd={() => setDraggedSectionId(null)}
                          className={`rounded-lg border p-2.5 space-y-2 transition-colors ${
                            isDragging
                              ? "border-primary bg-primary/10 opacity-75"
                              : "border-border bg-muted/20"
                          }`}
                        >
                          <div className="flex items-center justify-between gap-2">
                            <div className="min-w-0 flex items-center gap-2 cursor-grab active:cursor-grabbing">
                              <GripVertical className="h-3.5 w-3.5 text-muted-foreground shrink-0" aria-hidden="true" />
                              <div className="min-w-0">
                                <div className="font-semibold text-foreground truncate">
                                  {idx + 1}. {edit.title || def.defaultTitle}
                                </div>
                                {edit.customNote && (
                                  <div className="text-[11px] text-primary truncate">
                                    Note: {edit.customNote}
                                  </div>
                                )}
                              </div>
                            </div>
                            <div className="flex items-center gap-1.5 shrink-0">
                              <Button
                                size="sm"
                                variant={isEditing ? "secondary" : "outline"}
                                aria-label={`Edit ${def.defaultTitle}`}
                                onClick={() => handleStartEditSection(secId, def.defaultTitle)}
                              >
                                <Pencil className="h-3 w-3 mr-1" />
                                Edit
                              </Button>
                              <Button
                                size="sm"
                                variant="outline"
                                disabled={idx === 0}
                                onClick={() => handleMoveDocsSection(secId, -1)}
                              >
                                Up
                              </Button>
                              <Button
                                size="sm"
                                variant="outline"
                                disabled={idx === docsCms.sectionOrder.length - 1}
                                onClick={() => handleMoveDocsSection(secId, 1)}
                              >
                                Down
                              </Button>
                              <Button
                                size="sm"
                                variant={isDraft ? "destructive" : "outline"}
                                onClick={() =>
                                  handleSaveDocsCms(
                                    {
                                      ...docsCms,
                                      sectionEdits: {
                                        ...docsCms.sectionEdits,
                                        [secId]: {
                                          ...edit,
                                          status: isDraft ? "published" : "draft",
                                        },
                                      },
                                    },
                                    `${def.defaultTitle} set to ${isDraft ? "Published" : "Draft"}`
                                  )
                                }
                              >
                                {isDraft ? "Draft" : "Published"}
                              </Button>
                            </div>
                          </div>

                          {isEditing && (
                            <div className="rounded-lg border border-border bg-card p-2.5 space-y-2">
                              <div>
                                <label className="block text-[11px] text-muted-foreground mb-1">
                                  Custom Section Heading
                                </label>
                                <Input
                                  value={sectionTitleDraft}
                                  onChange={(e) => setSectionTitleDraft(e.target.value)}
                                  className="h-8 text-xs"
                                  aria-label={`Heading for ${def.defaultTitle}`}
                                />
                              </div>
                              <div>
                                <label className="block text-[11px] text-muted-foreground mb-1">
                                  Editorial Callout / Markdown Note (shown live inside /docs)
                                </label>
                                <textarea
                                  value={sectionNoteDraft}
                                  onChange={(e) => setSectionNoteDraft(e.target.value)}
                                  rows={3}
                                  placeholder="Add an updated judge note, release addendum, or metric highlight..."
                                  className="w-full rounded-md border border-border bg-background px-2.5 py-1.5 text-xs focus:outline-none focus:ring-1 focus:ring-primary"
                                  aria-label={`Note for ${def.defaultTitle}`}
                                />
                              </div>
                              <div className="flex items-center justify-end gap-2">
                                <Button
                                  size="sm"
                                  variant="ghost"
                                  onClick={() => setEditingSectionId(null)}
                                >
                                  Cancel
                                </Button>
                                <Button
                                  size="sm"
                                  onClick={() => handleSaveSectionEdit(secId, def.defaultTitle)}
                                >
                                  Save Section Content
                                </Button>
                              </div>
                            </div>
                          )}
                        </div>
                      );
                    })}
                  </CardContent>
                </Card>
              </div>
              <Card>
                <CardHeader>
                  <CardTitle className="text-sm">Docs CMS Revision History</CardTitle>
                </CardHeader>
                <CardContent className="space-y-1.5 text-xs text-muted-foreground max-h-40 overflow-y-auto">
                  {(docsCms.versionHistory || []).map((rev) => (
                    <div key={`${rev.version}-${rev.timestampIso}`} className="flex flex-wrap items-center justify-between gap-2 border-b border-border/50 pb-1">
                      <span className="font-mono text-foreground">v{rev.version}: {rev.summary}</span>
                      <span className="font-mono text-[11px]">{rev.timestampIso}</span>
                    </div>
                  ))}
                </CardContent>
              </Card>
              </div>
            );
          })()}
        </TabsContent>

        {/* 6. Pilot Feedback Moderation & Live Telemetry Inspection */}
        <TabsContent value="pilot-feedback" className="space-y-4">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-4">
            <Card className="lg:col-span-8">
              <CardHeader>
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <CardTitle className="text-base">Learner Feedback &amp; Testimonial Moderation Queue</CardTitle>
                  <Button
                    size="sm"
                    variant="outline"
                    onClick={() => {
                      setPilotFeedbackList(loadLocalPilotFeedback());
                      setPilotTelemetryStats(aggregatePilotEvents(loadLocalPilotEvents()));
                    }}
                  >
                    Refresh Queue
                  </Button>
                </div>
                <CardDescription className="text-xs">
                  Private feedback stays hidden from public routes. Only items where the learner granted showcase consent (`publishConsent: true`) can be approved for public testimonials — unedited and strictly pseudonymous.
                </CardDescription>
              </CardHeader>
              <CardContent className="space-y-3 text-xs">
                {pilotFeedbackList.length === 0 ? (
                  <p className="text-muted-foreground py-4">
                    No feedback submissions recorded in this browser yet. Learners can submit authentic feedback on `/pilot-evidence`.
                  </p>
                ) : (
                  pilotFeedbackList.map((fb) => (
                    <div key={fb.feedbackId} className="rounded-xl border border-border bg-muted/20 p-3.5 space-y-2">
                      <div className="flex flex-wrap items-center justify-between gap-2">
                        <div className="font-mono text-primary font-semibold">
                          {fb.learnerPseudoId} · {fb.gradeBracket} · {fb.usefulFeature}
                        </div>
                        <div className="flex items-center gap-1.5">
                          <Badge variant={fb.publishConsent ? "success" : "warning"}>
                            {fb.publishConsent ? "Showcase Consent: YES" : "Private Only"}
                          </Badge>
                          <Badge variant="outline">{fb.status}</Badge>
                        </div>
                      </div>
                      {fb.writtenFeedback && (
                        <p className="text-foreground">&ldquo;{fb.writtenFeedback}&rdquo;</p>
                      )}
                      {fb.suggestionsForImprovement && (
                        <p className="text-muted-foreground">Suggestion: {fb.suggestionsForImprovement}</p>
                      )}
                      <div className="text-[11px] text-muted-foreground">
                        Exp: {fb.learningExperience}/5 · Ease: {fb.easeOfUse}/5 · Understanding: {fb.perceivedUnderstanding}/5 · Tutor: {fb.aiTutorUsefulness}/5 · Adaptive: {fb.adaptiveExperience}/5 · Return: {fb.likelihoodToReturn}/5
                      </div>
                      <div className="flex flex-wrap gap-2 pt-1">
                        <Button
                          size="sm"
                          variant="outline"
                          disabled={!fb.publishConsent}
                          onClick={async () => {
                            const updated = moderatePilotFeedback(fb.feedbackId, "approved_public");
                            setPilotFeedbackList(updated);
                            const approvedItem = updated.find((x) => x.feedbackId === fb.feedbackId);
                            if (approvedItem) {
                              await publishApprovedTestimonialToFirestore(approvedItem);
                            }
                            toast({ title: "Approved unedited quote for public showcase", variant: "success" });
                          }}
                        >
                          Approve Public Showcase
                        </Button>
                        <Button
                          size="sm"
                          variant="outline"
                          onClick={() => {
                            setPilotFeedbackList(moderatePilotFeedback(fb.feedbackId, "private_only"));
                            toast({ title: "Marked private only", variant: "success" });
                          }}
                        >
                          Keep Private
                        </Button>
                        <Button
                          size="sm"
                          variant="destructive"
                          onClick={() => {
                            setPilotFeedbackList(moderatePilotFeedback(fb.feedbackId, "rejected"));
                            toast({ title: "Feedback rejected/archived", variant: "default" });
                          }}
                        >
                          Reject
                        </Button>
                      </div>
                    </div>
                  ))
                )}
              </CardContent>
            </Card>

            <Card className="lg:col-span-4">
              <CardHeader>
                <CardTitle className="text-base">Live Telemetry Snapshot</CardTitle>
                <CardDescription className="text-xs">
                  Local + Firestore instrument summary (`pilot_events`)
                </CardDescription>
              </CardHeader>
              <CardContent className="space-y-2 text-xs font-mono">
                <div className="flex justify-between">
                  <span>Total Events:</span>
                  <strong>{pilotTelemetryStats.totalEvents}</strong>
                </div>
                <div className="flex justify-between">
                  <span>Unique Pseudonymous IDs:</span>
                  <strong>{pilotTelemetryStats.uniqueLearnersCount}</strong>
                </div>
                <div className="border-t border-border pt-2 space-y-1 text-[11px]">
                  {Object.entries(pilotTelemetryStats.countsByEvent).map(([k, v]) => (
                    <div key={k} className="flex justify-between">
                      <span className="text-muted-foreground">{k}</span>
                      <span>{v}</span>
                    </div>
                  ))}
                </div>
                <div className="pt-2">
                  <a href="/pilot-evidence" className="text-primary hover:underline font-sans font-medium">
                    Open /pilot-evidence &rarr;
                  </a>
                </div>
              </CardContent>
            </Card>
          </div>
        </TabsContent>

        {/* 7. Private Teacher Validation Governance, Issue Tracking & Audit History */}
        <TabsContent value="teacher-validation" className="space-y-4">
          {(() => {
            const summary = buildPublicTeacherValidationSummary({
              reviewers: tReviewers,
              contentReviews: tContentReviews,
              appReviews: tAppReviews,
              issues: tIssues,
            });
            const overlaps = computeOverlappingAgreement(tContentReviews, tIssues);
            return (
              <div className="space-y-4">
                {/* Live Cloud Firestore Connection Status & 1-Click Google Admin Auth */}
                <Card className={firebaseAuthEmail === "contactsandipta@gmail.com" ? "border-primary/35 bg-primary/5" : "border-amber-500/40 bg-amber-500/10"}>
                  <CardContent className="p-4 text-xs flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                    <div className="space-y-1">
                      <div className="font-semibold text-foreground">
                        {firebaseAuthEmail === "contactsandipta@gmail.com"
                          ? `Cloud Firestore Admin Connected (${firebaseAuthEmail})`
                          : "Connect Google Admin (`contactsandipta@gmail.com`) to Fetch Remote Teacher Submissions"}
                      </div>
                      <p className="text-muted-foreground">
                        {firebaseAuthEmail === "contactsandipta@gmail.com"
                          ? `Remote synced: ${remoteLoadedCounts?.reviewers ?? 0} reviewer(s), ${remoteLoadedCounts?.content ?? 0} content review(s), ${remoteLoadedCounts?.app ?? 0} app review(s), ${remoteLoadedCounts?.issues ?? 0} issue(s).`
                          : remoteBundleError ||
                            "Demo Admin uses local browser storage only. Teachers submitting from their phones save to Cloud Firestore, which requires Google Sign-In as contactsandipta@gmail.com to read."}
                      </p>
                    </div>
                    <div className="flex flex-wrap gap-2 shrink-0">
                      {firebaseAuthEmail !== "contactsandipta@gmail.com" && (
                        <Button
                          size="sm"
                          onClick={async () => {
                            const g = await signInWithGoogleFirebase();
                            if (!g.ok) {
                              toast({ title: "Google Sign-In issue", description: g.error, variant: "default" });
                              return;
                            }
                            setFirebaseAuthEmail(g.email?.toLowerCase() || null);
                            await refreshTeacherValidation();
                            toast({
                              title: `Connected as ${g.email}`,
                              description: "Fetched remote teacher submissions from Cloud Firestore.",
                              variant: "success",
                            });
                          }}
                        >
                          Connect Google Admin (Fetch Submissions)
                        </Button>
                      )}
                      <Button size="sm" variant="outline" onClick={() => void refreshTeacherValidation()}>
                        Refresh Store
                      </Button>
                    </div>
                  </CardContent>
                </Card>

                {/* Submitted Content & App Reviews Ledger (Visible even when 0 issues were logged!) */}
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <Card>
                    <CardHeader className="pb-2">
                      <CardTitle className="text-sm">Submitted Content Reviews ({tContentReviews.length})</CardTitle>
                    </CardHeader>
                    <CardContent className="space-y-2 text-xs max-h-56 overflow-y-auto">
                      {tContentReviews.length === 0 ? (
                        <p className="text-muted-foreground">No content reviews loaded yet.</p>
                      ) : (
                        tContentReviews.map((c) => (
                          <div key={c.reviewId} className="rounded-lg border border-border bg-muted/20 p-2.5 space-y-1">
                            <div className="flex items-center justify-between font-mono text-[11px]">
                              <span className="text-primary font-semibold">{c.reviewerPseudoId} · {c.contentId}</span>
                              <Badge variant={c.reviewStatus === "Approved by Reviewer" ? "success" : "warning"}>{c.reviewStatus}</Badge>
                            </div>
                            <div className="text-muted-foreground">{c.subject} ({c.grade}) · Max Severity: {c.overallSeverity}</div>
                            {c.generalNotes && <p className="text-foreground">{c.generalNotes}</p>}
                          </div>
                        ))
                      )}
                    </CardContent>
                  </Card>

                  <Card>
                    <CardHeader className="pb-2">
                      <CardTitle className="text-sm">Submitted App Experience Reviews ({tAppReviews.length})</CardTitle>
                    </CardHeader>
                    <CardContent className="space-y-2 text-xs max-h-56 overflow-y-auto">
                      {tAppReviews.length === 0 ? (
                        <p className="text-muted-foreground">No application experience reviews loaded yet.</p>
                      ) : (
                        tAppReviews.map((a) => (
                          <div key={a.reviewId} className="rounded-lg border border-border bg-muted/20 p-2.5 space-y-1">
                            <div className="flex items-center justify-between font-mono text-[11px]">
                              <span className="text-primary font-semibold">{a.reviewerPseudoId} ({(a.testedFeatures || []).length} tested)</span>
                              <Badge variant={a.overallStatus === "Approved" ? "success" : "warning"}>{a.overallStatus}</Badge>
                            </div>
                            <div className="text-muted-foreground">Tested: {(a.testedFeatures || []).join(", ") || "None listed"}</div>
                            {a.generalNotes && <p className="text-foreground">{a.generalNotes}</p>}
                          </div>
                        ))
                      )}
                    </CardContent>
                  </Card>
                </div>

                <div className="grid grid-cols-1 lg:grid-cols-12 gap-4">
                  {/* Left 8 Cols: Issues Tracking & Immutable Audit Trail */}
                  <Card className="lg:col-span-8">
                    <CardHeader>
                      <div className="flex flex-wrap items-center justify-between gap-2">
                        <CardTitle className="text-base">Teacher Issue Resolution &amp; Audit Queue</CardTitle>
                        <div className="flex gap-2">
                          <Button size="sm" variant="outline" onClick={refreshTeacherValidation}>
                            Refresh Store
                          </Button>
                          <Button
                            size="sm"
                            variant="outline"
                            onClick={async () => {
                              const synced = await publishPublicTeacherSummaryToFirestore(summary);
                              toast({
                                title: synced
                                  ? "Published privacy-safe summary to Firestore (`teacher_validation_public/summary`)"
                                  : "Summary updated locally (Console Auth required to publish Firestore doc)",
                                variant: "success",
                              });
                            }}
                          >
                            Sync Privacy-Safe Summary
                          </Button>
                        </div>
                      </div>
                      <CardDescription className="text-xs">
                        Original teacher ratings &amp; comments remain immutable (`originalRating`, `originalComment`). Developers log actions &amp; set fixes to `Awaiting re-validation` before a teacher can mark them `Verified after correction`.
                      </CardDescription>
                    </CardHeader>
                    <CardContent className="space-y-3 text-xs">
                      {tIssues.length === 0 ? (
                        <p className="text-muted-foreground py-4">
                          No formal digital teacher issues submitted yet. Visit `/teacher-validation` to record structured reviews.
                        </p>
                      ) : (
                        tIssues.map((iss) => (
                          <div key={iss.issueId} className="rounded-xl border border-border bg-muted/20 p-3.5 space-y-2">
                            <div className="flex flex-wrap items-center justify-between gap-2">
                              <div className="font-mono font-semibold text-primary">
                                {iss.issueId} · {iss.reviewerPseudoId} · {iss.targetId} ({iss.criterion})
                              </div>
                              <div className="flex gap-1.5">
                                <Badge variant={iss.severity === "Critical" ? "destructive" : "warning"}>
                                  {iss.severity}
                                </Badge>
                                <Badge variant="outline">{iss.status}</Badge>
                              </div>
                            </div>
                            <div className="text-muted-foreground">
                              <strong>Original Teacher Comment (Immutable · Rating {String(iss.originalRating)}):</strong>{" "}
                              {iss.originalComment}
                            </div>
                            <div className="text-muted-foreground">
                              <strong>Suggested Change:</strong> {iss.suggestedChange}
                            </div>
                            <Input
                              value={devActions[iss.issueId] ?? iss.developerAction}
                              onChange={(e) =>
                                setDevActions((p) => ({ ...p, [iss.issueId]: e.target.value }))
                              }
                              placeholder="Log developer fix / action taken..."
                              aria-label={`Developer action for ${iss.issueId}`}
                            />
                            <div className="flex flex-wrap gap-1.5">
                              {(
                                [
                                  "Under review",
                                  "Accepted",
                                  "Rejected with reason",
                                  "Fixed",
                                  "Awaiting re-validation",
                                ] as Exclude<IssueWorkflowStatus, "Verified after correction">[]
                              ).map((st) => (
                                <Button
                                  key={st}
                                  size="sm"
                                  variant="outline"
                                  onClick={async () => {
                                    const res = updateTeacherIssueStatus({
                                      issueId: iss.issueId,
                                      actor: "admin:contactsandipta@gmail.com",
                                      nextStatus: st,
                                      developerAction: devActions[iss.issueId] ?? iss.developerAction ?? "",
                                      currentIssues: tIssues,
                                    });
                                    if (res.ok) {
                                      setTIssues(res.issues);
                                      const changed = res.issues.find((x) => x.issueId === iss.issueId);
                                      if (changed) {
                                        await updateTeacherIssueInFirestore(changed);
                                      }
                                      toast({ title: `${iss.issueId} -> ${st}`, variant: "success" });
                                    }
                                  }}
                                >
                                  {st}
                                </Button>
                              ))}
                            </div>
                            <div className="border-t border-border/60 pt-1.5 space-y-1 text-[11px] text-muted-foreground">
                              <div className="font-semibold text-foreground">Audit Trail ({(iss.auditTrail || []).length}):</div>
                              {(iss.auditTrail || []).slice(-3).map((a, idx) => (
                                <div key={idx} className="font-mono">
                                  [{String(a.timestampIso || "").slice(0, 19)}] {a.actor}: {a.statusFrom} -&gt; {a.statusTo} ({a.note})
                                </div>
                              ))}
                            </div>
                          </div>
                        ))
                      )}
                    </CardContent>
                  </Card>

                  {/* Right 4 Cols: Private Reviewer Registry & Overlaps */}
                  <Card className="lg:col-span-4">
                    <CardHeader>
                      <CardTitle className="text-base">Private Reviewer Profiles</CardTitle>
                      <CardDescription className="text-xs">
                        Protected from public view (`teacher_reviewers`).
                      </CardDescription>
                    </CardHeader>
                    <CardContent className="space-y-3 text-xs">
                      {tReviewers.length === 0 ? (
                        <p className="text-muted-foreground">No reviewers registered yet.</p>
                      ) : (
                        tReviewers.map((r) => (
                          <div key={r.reviewerId} className="rounded-lg border border-border bg-muted/20 p-2.5 space-y-1">
                            <div className="font-mono font-semibold text-primary">{r.reviewerId}</div>
                            <div>{r.subjectExpertise} · {r.gradesTaught}</div>
                            {r.realNamePrivate && (
                              <div className="text-muted-foreground">Private Name: {r.realNamePrivate}</div>
                            )}
                            {r.institutionPrivate && (
                              <div className="text-muted-foreground">Institution: {r.institutionPrivate}</div>
                            )}
                            <div className="text-[11px] text-muted-foreground">
                              Exp: {r.teachingExperienceYears ?? "N/A"} yrs · Public Attribution:{" "}
                              {r.consentPublicNameAttribution ? "YES" : "NO"}
                            </div>
                          </div>
                        ))
                      )}

                      <div className="border-t border-border pt-2 space-y-1">
                        <div className="font-semibold text-foreground">Overlapping Content Agreement:</div>
                        <div className="font-mono text-muted-foreground">
                          Items with 2+ reviewers: {overlaps.length} · Exact:{" "}
                          {summary.overallOverlapExactAgreementPct ?? "--"}%
                        </div>
                        <a href="/teacher-validation" className="text-primary hover:underline block pt-1">
                          Open /teacher-validation &rarr;
                        </a>
                      </div>
                    </CardContent>
                  </Card>
                </div>
              </div>
            );
          })()}
        </TabsContent>
      </Tabs>

      {/* Add Chapter Dialog */}
      <Dialog open={Boolean(addTargetSubject)} onOpenChange={(o) => !o && setAddTargetSubject(null)}>
        {addTargetSubject && (
          <DialogContent onClose={() => setAddTargetSubject(null)}>
            <DialogHeader>
              <DialogTitle>Add Chapter to {addTargetSubject.nameEn}</DialogTitle>
              <DialogDescription>
                Class {selectedClass === 99 ? "Higher Ed" : selectedClass}
              </DialogDescription>
            </DialogHeader>
            <form onSubmit={handleAddChapter} className="space-y-4">
              <FormField id="new-ch-title" label="Chapter Title" required>
                <Input
                  id="new-ch-title"
                  value={newChapterTitle}
                  onChange={(e) => setNewChapterTitle(e.target.value)}
                  placeholder="Electrostatics & Gauss's Law"
                />
              </FormField>
              <DialogFooter>
                <Button type="button" variant="outline" onClick={() => setAddTargetSubject(null)}>
                  {t("ui.close")}
                </Button>
                <Button type="submit">Publish Chapter</Button>
              </DialogFooter>
            </form>
          </DialogContent>
        )}
      </Dialog>
    </div>
  );
}

export function AdminWorkspaceView() {
  const { t } = useLanguage();
  return (
    <AppShell allowedRoles={["admin"]} breadcrumbs={[{ label: t("sidebar.admin") }]}>
      <Suspense fallback={<div className="p-8 text-sm text-muted-foreground">Loading...</div>}>
        <AdminWorkspaceInner />
      </Suspense>
    </AppShell>
  );
}
