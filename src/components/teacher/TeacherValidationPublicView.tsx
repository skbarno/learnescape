"use client";

import React, { useCallback, useEffect, useMemo, useState } from "react";
import Link from "next/link";
import { PublicLayout } from "@/components/layout/PublicLayout";
import { PageHeader } from "@/components/shared/PageHeader";
import { EmptyState } from "@/components/shared/EmptyState";
import { FormField } from "@/components/shared/FormField";
import { useToast } from "@/components/shared/ToastProvider";
import {
  APPLICATION_EXPERIENCE_CRITERIA,
  APPLICATION_TEST_FEATURES,
  ASSIGNABLE_CONTENT_ITEMS,
  CONTENT_VALIDATION_CRITERIA,
  ContentReviewStatus,
  CriterionEvaluationEntry,
  RATING_LABELS,
  RatingScale,
  SeverityLevel,
  TeacherAppReview,
  TeacherContentReview,
  TeacherReviewerProfile,
  TeacherValidationIssue,
  PublicTeacherValidationSummary,
  buildPublicTeacherValidationSummary,
  computeOverlappingAgreement,
  loadTeacherAppReviews,
  loadTeacherContentReviews,
  loadTeacherIssues,
  loadTeacherReviewers,
  reValidateTeacherIssue,
  registerTeacherReviewer,
  submitTeacherAppReview,
  submitTeacherContentReview,
} from "@/lib/teacher-validation";
import {
  fetchPublicTeacherSummaryFromFirestore,
  listTeacherValidationRemoteBundle,
  subscribeFirebaseAuthEmail,
  updateTeacherIssueInFirestore,
  writeTeacherAppReviewToFirestore,
  writeTeacherContentReviewToFirestore,
  writeTeacherIssueToFirestore,
  writeTeacherReviewerToFirestore,
} from "@/lib/firebase-client";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Select } from "@/components/ui/select";
import {
  AlertTriangle,
  Award,
  BookOpen,
  CheckCircle2,
  ClipboardCheck,
  Download,
  ExternalLink,
  FileCheck2,
  GitCompare,
  Lock,
  RefreshCw,
  ShieldCheck,
  UserCheck,
} from "lucide-react";

function makeInitialCriteriaState(codes: string[]): Record<string, CriterionEvaluationEntry> {
  const rec: Record<string, CriterionEvaluationEntry> = {};
  for (const code of codes) {
    rec[code] = {
      criterionCode: code,
      rating: "N/A",
      comment: "",
      suggestedCorrection: "",
      severity: "None",
      criterionStatus: "Satisfactory",
    };
  }
  return rec;
}

export function TeacherValidationPublicView() {
  const { toast } = useToast();
  const [activeTab, setActiveTab] = useState("public-summary");

  // Reloadable local store (starts honestly empty: zero fake teachers)
  const [reviewers, setReviewers] = useState<TeacherReviewerProfile[]>(() => loadTeacherReviewers());
  const [contentReviews, setContentReviews] = useState<TeacherContentReview[]>(() =>
    loadTeacherContentReviews()
  );
  const [appReviews, setAppReviews] = useState<TeacherAppReview[]>(() => loadTeacherAppReviews());
  const [issues, setIssues] = useState<TeacherValidationIssue[]>(() => loadTeacherIssues());
  const [remotePublicSummary, setRemotePublicSummary] =
    useState<PublicTeacherValidationSummary | null>(null);

  const refreshStore = useCallback(async () => {
    const localRev = loadTeacherReviewers();
    const localCon = loadTeacherContentReviews();
    const localApp = loadTeacherAppReviews();
    const localIss = loadTeacherIssues();
    let mergedRev = localRev;
    let mergedCon = localCon;
    let mergedApp = localApp;
    let mergedIss = localIss;

    const bundle = await listTeacherValidationRemoteBundle();
    if (bundle.ok) {
      const mRev = new Map(localRev.map((x) => [x.reviewerId, x]));
      for (const r of bundle.reviewers) mRev.set(r.reviewerId, r);
      mergedRev = Array.from(mRev.values());

      const mCon = new Map(localCon.map((x) => [x.reviewId, x]));
      for (const r of bundle.contentReviews) mCon.set(r.reviewId, r);
      mergedCon = Array.from(mCon.values());

      const mApp = new Map(localApp.map((x) => [x.reviewId, x]));
      for (const r of bundle.appReviews) mApp.set(r.reviewId, r);
      mergedApp = Array.from(mApp.values());

      const mIss = new Map(localIss.map((x) => [x.issueId, x]));
      for (const r of bundle.issues) mIss.set(r.issueId, r);
      mergedIss = Array.from(mIss.values());
    }

    setReviewers(mergedRev);
    setContentReviews(mergedCon);
    setAppReviews(mergedApp);
    setIssues(mergedIss);
    const fallbackRevId = mergedRev[0]?.reviewerId || mergedIss[0]?.reviewerPseudoId || "";
    if (fallbackRevId) {
      setSelectedReviewerId((cur) => cur || fallbackRevId);
    }

    const rem = await fetchPublicTeacherSummaryFromFirestore();
    if (rem) setRemotePublicSummary(rem);
  }, []);

  useEffect(() => {
    void refreshStore();
    const unsub = subscribeFirebaseAuthEmail((email) => {
      if (email) {
        void refreshStore();
      }
    });
    return () => unsub();
  }, [refreshStore]);

  const localSummary = useMemo(
    () =>
      buildPublicTeacherValidationSummary({
        reviewers,
        contentReviews,
        appReviews,
        issues,
      }),
    [reviewers, contentReviews, appReviews, issues]
  );

  const publicSummary = useMemo(() => {
    if (
      remotePublicSummary &&
      remotePublicSummary.participatingReviewersCount > localSummary.participatingReviewersCount
    ) {
      return remotePublicSummary;
    }
    return localSummary;
  }, [remotePublicSummary, localSummary]);

  const overlaps = useMemo(
    () => computeOverlappingAgreement(contentReviews, issues),
    [contentReviews, issues]
  );

  // Reviewer onboarding form
  const [selectedReviewerId, setSelectedReviewerId] = useState<string>(
    reviewers[0]?.reviewerId || ""
  );
  const [subjectExpertise, setSubjectExpertise] = useState("Physics / Physical Science");
  const [gradesTaught, setGradesTaught] = useState("Class 9-10");
  const [experienceYears, setExperienceYears] = useState("");
  const [qualifications, setQualifications] = useState("");
  const [realNamePrivate, setRealNamePrivate] = useState("");
  const [institutionPrivate, setInstitutionPrivate] = useState("");
  const [consentPrivate, setConsentPrivate] = useState(false);
  const [consentPublicName, setConsentPublicName] = useState(false);
  const [regError, setRegError] = useState<string | null>(null);

  // Content review state (A..J)
  const [selectedContentId, setSelectedContentId] = useState(ASSIGNABLE_CONTENT_ITEMS[0].contentId);
  const [contentCriteriaMap, setContentCriteriaMap] = useState<
    Record<string, CriterionEvaluationEntry>
  >(() => makeInitialCriteriaState(CONTENT_VALIDATION_CRITERIA.map((c) => c.code)));
  const [contentReviewStatus, setContentReviewStatus] =
    useState<ContentReviewStatus>("Ready Pending Overlap");
  const [contentNotes, setContentNotes] = useState("");
  const [contentError, setContentError] = useState<string | null>(null);

  // Application review state (APP-01..APP-13 + tested features gate)
  const [testedFeatures, setTestedFeatures] = useState<string[]>([]);
  const [appCriteriaMap, setAppCriteriaMap] = useState<Record<string, CriterionEvaluationEntry>>(
    () => makeInitialCriteriaState(APPLICATION_EXPERIENCE_CRITERIA.map((c) => c.code))
  );
  const [appOverallStatus, setAppOverallStatus] = useState<"Needs Revision" | "Approved">(
    "Needs Revision"
  );
  const [appNotes, setAppNotes] = useState("");
  const [appError, setAppError] = useState<string | null>(null);

  // Re-validation form state per issue
  const [reReviewRatings, setReReviewRatings] = useState<Record<string, RatingScale>>({});
  const [reReviewComments, setReReviewComments] = useState<Record<string, string>>({});

  const handleRegisterReviewer = async (e: React.FormEvent) => {
    e.preventDefault();
    setRegError(null);
    const res = registerTeacherReviewer({
      realNamePrivate,
      teachingExperienceYears: experienceYears ? Number(experienceYears) : undefined,
      subjectExpertise,
      gradesTaught,
      qualifications,
      institutionPrivate,
      consentPrivateRecord: consentPrivate,
      consentPublicNameAttribution: consentPublicName,
    });
    if (!res.ok || !res.profile) {
      setRegError(res.error || "Could not register reviewer profile.");
      return;
    }
    const firestoreOk = await writeTeacherReviewerToFirestore(res.profile);
    await refreshStore();
    setSelectedReviewerId(res.profile.reviewerId);
    setRealNamePrivate("");
    setInstitutionPrivate("");
    toast({
      title: `Reviewer slot ready: ${res.profile.reviewerId}`,
      description: firestoreOk
        ? "Synced to Cloud Firestore cleanly. Personal fields remain private."
        : "Saved in local browser only (Cloud Firestore unavailable or blocked).",
      variant: firestoreOk ? "success" : "default",
    });
  };

  const handleSubmitContentReview = async (e: React.FormEvent) => {
    e.preventDefault();
    setContentError(null);
    const item =
      ASSIGNABLE_CONTENT_ITEMS.find((x) => x.contentId === selectedContentId) ||
      ASSIGNABLE_CONTENT_ITEMS[0];
    const entries = CONTENT_VALIDATION_CRITERIA.map((c) => contentCriteriaMap[c.code]);

    const res = submitTeacherContentReview({
      reviewerPseudoId: selectedReviewerId,
      contentId: item.contentId,
      subject: item.subject,
      grade: item.grade,
      criteria: entries,
      reviewStatus: contentReviewStatus,
      generalNotes: contentNotes,
    });

    if (!res.ok || !res.review) {
      setContentError(res.error || "Unable to submit content review.");
      return;
    }

    const reviewOk = await writeTeacherContentReviewToFirestore(res.review);
    if (res.createdIssues) {
      for (const iss of res.createdIssues) {
        await writeTeacherIssueToFirestore(iss);
      }
    }
    await refreshStore();
    setContentNotes("");
    setContentCriteriaMap(makeInitialCriteriaState(CONTENT_VALIDATION_CRITERIA.map((c) => c.code)));
    toast({
      title: reviewOk ? "Content rubric synced to Cloud Firestore" : "Content rubric saved locally",
      description: `${res.review.reviewId} saved (${res.createdIssues?.length || 0} tracked issue(s) generated).`,
      variant: reviewOk ? "success" : "default",
    });
  };

  const handleSubmitAppReview = async (e: React.FormEvent) => {
    e.preventDefault();
    setAppError(null);
    const entries = APPLICATION_EXPERIENCE_CRITERIA.map((c) => appCriteriaMap[c.code]);
    const res = submitTeacherAppReview({
      reviewerPseudoId: selectedReviewerId,
      testedFeatures,
      criteria: entries,
      overallStatus: appOverallStatus,
      generalNotes: appNotes,
    });
    if (!res.ok || !res.review) {
      setAppError(res.error || "Unable to submit application review.");
      return;
    }

    const appOk = await writeTeacherAppReviewToFirestore(res.review);
    if (res.createdIssues) {
      for (const iss of res.createdIssues) {
        await writeTeacherIssueToFirestore(iss);
      }
    }
    await refreshStore();
    setAppNotes("");
    setAppCriteriaMap(makeInitialCriteriaState(APPLICATION_EXPERIENCE_CRITERIA.map((c) => c.code)));
    toast({
      title: appOk ? "App review synced to Cloud Firestore" : "App review saved locally",
      description: `${res.review.reviewId} recorded across ${res.review.testedFeatures.length} verified feature(s).`,
      variant: appOk ? "success" : "default",
    });
  };

  const revalidationReviewerOptions = useMemo(() => {
    const map = new Map<string, string>();
    for (const r of reviewers) {
      map.set(r.reviewerId, `${r.reviewerId} · ${r.subjectExpertise}`);
    }
    for (const iss of issues) {
      if (iss.reviewerPseudoId && !map.has(iss.reviewerPseudoId)) {
        map.set(iss.reviewerPseudoId, `${iss.reviewerPseudoId} · Logged Issue Reviewer`);
      }
    }
    return Array.from(map.entries()).map(([reviewerId, label]) => ({ reviewerId, label }));
  }, [reviewers, issues]);

  const activeRevalReviewerId =
    selectedReviewerId || revalidationReviewerOptions[0]?.reviewerId || "";

  const handleReValidate = async (iss: TeacherValidationIssue, passed: boolean) => {
    const newRating = reReviewRatings[iss.issueId] ?? 4;
    const comment = reReviewComments[iss.issueId] ?? "";
    const res = reValidateTeacherIssue({
      issueId: iss.issueId,
      reReviewerPseudoId: activeRevalReviewerId,
      newRating,
      comment,
      passed,
      currentIssues: issues,
    });
    if (!res.ok) {
      toast({ title: "Re-validation blocked", description: res.error, variant: "default" });
      return;
    }
    setIssues(res.issues);
    const updatedIssue = res.issues.find((i) => i.issueId === iss.issueId);
    let synced = false;
    if (updatedIssue) {
      synced = await updateTeacherIssueInFirestore(updatedIssue);
    }
    toast({
      title: passed ? `Verified after correction (${iss.issueId})` : `Returned for revision (${iss.issueId})`,
      description: synced ? "Synced cleanly to Cloud Firestore." : "Saved locally in this browser.",
      variant: "success",
    });
  };

  const handleExportPublicJson = () => {
    const blob = new Blob([JSON.stringify({ publicSummary, overlappingComparisons: overlaps }, null, 2)], {
      type: "application/json",
    });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = "learnescape-teacher-validation-public-summary.json";
    a.click();
    URL.revokeObjectURL(url);
  };

  const awaitingRevalIssues = issues.filter(
    (i) => i.status === "Fixed" || i.status === "Awaiting re-validation"
  );

  return (
    <PublicLayout>
      <div className="mx-auto max-w-7xl px-4 py-10 sm:px-6 lg:px-8 space-y-8">
        <PageHeader
          badge="AIBC 2026 Challenge 3.1 - Structured Teacher Review & Governance"
          title="Teacher Validation Framework"
          description="Privacy-safe public aggregates alongside structured Content Validation (Criteria A-J), Live-Tested App Experience Rubrics (13 dimensions), Immutable Issue Tracking, and Re-Validation."
          actions={
            <div className="flex flex-wrap gap-2">
              <Button size="sm" variant="outline" onClick={refreshStore} className="gap-1.5">
                <RefreshCw className="h-3.5 w-3.5" />
                <span>Refresh</span>
              </Button>
              <Button size="sm" variant="outline" onClick={handleExportPublicJson} className="gap-1.5">
                <Download className="h-3.5 w-3.5 text-primary" />
                <span>Export Privacy-Safe JSON</span>
              </Button>
              <Button asChild size="sm">
                <Link href="/admin?tab=teacher-validation">Admin Triage &amp; Private Logs</Link>
              </Button>
            </div>
          }
        />

        {/* Owner Context & Zero-Fabrication Notice */}
        <Card className="border-amber-500/35 bg-amber-500/5">
          <CardContent className="p-4 text-xs flex flex-col md:flex-row md:items-center justify-between gap-3">
            <div className="flex items-start gap-2.5">
              <ShieldCheck className="h-4 w-4 text-amber-500 shrink-0 mt-0.5" />
              <div className="space-y-1">
                <div className="font-semibold text-foreground">
                  Evidence Inventory Classification &amp; Non-Fabrication Guarantee
                </div>
                <p className="text-muted-foreground leading-relaxed">
                  {publicSummary.ownerConfirmedContext}{" "}
                  <strong>Public privacy guarantee:</strong> No teacher emails, phone numbers, private comments, student data, or unapproved personal profiles appear on this public view.
                </p>
              </div>
            </div>
            <Badge variant="warning" className="shrink-0 w-fit">
              Zero Fake Reviews
            </Badge>
          </CardContent>
        </Card>

        <Tabs value={activeTab} onValueChange={setActiveTab}>
          <TabsList className="w-full justify-start overflow-x-auto">
            <TabsTrigger value="public-summary">Public Verification Summary</TabsTrigger>
            <TabsTrigger value="reviewer-portal">Teacher Reviewer Workbench (2-3 Reviewers)</TabsTrigger>
            <TabsTrigger value="rubric-aibc">Rubric &amp; AIBC Alignment</TabsTrigger>
          </TabsList>

          {/* TAB 1: PRIVACY-SAFE PUBLIC SUMMARY */}
          <TabsContent value="public-summary" className="space-y-6">
            {publicSummary.criticalOpenCount > 0 && (
              <div className="rounded-xl border border-destructive/50 bg-destructive/10 p-4 text-xs flex items-start gap-2.5 text-destructive">
                <AlertTriangle className="h-4 w-4 shrink-0 mt-0.5" />
                <div>
                  <strong>Critical Educational Errors Open ({publicSummary.criticalOpenCount}):</strong>{" "}
                  Critical findings are never averaged away by numerical scores and block affected item approvals until resolved and independently re-validated.
                </div>
              </div>
            )}

            {/* Aggregate KPI Cards (Real counts only) */}
            <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
              <Card>
                <CardHeader className="pb-2">
                  <CardTitle className="text-xs text-muted-foreground">Participating Reviewers</CardTitle>
                </CardHeader>
                <CardContent>
                  <div className="text-2xl font-bold font-mono text-foreground">
                    {publicSummary.participatingReviewersCount}
                  </div>
                  <p className="text-[11px] text-muted-foreground mt-1">
                    Content: {publicSummary.contentReviewersCount} | App: {publicSummary.appReviewersCount}
                  </p>
                </CardContent>
              </Card>

              <Card>
                <CardHeader className="pb-2">
                  <CardTitle className="text-xs text-muted-foreground">Content Items Reviewed</CardTitle>
                </CardHeader>
                <CardContent>
                  <div className="text-2xl font-bold font-mono text-foreground">
                    {publicSummary.contentItemsReviewedCount}
                  </div>
                  <p className="text-[11px] text-muted-foreground mt-1">
                    Across {publicSummary.subjectsReviewed.length || 0} subject(s) · {publicSummary.contentReviewsSubmittedCount} submission(s)
                  </p>
                </CardContent>
              </Card>

              <Card>
                <CardHeader className="pb-2">
                  <CardTitle className="text-xs text-muted-foreground">Live App Features Tested</CardTitle>
                </CardHeader>
                <CardContent>
                  <div className="text-2xl font-bold font-mono text-foreground">
                    {publicSummary.appFeaturesTestedCount} / {APPLICATION_TEST_FEATURES.length}
                  </div>
                  <p className="text-[11px] text-muted-foreground mt-1">
                    {publicSummary.appReviewsSubmittedCount} app review sheet(s) submitted
                  </p>
                </CardContent>
              </Card>

              <Card>
                <CardHeader className="pb-2">
                  <CardTitle className="text-xs text-muted-foreground">Issues Identified / Verified</CardTitle>
                </CardHeader>
                <CardContent>
                  <div className="text-2xl font-bold font-mono text-primary">
                    {publicSummary.issuesIdentifiedCount} / {publicSummary.verifiedAfterCorrectionCount}
                  </div>
                  <p className="text-[11px] text-muted-foreground mt-1">
                    Resolved: {publicSummary.issuesResolvedCount} · Awaiting re-val: {publicSummary.awaitingRevalidationCount}
                  </p>
                </CardContent>
              </Card>
            </div>

            {/* Dual-Reviewer Overlap & Agreement + Consented Quotes */}
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
              <Card>
                <CardHeader>
                  <CardTitle className="text-base flex items-center gap-2">
                    <GitCompare className="h-4 w-4 text-primary" />
                    <span>Independent Multi-Teacher Overlap &amp; Agreement</span>
                  </CardTitle>
                  <CardDescription className="text-xs">
                    {publicSummary.limitationsNote}
                  </CardDescription>
                </CardHeader>
                <CardContent className="text-xs space-y-3">
                  {publicSummary.overlappingItemsCount === 0 && overlaps.length === 0 ? (
                    <EmptyState
                      icon={<GitCompare className="h-5 w-5" />}
                      title="No Overlapping Dual-Teacher Submissions Yet"
                      description="Assign the same item independently to >= 2 reviewers in the Workbench tab to compute exact & within-1 criterion agreement without averaging away Critical errors."
                    />
                  ) : (
                    <div className="space-y-2.5">
                      <div className="grid grid-cols-3 gap-2 font-mono">
                        <div className="rounded-lg border border-border p-2.5">
                          <div className="text-[11px] text-muted-foreground">Overlapping Items</div>
                          <div className="text-base font-bold">{publicSummary.overlappingItemsCount}</div>
                        </div>
                        <div className="rounded-lg border border-border p-2.5">
                          <div className="text-[11px] text-muted-foreground">Exact Agreement</div>
                          <div className="text-base font-bold text-primary">
                            {publicSummary.overallOverlapExactAgreementPct ?? "--"}%
                          </div>
                        </div>
                        <div className="rounded-lg border border-border p-2.5">
                          <div className="text-[11px] text-muted-foreground">Within ±1 Agreement</div>
                          <div className="text-base font-bold">
                            {publicSummary.overallOverlapWithinOnePct ?? "--"}%
                          </div>
                        </div>
                      </div>
                      {overlaps.map((o) => (
                        <div key={o.contentId} className="rounded-lg border border-border bg-muted/20 p-3 space-y-1">
                          <div className="flex items-center justify-between font-mono">
                            <span className="font-semibold text-foreground">{o.contentId}</span>
                            <span>{o.agreementRatePct ?? 0}% exact ({o.reviewerIds.length} reviewers)</span>
                          </div>
                          {o.disagreements.length > 0 && (
                            <div className="text-muted-foreground">
                              Disagreements (&gt;1 pt): {o.disagreements.map((d) => d.criterionCode).join(", ")}
                            </div>
                          )}
                          {o.hasUnresolvedCriticalError && (
                            <Badge variant="destructive">Unresolved Critical Issue</Badge>
                          )}
                        </div>
                      ))}
                    </div>
                  )}
                </CardContent>
              </Card>

              <Card>
                <CardHeader>
                  <CardTitle className="text-base flex items-center gap-2">
                    <Lock className="h-4 w-4 text-primary" />
                    <span>Consented Public Attribution &amp; Privacy Boundaries</span>
                  </CardTitle>
                  <CardDescription className="text-xs">
                    Only reviewers who explicitly permitted public attribution appear below. Private comments &amp; personal credentials remain restricted to `/admin?tab=teacher-validation`.
                  </CardDescription>
                </CardHeader>
                <CardContent className="text-xs space-y-3">
                  {publicSummary.approvedNamedEndorsements.length === 0 ? (
                    <EmptyState
                      icon={<UserCheck className="h-5 w-5" />}
                      title="No Publicly Attributed Endorsements Recorded"
                      description="Verbal feedback from early discussions is kept out of public endorsements until written rubrics and explicit attribution consent are recorded."
                    />
                  ) : (
                    publicSummary.approvedNamedEndorsements.map((e, i) => (
                      <div key={i} className="rounded-lg border border-border bg-muted/20 p-3 space-y-1">
                        <div className="font-semibold text-foreground">
                          {e.attributionLabel} · {e.subjectExpertise} ({e.reviewDate})
                        </div>
                        <p className="text-muted-foreground">&ldquo;{e.quote}&rdquo;</p>
                      </div>
                    ))
                  )}
                </CardContent>
              </Card>
            </div>
          </TabsContent>

          {/* TAB 2: TEACHER REVIEWER WORKBENCH */}
          <TabsContent value="reviewer-portal" className="space-y-6">
            {/* A. Reviewer Identity Registration */}
            <Card className="border-primary/25">
              <CardHeader>
                <CardTitle className="text-base flex items-center gap-2">
                  <UserCheck className="h-4 w-4 text-primary" />
                  <span>Step 1. Register or Select Pseudonymous Teacher Reviewer (2–3 Real Reviewers)</span>
                </CardTitle>
                <CardDescription className="text-xs">
                  Each teacher gets a pseudonymous `tchr_...` ID. Real name &amp; institution are optional and kept private unless public attribution consent is explicitly toggled. Never input personal phone numbers or emails.
                </CardDescription>
              </CardHeader>
              <CardContent className="space-y-4 text-xs">
                {reviewers.length > 0 && (
                  <div className="rounded-lg border border-border bg-muted/20 p-3 flex flex-wrap items-center gap-3">
                    <span className="font-semibold text-foreground">Active Registered Reviewer:</span>
                    <Select
                      aria-label="Select active teacher reviewer"
                      value={selectedReviewerId}
                      onChange={(e) => setSelectedReviewerId(e.target.value)}
                      className="max-w-xs"
                    >
                      {reviewers.map((r) => (
                        <option key={r.reviewerId} value={r.reviewerId}>
                          {r.reviewerId} · {r.subjectExpertise} ({r.gradesTaught})
                        </option>
                      ))}
                    </Select>
                  </div>
                )}

                <form onSubmit={handleRegisterReviewer} className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                  <FormField id="tv-subj" label="Subject Expertise" required>
                    <Input
                      id="tv-subj"
                      value={subjectExpertise}
                      onChange={(e) => setSubjectExpertise(e.target.value)}
                      placeholder="Physics / Mathematics / Bangla"
                    />
                  </FormField>
                  <FormField id="tv-grades" label="Classes / Grades Taught" required>
                    <Input
                      id="tv-grades"
                      value={gradesTaught}
                      onChange={(e) => setGradesTaught(e.target.value)}
                      placeholder="Class 9-10"
                    />
                  </FormField>
                  <FormField id="tv-exp" label="Teaching Experience (Years, optional)">
                    <Input
                      id="tv-exp"
                      type="number"
                      min={0}
                      max={60}
                      value={experienceYears}
                      onChange={(e) => setExperienceYears(e.target.value)}
                      placeholder="e.g. 6"
                    />
                  </FormField>
                  <FormField id="tv-qual" label="Qualifications (optional)">
                    <Input
                      id="tv-qual"
                      value={qualifications}
                      onChange={(e) => setQualifications(e.target.value)}
                      placeholder="M.Sc. in Physics, B.Ed."
                    />
                  </FormField>
                  <FormField id="tv-name" label="Real Name (Private unless consented)">
                    <Input
                      id="tv-name"
                      value={realNamePrivate}
                      onChange={(e) => setRealNamePrivate(e.target.value)}
                      placeholder="Optional"
                    />
                  </FormField>
                  <FormField id="tv-inst" label="Institution (Private with permission)">
                    <Input
                      id="tv-inst"
                      value={institutionPrivate}
                      onChange={(e) => setInstitutionPrivate(e.target.value)}
                      placeholder="Optional school/college"
                    />
                  </FormField>

                  <div className="sm:col-span-3 space-y-2 rounded-lg border border-border bg-muted/15 p-3">
                    <label className="flex items-start gap-2 cursor-pointer">
                      <input
                        type="checkbox"
                        checked={consentPrivate}
                        onChange={(e) => setConsentPrivate(e.target.checked)}
                        className="mt-0.5"
                      />
                      <span>
                        <strong>Required Privacy Consent:</strong> Store my rubric responses under a pseudonymous `tchr_...` ID for Learnescape validation and keep personal identity/comments confidential unless explicitly permitted below.
                      </span>
                    </label>
                    <label className="flex items-start gap-2 cursor-pointer">
                      <input
                        type="checkbox"
                        checked={consentPublicName}
                        onChange={(e) => setConsentPublicName(e.target.checked)}
                        className="mt-0.5"
                      />
                      <span>
                        <strong>Optional Public Attribution Consent:</strong> Allow my name and general review notes to appear publicly on `/teacher-validation`.
                      </span>
                    </label>
                  </div>

                  {regError && (
                    <div className="sm:col-span-3 text-destructive font-medium">{regError}</div>
                  )}

                  <div className="sm:col-span-3">
                    <Button type="submit" size="sm">
                      Register Pseudonymous Reviewer Slot
                    </Button>
                  </div>
                </form>
              </CardContent>
            </Card>

            {/* B. Content Validation Module (Criteria A-J) */}
            <Card>
              <CardHeader>
                <CardTitle className="text-base flex items-center gap-2">
                  <BookOpen className="h-4 w-4 text-primary" />
                  <span>Step 2. Content Validation Module (Criteria A–J)</span>
                </CardTitle>
                <CardDescription className="text-xs">
                  Rate an assigned item on 1–5 (or N/A), add written feedback + suggested correction + Severity. Numerical ratings never auto-approve items; any Critical flaw blocks approval and logs an immutable `ISS-...` record.
                </CardDescription>
              </CardHeader>
              <CardContent>
                <form onSubmit={handleSubmitContentReview} className="space-y-4 text-xs">
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                    <FormField id="tv-content-item" label="Select Educational Content Item">
                      <Select
                        id="tv-content-item"
                        value={selectedContentId}
                        onChange={(e) => setSelectedContentId(e.target.value)}
                      >
                        {ASSIGNABLE_CONTENT_ITEMS.map((item) => (
                          <option key={item.contentId} value={item.contentId}>
                            {item.title}
                          </option>
                        ))}
                      </Select>
                    </FormField>

                    <FormField id="tv-content-status" label="Reviewer Determination">
                      <Select
                        id="tv-content-status"
                        value={contentReviewStatus}
                        onChange={(e) =>
                          setContentReviewStatus(e.target.value as ContentReviewStatus)
                        }
                      >
                        <option value="Ready Pending Overlap">Ready Pending Overlap Review</option>
                        <option value="Needs Revision">Needs Revision (Issues Logged)</option>
                        <option value="Approved by Reviewer">Approved by Reviewer (Zero Critical)</option>
                      </Select>
                    </FormField>
                  </div>

                  <div className="space-y-2.5 max-h-[420px] overflow-y-auto pr-1">
                    {CONTENT_VALIDATION_CRITERIA.map((c) => {
                      const st = contentCriteriaMap[c.code];
                      return (
                        <div key={c.code} className="rounded-lg border border-border bg-muted/15 p-3 space-y-2">
                          <div className="flex flex-wrap items-center justify-between gap-2">
                            <div>
                              <span className="font-semibold text-foreground">{c.label}</span>
                              <span className="text-muted-foreground ml-2">{c.description}</span>
                            </div>
                          </div>
                          <div className="grid grid-cols-1 sm:grid-cols-4 gap-2">
                            <Select
                              aria-label={`Rating for ${c.label}`}
                              value={String(st.rating)}
                              onChange={(e) => {
                                const val = e.target.value === "N/A" ? "N/A" : (Number(e.target.value) as 1 | 2 | 3 | 4 | 5);
                                setContentCriteriaMap((prev) => ({
                                  ...prev,
                                  [c.code]: { ...st, rating: val },
                                }));
                              }}
                            >
                              <option value="N/A">N/A</option>
                              {[5, 4, 3, 2, 1].map((n) => (
                                <option key={n} value={String(n)}>
                                  {RATING_LABELS[n as 1 | 2 | 3 | 4 | 5]}
                                </option>
                              ))}
                            </Select>
                            <Select
                              aria-label={`Severity for ${c.label}`}
                              value={st.severity}
                              onChange={(e) =>
                                setContentCriteriaMap((prev) => ({
                                  ...prev,
                                  [c.code]: { ...st, severity: e.target.value as SeverityLevel | "None" },
                                }))
                              }
                            >
                              <option value="None">Severity: None</option>
                              <option value="Low">Low (Formatting/Minor)</option>
                              <option value="Medium">Medium (Clarity/Difficulty)</option>
                              <option value="High">High (Major Pedagogy)</option>
                              <option value="Critical">Critical (Incorrect Science/Key)</option>
                            </Select>
                            <Input
                              value={st.comment}
                              onChange={(e) =>
                                setContentCriteriaMap((prev) => ({
                                  ...prev,
                                  [c.code]: { ...st, comment: e.target.value },
                                }))
                              }
                              placeholder="Reviewer comment..."
                              aria-label={`Comment for ${c.label}`}
                            />
                            <Input
                              value={st.suggestedCorrection}
                              onChange={(e) =>
                                setContentCriteriaMap((prev) => ({
                                  ...prev,
                                  [c.code]: { ...st, suggestedCorrection: e.target.value },
                                }))
                              }
                              placeholder="Suggested correction..."
                              aria-label={`Suggested correction for ${c.label}`}
                            />
                          </div>
                        </div>
                      );
                    })}
                  </div>

                  <FormField id="tv-content-notes" label="Overall Content Notes">
                    <textarea
                      id="tv-content-notes"
                      rows={2}
                      value={contentNotes}
                      onChange={(e) => setContentNotes(e.target.value)}
                      placeholder="Summary of item accuracy, syllabus fit, and recommended fixes..."
                      className="w-full rounded-lg border border-input bg-background px-3 py-2 text-xs"
                    />
                  </FormField>

                  {contentError && <div className="text-destructive font-medium">{contentError}</div>}

                  <Button type="submit" disabled={!selectedReviewerId}>
                    Submit Content Review ({selectedReviewerId || "Register Reviewer Above First"})
                  </Button>
                </form>
              </CardContent>
            </Card>

            {/* C. Application & Learning Experience Validation (Feature-Gated) */}
            <Card>
              <CardHeader>
                <CardTitle className="text-base flex items-center gap-2">
                  <ClipboardCheck className="h-4 w-4 text-primary" />
                  <span>Step 3. Application &amp; Learning Experience Validation (Task-Verified)</span>
                </CardTitle>
                <CardDescription className="text-xs">
                  Complete actual tasks in the live app below and check the features you inspected. The system blocks rating or approving any feature that was not tested.
                </CardDescription>
              </CardHeader>
              <CardContent>
                <form onSubmit={handleSubmitAppReview} className="space-y-4 text-xs">
                  <div className="rounded-xl border border-border bg-muted/20 p-3 space-y-2">
                    <div className="font-semibold text-foreground">
                      Features Actually Tested Inside Live Application:
                    </div>
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-2">
                      {APPLICATION_TEST_FEATURES.map((feat) => {
                        const checked = testedFeatures.includes(feat.featureId);
                        return (
                          <label
                            key={feat.featureId}
                            className="flex items-start gap-2 rounded-lg border border-border/70 bg-card p-2.5 cursor-pointer"
                          >
                            <input
                              type="checkbox"
                              checked={checked}
                              onChange={(e) => {
                                setTestedFeatures((prev) =>
                                  e.target.checked
                                    ? [...prev, feat.featureId]
                                    : prev.filter((x) => x !== feat.featureId)
                                );
                              }}
                              className="mt-0.5"
                            />
                            <div className="space-y-0.5">
                              <div className="font-semibold text-foreground">{feat.name}</div>
                              <div className="text-[11px] text-muted-foreground">{feat.verificationTask}</div>
                              <span className="font-mono text-[10px] text-primary">
                                Route: {feat.route} <ExternalLink className="inline h-2.5 w-2.5" />
                              </span>
                            </div>
                          </label>
                        );
                      })}
                    </div>
                  </div>

                  <div className="space-y-2 max-h-[380px] overflow-y-auto pr-1">
                    {APPLICATION_EXPERIENCE_CRITERIA.map((c) => {
                      const st = appCriteriaMap[c.code];
                      const featureTested = !c.requiredFeatureId || testedFeatures.includes(c.requiredFeatureId);
                      return (
                        <div key={c.code} className="rounded-lg border border-border bg-muted/15 p-3 space-y-2">
                          <div className="flex flex-wrap items-center justify-between gap-2">
                            <span className="font-semibold text-foreground">{c.label}</span>
                            <Badge variant={featureTested ? "success" : "outline"} className="text-[10px]">
                              {featureTested ? "Tested Feature Unlocked" : "Untested (Set N/A or test above)"}
                            </Badge>
                          </div>
                          <div className="grid grid-cols-1 sm:grid-cols-4 gap-2">
                            <Select
                              aria-label={`App rating for ${c.label}`}
                              value={String(st.rating)}
                              onChange={(e) => {
                                const val = e.target.value === "N/A" ? "N/A" : (Number(e.target.value) as 1 | 2 | 3 | 4 | 5);
                                setAppCriteriaMap((prev) => ({
                                  ...prev,
                                  [c.code]: { ...st, rating: val },
                                }));
                              }}
                            >
                              <option value="N/A">N/A (Untested)</option>
                              {[5, 4, 3, 2, 1].map((n) => (
                                <option key={n} value={String(n)}>
                                  {RATING_LABELS[n as 1 | 2 | 3 | 4 | 5]}
                                </option>
                              ))}
                            </Select>
                            <Select
                              aria-label={`App severity for ${c.label}`}
                              value={st.severity}
                              onChange={(e) =>
                                setAppCriteriaMap((prev) => ({
                                  ...prev,
                                  [c.code]: { ...st, severity: e.target.value as SeverityLevel | "None" },
                                }))
                              }
                            >
                              <option value="None">Severity: None</option>
                              <option value="Low">Low</option>
                              <option value="Medium">Medium</option>
                              <option value="High">High</option>
                              <option value="Critical">Critical</option>
                            </Select>
                            <Input
                              value={st.comment}
                              onChange={(e) =>
                                setAppCriteriaMap((prev) => ({
                                  ...prev,
                                  [c.code]: { ...st, comment: e.target.value },
                                }))
                              }
                              placeholder="Observed task note..."
                            />
                            <Input
                              value={st.suggestedCorrection}
                              onChange={(e) =>
                                setAppCriteriaMap((prev) => ({
                                  ...prev,
                                  [c.code]: { ...st, suggestedCorrection: e.target.value },
                                }))
                              }
                              placeholder="Suggested UI/pedagogy change..."
                            />
                          </div>
                        </div>
                      );
                    })}
                  </div>

                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                    <FormField id="tv-app-status" label="Overall Application Determination">
                      <Select
                        id="tv-app-status"
                        value={appOverallStatus}
                        onChange={(e) =>
                          setAppOverallStatus(e.target.value as "Needs Revision" | "Approved")
                        }
                      >
                        <option value="Needs Revision">Needs Revision / Partial Inspection</option>
                        <option value="Approved">Approved (All 6 Workflows Tested, Zero Critical)</option>
                      </Select>
                    </FormField>
                    <FormField id="tv-app-notes" label="General Application Notes">
                      <Input
                        id="tv-app-notes"
                        value={appNotes}
                        onChange={(e) => setAppNotes(e.target.value)}
                        placeholder="Overall educational experience summary..."
                      />
                    </FormField>
                  </div>

                  {appError && <div className="text-destructive font-medium">{appError}</div>}

                  <Button type="submit" disabled={!selectedReviewerId}>
                    Submit Application Review ({selectedReviewerId || "Register Reviewer Above First"})
                  </Button>
                </form>
              </CardContent>
            </Card>

            {/* D. Re-Validation Queue */}
            <Card>
              <CardHeader>
                <CardTitle className="text-base flex items-center gap-2">
                  <FileCheck2 className="h-4 w-4 text-primary" />
                  <span>Step 4. Re-Validation After Correction</span>
                </CardTitle>
                <CardDescription className="text-xs">
                  Issues fixed by developers appear here for independent teacher re-inspection before earning `Verified after correction` status.
                </CardDescription>
              </CardHeader>
              <CardContent className="space-y-3 text-xs">
                {awaitingRevalIssues.length === 0 ? (
                  <EmptyState
                    icon={<CheckCircle2 className="h-5 w-5" />}
                    title="No Fixed Items Awaiting Re-Validation"
                    description="When an issue logged from Content or App Review is marked Fixed / Awaiting re-validation inside /admin?tab=teacher-validation, it opens here for final re-review."
                  />
                ) : (
                  <div className="space-y-3">
                    {revalidationReviewerOptions.length > 0 ? (
                      <div className="rounded-lg border border-border bg-muted/20 p-2.5 flex flex-wrap items-center gap-2">
                        <span className="font-semibold text-foreground">Re-Validating As Reviewer:</span>
                        <Select
                          aria-label="Re-validating reviewer ID"
                          value={activeRevalReviewerId}
                          onChange={(e) => setSelectedReviewerId(e.target.value)}
                          className="max-w-xs"
                        >
                          {revalidationReviewerOptions.map((opt) => (
                            <option key={opt.reviewerId} value={opt.reviewerId}>
                              {opt.label}
                            </option>
                          ))}
                        </Select>
                      </div>
                    ) : (
                      <div className="rounded-lg border border-amber-500/40 bg-amber-500/10 p-2.5 text-amber-400">
                        Please register or select your Reviewer ID in Step 1 above on this tab before clicking Verify Fix After Correction.
                      </div>
                    )}
                    {awaitingRevalIssues.map((iss) => (
                    <div key={iss.issueId} className="rounded-xl border border-border bg-muted/20 p-3.5 space-y-2">
                      <div className="flex flex-wrap items-center justify-between gap-2">
                        <span className="font-mono font-semibold text-primary">
                          {iss.issueId} · {iss.targetId} ({iss.criterion})
                        </span>
                        <Badge variant="warning">{iss.severity} · {iss.status}</Badge>
                      </div>
                      <p className="text-muted-foreground">
                        <strong>Original Feedback (Immutable, Rating {String(iss.originalRating)}):</strong> {iss.originalComment}
                      </p>
                      <p className="text-foreground">
                        <strong>Implemented Correction:</strong> {iss.developerAction}
                      </p>
                      <div className="grid grid-cols-1 sm:grid-cols-3 gap-2 pt-1">
                        <Select
                          aria-label={`Re-review rating for ${iss.issueId}`}
                          value={String(reReviewRatings[iss.issueId] ?? 4)}
                          onChange={(e) =>
                            setReReviewRatings((p) => ({
                              ...p,
                              [iss.issueId]: Number(e.target.value) as RatingScale,
                            }))
                          }
                        >
                          <option value="5">5 = Excellent</option>
                          <option value="4">4 = Good</option>
                          <option value="3">3 = Acceptable with improvements</option>
                          <option value="2">2 = Needs major revision</option>
                        </Select>
                        <Input
                          value={reReviewComments[iss.issueId] || ""}
                          onChange={(e) =>
                            setReReviewComments((p) => ({ ...p, [iss.issueId]: e.target.value }))
                          }
                          placeholder="Re-validation confirmation note..."
                          className="sm:col-span-2"
                        />
                      </div>
                      <div className="flex flex-wrap gap-2">
                        <Button
                          size="sm"
                          disabled={!activeRevalReviewerId}
                          onClick={() => handleReValidate(iss, true)}
                        >
                          Verify Fix After Correction
                        </Button>
                        <Button
                          size="sm"
                          variant="outline"
                          disabled={!activeRevalReviewerId}
                          onClick={() => handleReValidate(iss, false)}
                        >
                          Return for More Revision
                        </Button>
                      </div>
                    </div>
                  ))}
                  </div>
                )}
              </CardContent>
            </Card>
          </TabsContent>

          {/* TAB 3: RUBRIC & AIBC ALIGNMENT */}
          <TabsContent value="rubric-aibc" className="space-y-6">
            <Card>
              <CardHeader>
                <CardTitle className="text-base flex items-center gap-2">
                  <Award className="h-4 w-4 text-primary" />
                  <span>AIBC Challenge 3.1 Judging Alignment &amp; Honest Evidentiary Scope</span>
                </CardTitle>
                <CardDescription className="text-xs">
                  Maps teacher validation directly to Congress judging criteria while preserving strict separation from empirical learning gain (`g`) and Vision AI metrics.
                </CardDescription>
              </CardHeader>
              <CardContent className="overflow-x-auto text-xs">
                <table className="w-full text-left border-collapse">
                  <thead>
                    <tr className="border-b border-border text-muted-foreground">
                      <th className="py-2 pr-3">AIBC Pillar</th>
                      <th className="py-2 pr-3">What Teacher Validation Establishes</th>
                      <th className="py-2">Strict Boundary (Separate Evidence Needed)</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-border/70 text-muted-foreground">
                    <tr>
                      <td className="py-2 pr-3 font-semibold text-foreground">Domain Knowledge &amp; Curriculum Relevance</td>
                      <td className="py-2 pr-3">Criteria A, B, D, F, H verify textbook syllabus &amp; scientific equation alignment.</td>
                      <td className="py-2">Does not prove classroom score gains (`N &gt;= 30` Form A/B study needed).</td>
                    </tr>
                    <tr>
                      <td className="py-2 pr-3 font-semibold text-foreground">Educational Validity &amp; AI Reliability</td>
                      <td className="py-2 pr-3">Live-tested ratings evaluate AI Tutor explanations, adaptive choices &amp; PDF-to-3D missions.</td>
                      <td className="py-2">Qualitative educator review complements (never replaces) Khata Vision precision/recall.</td>
                    </tr>
                    <tr>
                      <td className="py-2 pr-3 font-semibold text-foreground">Human Oversight &amp; Responsible AI</td>
                      <td className="py-2 pr-3">Critical severity blocks approval; immutable `ISS-...` audit trail + independent re-validation.</td>
                      <td className="py-2">Full multi-school scale requires Console Firebase OAuth custom claims.</td>
                    </tr>
                  </tbody>
                </table>
              </CardContent>
            </Card>
          </TabsContent>
        </Tabs>
      </div>
    </PublicLayout>
  );
}
