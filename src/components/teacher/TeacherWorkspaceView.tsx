"use client";

import React, { useState, useEffect, Suspense } from "react";
import { useSearchParams } from "next/navigation";
import { useLanguage } from "@/lib/language-context";
import { useAuth } from "@/lib/auth-context";
import { TEACHER_BATCHES } from "@/lib/curriculum-data";
import { AppShell } from "@/components/layout/AppShell";
import { PageHeader } from "@/components/shared/PageHeader";
import { StatCard } from "@/components/shared/StatCard";
import { DataTable, DataColumn } from "@/components/shared/DataTable";
import { EmptyState } from "@/components/shared/EmptyState";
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
import { Card, CardContent } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Select } from "@/components/ui/select";
import {
  PlusCircle,
  Download,
  Eye,
  Users,
  ClipboardCheck,
  TrendingUp,
  FileCheck2,
  School,
} from "lucide-react";

type BatchStudent = (typeof TEACHER_BATCHES)[number]["students"][number];

interface BatchRecord {
  id: string;
  name: string;
  joinCode: string;
  totalStudents: number;
  activeMissions: number;
  averageMastery: number;
  students: BatchStudent[];
}

interface MissionAssignment {
  id: string;
  chapterLabel: string;
  batchLabel: string;
  dueDate: string;
}

function TeacherWorkspaceInner() {
  const { language, t } = useLanguage();
  const { user } = useAuth();
  const searchParams = useSearchParams();
  const { toast } = useToast();

  const tabParam = searchParams.get("tab");
  const [activeTab, setActiveTab] = useState<string>(
    tabParam === "batches" || tabParam === "assignments" || tabParam === "reviews"
      ? tabParam
      : "overview"
  );

  useEffect(() => {
    if (tabParam === "batches" || tabParam === "assignments" || tabParam === "reviews") {
      setActiveTab(tabParam);
    }
  }, [tabParam]);

  const [batches, setBatches] = useState<BatchRecord[]>(TEACHER_BATCHES);
  const [activeBatchId, setActiveBatchId] = useState<string>(TEACHER_BATCHES[0].id);
  const [missions, setMissions] = useState<MissionAssignment[]>([
    {
      id: "mis-1",
      chapterLabel: "Physics: Motion & Kinematics (Ch 2)",
      batchLabel: "Class 10 Science - Section B",
      dueDate: "2026-12-20",
    },
  ]);

  const [showAssignModal, setShowAssignModal] = useState(false);
  const [assignChapter, setAssignChapter] = useState("Physics: Work, Power & Energy (Ch 4)");
  const [assignBatchId, setAssignBatchId] = useState(TEACHER_BATCHES[0].id);
  const [assignDue, setAssignDue] = useState("2026-12-28");

  const [showBatchModal, setShowBatchModal] = useState(false);
  const [newBatchName, setNewBatchName] = useState("");

  const [selectedKhata, setSelectedKhata] = useState<BatchStudent | null>(null);

  useEffect(() => {
    try {
      const saved = localStorage.getItem("l2s_teacher_missions");
      if (saved) {
        const parsed = JSON.parse(saved);
        if (Array.isArray(parsed) && parsed.length > 0) setMissions(parsed);
      }
    } catch {}
  }, []);

  const activeBatch = batches.find((b) => b.id === activeBatchId) || batches[0];

  const handleAssignSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const target = batches.find((b) => b.id === assignBatchId) || activeBatch;
    const created: MissionAssignment = {
      id: `mis-${Date.now()}`,
      chapterLabel: assignChapter,
      batchLabel: target.name,
      dueDate: assignDue,
    };
    const next = [created, ...missions];
    setMissions(next);
    localStorage.setItem("l2s_teacher_missions", JSON.stringify(next));
    setShowAssignModal(false);
    toast({
      title: language === "bn" ? "মিশন অ্যাসাইন সম্পন্ন" : "Mission assigned",
      description: `${created.chapterLabel} -> ${created.batchLabel}`,
      variant: "success",
    });
  };

  const handleCreateBatch = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newBatchName.trim()) return;
    const code = Math.random().toString(36).slice(2, 7).toUpperCase();
    const created: BatchRecord = {
      id: `batch-${Date.now()}`,
      name: newBatchName.trim(),
      joinCode: code,
      totalStudents: 0,
      activeMissions: 0,
      averageMastery: 0,
      students: [],
    };
    setBatches((prev) => [...prev, created]);
    setActiveBatchId(created.id);
    setNewBatchName("");
    setShowBatchModal(false);
    toast({
      title: language === "bn" ? "নতুন ব্যাচ তৈরি হয়েছে" : "Batch created",
      description: `Join code: ${code}`,
      variant: "success",
    });
  };

  const handleExportCSV = () => {
    const header = "Student,Handle,CompletedMissions,KhataScore,LastActive,Status\n";
    const rows = activeBatch.students
      .map(
        (s) =>
          `"${s.name}","${s.handle}",${s.completedMissions},${s.khataScore}%,"${s.lastActive}","${s.status}"`
      )
      .join("\n");
    const blob = new Blob([header + rows], { type: "text/csv;charset=utf-8;" });
    const url = URL.createObjectURL(blob);
    const link = document.createElement("a");
    link.href = url;
    link.setAttribute("download", `${activeBatch.joinCode.toLowerCase()}-progress.csv`);
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    URL.revokeObjectURL(url);

    toast({
      title: language === "bn" ? "সিএসভি ডাউনলোড সম্পন্ন" : "CSV exported",
      description: `${activeBatch.name} (${activeBatch.students.length} records)`,
      variant: "success",
    });
  };

  const columns: DataColumn<BatchStudent>[] = [
    {
      key: "name",
      header: language === "bn" ? "শিক্ষার্থী" : "Student",
      render: (s) => (
        <div>
          <div className="font-semibold text-foreground">{s.name}</div>
          <div className="text-[11px] font-mono text-muted-foreground">{s.handle}</div>
        </div>
      ),
    },
    {
      key: "missions",
      header: language === "bn" ? "মিশন" : "Missions",
      render: (s) => <span className="font-mono">{s.completedMissions}</span>,
    },
    {
      key: "score",
      header: language === "bn" ? "খাতা স্কোর" : "Khata Score",
      render: (s) => (
        <span className="font-mono font-semibold text-primary">{s.khataScore}%</span>
      ),
    },
    {
      key: "status",
      header: language === "bn" ? "অবস্থা" : "Status",
      render: (s) => (
        <Badge
          variant={
            s.status === "Submitted"
              ? "success"
              : s.status === "Pending Review"
              ? "warning"
              : "destructive"
          }
        >
          {s.status}
        </Badge>
      ),
    },
    {
      key: "inspect",
      header: language === "bn" ? "যাচাই" : "Action",
      align: "right",
      render: (s) => (
        <Button size="sm" variant="outline" onClick={() => setSelectedKhata(s)} className="gap-1.5">
          <Eye className="h-3.5 w-3.5 text-primary" />
          <span>{t("inst.view_khata")}</span>
        </Button>
      ),
    },
  ];

  return (
    <div className="mx-auto max-w-7xl px-4 py-6 sm:px-6 lg:px-8 space-y-6">
      <PageHeader
        badge={user?.institution || "Instructor"}
        title={user?.fullName || t("inst.title")}
        description={t("inst.subtitle")}
        actions={
          <>
            <Button variant="outline" onClick={() => setShowBatchModal(true)} className="gap-1.5">
              <School className="h-4 w-4 text-primary" />
              <span>{t("inst.create_batch")}</span>
            </Button>
            <Button variant="outline" onClick={handleExportCSV} className="gap-1.5">
              <Download className="h-4 w-4 text-primary" />
              <span>{t("inst.export_report")}</span>
            </Button>
            <Button onClick={() => setShowAssignModal(true)} className="gap-1.5">
              <PlusCircle className="h-4 w-4" />
              <span>{t("inst.assign_mission")}</span>
            </Button>
          </>
        }
      />

      {/* Key Teacher KPIs */}
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
        <StatCard
          label={t("inst.active_batches")}
          value={batches.length}
          icon={<Users className="h-4 w-4" />}
        />
        <StatCard
          label={language === "bn" ? "গড় দক্ষতা" : "Batch Average Mastery"}
          value={`${activeBatch.averageMastery}%`}
          icon={<TrendingUp className="h-4 w-4" />}
          accent
        />
        <StatCard
          label={language === "bn" ? "অ্যাসাইনকৃত মিশন" : "Assigned Missions"}
          value={missions.length}
          icon={<ClipboardCheck className="h-4 w-4" />}
        />
      </div>

      {/* Batch Switcher */}
      <div className="flex flex-wrap gap-2">
        {batches.map((b) => (
          <button
            key={b.id}
            type="button"
            onClick={() => setActiveBatchId(b.id)}
            className={`rounded-xl border px-4 py-2.5 text-left transition-colors ${
              b.id === activeBatch.id
                ? "border-primary bg-primary/10"
                : "border-border bg-card hover:bg-muted/50"
            }`}
          >
            <div className="text-xs font-semibold text-foreground">{b.name}</div>
            <div className="text-[11px] font-mono text-primary mt-0.5">
              Code: {b.joinCode} &middot; {b.totalStudents} Students
            </div>
          </button>
        ))}
      </div>

      <Tabs value={activeTab} onValueChange={setActiveTab}>
        <TabsList>
          <TabsTrigger value="overview">
            {language === "bn" ? "শিক্ষার্থী অগ্রগতি" : "Student Progress"}
          </TabsTrigger>
          <TabsTrigger value="batches">
            {language === "bn" ? "ব্যাচ তালিকা" : "Batches"}
          </TabsTrigger>
          <TabsTrigger value="assignments">
            {language === "bn" ? "মিশনসমূহ" : "Assignments"}
          </TabsTrigger>
          <TabsTrigger value="reviews">
            {language === "bn" ? "খাতা পর্যালোচনা" : "Khata Review"}
          </TabsTrigger>
        </TabsList>

        <TabsContent value="overview" className="space-y-4">
          <DataTable
            columns={columns}
            data={activeBatch.students}
            rowKey={(s) => s.id}
            emptyState={
              <EmptyState
                icon={<Users className="h-6 w-6" />}
                title={language === "bn" ? "এখনও কোনো শিক্ষার্থী নেই" : "No students in this batch yet"}
                description={
                  language === "bn"
                    ? `শিক্ষার্থীদের জয়েন কোড ${activeBatch.joinCode} শেয়ার করুন।`
                    : `Share join code ${activeBatch.joinCode} so students can enroll.`
                }
              />
            }
          />
        </TabsContent>

        <TabsContent value="batches">
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
            {batches.map((b) => (
              <Card key={b.id}>
                <CardContent className="p-5 flex items-center justify-between gap-4">
                  <div className="space-y-1">
                    <div className="text-sm font-semibold text-foreground">{b.name}</div>
                    <div className="text-xs font-mono text-primary">Join Code: {b.joinCode}</div>
                  </div>
                  <Badge variant="outline">{b.totalStudents} Students</Badge>
                </CardContent>
              </Card>
            ))}
          </div>
        </TabsContent>

        <TabsContent value="assignments" className="space-y-3">
          {missions.map((m) => (
            <Card key={m.id}>
              <CardContent className="p-4 flex flex-col sm:flex-row sm:items-center justify-between gap-2">
                <div>
                  <div className="text-sm font-semibold text-foreground">{m.chapterLabel}</div>
                  <div className="text-xs text-muted-foreground">{m.batchLabel}</div>
                </div>
                <Badge variant="outline" className="font-mono w-fit">
                  Due {m.dueDate}
                </Badge>
              </CardContent>
            </Card>
          ))}
        </TabsContent>

        <TabsContent value="reviews">
          <DataTable
            columns={columns}
            data={activeBatch.students}
            rowKey={(s) => s.id}
            emptyState={
              <EmptyState
                icon={<FileCheck2 className="h-6 w-6" />}
                title={language === "bn" ? "কোনো জমা পাওয়া যায়নি" : "No submissions to review"}
                description={
                  language === "bn"
                    ? "শিক্ষার্থীরা খাতা আপলোড করলে এখানে দেখা যাবে।"
                    : "Handwritten proof submissions for this batch will appear here."
                }
              />
            }
          />
        </TabsContent>
      </Tabs>

      {/* Khata Proof Inspection Dialog */}
      <Dialog open={Boolean(selectedKhata)} onOpenChange={(o) => !o && setSelectedKhata(null)}>
        {selectedKhata && (
          <DialogContent onClose={() => setSelectedKhata(null)}>
            <DialogHeader>
              <DialogTitle>
                {language === "bn" ? "খাতা সমাধান যাচাই" : "Khata Proof Review"}: {selectedKhata.name}
              </DialogTitle>
              <DialogDescription>
                {selectedKhata.handle} &middot; AI Verification Score: {selectedKhata.khataScore}%
              </DialogDescription>
            </DialogHeader>

            {/* Offline-safe local notebook proof preview SVG */}
            <div className="rounded-xl border border-border bg-muted/40 p-4 space-y-3">
              <div className="flex items-center justify-between text-xs text-muted-foreground font-mono">
                <span>NOTEBOOK SHEET #CH02</span>
                <Badge variant="success">OCR {selectedKhata.khataScore}%</Badge>
              </div>
              <div className="rounded-lg border border-border bg-card p-4 font-mono text-xs space-y-1.5 text-foreground">
                <div>1. Given: initial velocity u, acceleration a, time t</div>
                <div>2. Average velocity v_avg = (u + v) / 2</div>
                <div>3. Substituting v = u + at -&gt; s = ((u + u + at)/2) * t</div>
                <div className="text-primary font-semibold">4. Verified: s = ut + 0.5 a t^2</div>
              </div>
            </div>

            <DialogFooter>
              <Button onClick={() => setSelectedKhata(null)}>
                {t("ui.close")}
              </Button>
            </DialogFooter>
          </DialogContent>
        )}
      </Dialog>

      {/* Assign Mission Dialog */}
      <Dialog open={showAssignModal} onOpenChange={setShowAssignModal}>
        <DialogContent onClose={() => setShowAssignModal(false)}>
          <DialogHeader>
            <DialogTitle>{t("inst.assign_mission")}</DialogTitle>
            <DialogDescription>
              {language === "bn"
                ? "নির্বাচিত ব্যাচের ড্যাশবোর্ডে মিশনটি যুক্ত হবে।"
                : "Students in the selected batch will see this mission on their dashboard."}
            </DialogDescription>
          </DialogHeader>
          <form onSubmit={handleAssignSubmit} className="space-y-4">
            <FormField id="assign-ch" label={language === "bn" ? "অধ্যায়" : "Chapter"}>
              <Select
                id="assign-ch"
                value={assignChapter}
                onChange={(e) => setAssignChapter(e.target.value)}
              >
                <option value="Physics: Motion & Kinematics (Ch 2)">
                  Physics: Motion &amp; Kinematics (Ch 2)
                </option>
                <option value="Physics: Work, Power & Energy (Ch 4)">
                  Physics: Work, Power &amp; Energy (Ch 4)
                </option>
                <option value="Chemistry: Chemical Bonds (Ch 5)">
                  Chemistry: Chemical Bonds (Ch 5)
                </option>
                <option value="Higher Math: Exponentials (Ch 9)">
                  Higher Math: Exponentials (Ch 9)
                </option>
              </Select>
            </FormField>

            <FormField id="assign-batch" label={language === "bn" ? "ব্যাচ" : "Target Batch"}>
              <Select
                id="assign-batch"
                value={assignBatchId}
                onChange={(e) => setAssignBatchId(e.target.value)}
              >
                {batches.map((b) => (
                  <option key={b.id} value={b.id}>
                    {b.name} ({b.joinCode})
                  </option>
                ))}
              </Select>
            </FormField>

            <FormField id="assign-due" label={language === "bn" ? "শেষ তারিখ" : "Due Date"}>
              <Input
                id="assign-due"
                type="date"
                value={assignDue}
                onChange={(e) => setAssignDue(e.target.value)}
              />
            </FormField>

            <DialogFooter>
              <Button type="button" variant="outline" onClick={() => setShowAssignModal(false)}>
                {t("ui.close")}
              </Button>
              <Button type="submit">
                {language === "bn" ? "মিশন প্রকাশ করুন" : "Publish Mission"}
              </Button>
            </DialogFooter>
          </form>
        </DialogContent>
      </Dialog>

      {/* Create Batch Dialog */}
      <Dialog open={showBatchModal} onOpenChange={setShowBatchModal}>
        <DialogContent onClose={() => setShowBatchModal(false)}>
          <DialogHeader>
            <DialogTitle>{t("inst.create_batch")}</DialogTitle>
            <DialogDescription>
              {language === "bn"
                ? "ব্যাচ তৈরি হলে একটি স্বয়ংক্রিয় জয়েন কোড তৈরি হবে।"
                : "A unique join code will be generated automatically."}
            </DialogDescription>
          </DialogHeader>
          <form onSubmit={handleCreateBatch} className="space-y-4">
            <FormField id="batch-name" label={language === "bn" ? "ব্যাচের নাম" : "Batch Name"} required>
              <Input
                id="batch-name"
                value={newBatchName}
                onChange={(e) => setNewBatchName(e.target.value)}
                placeholder="Class 10 Higher Math - Evening"
              />
            </FormField>
            <DialogFooter>
              <Button type="button" variant="outline" onClick={() => setShowBatchModal(false)}>
                {t("ui.close")}
              </Button>
              <Button type="submit">{t("inst.create_batch")}</Button>
            </DialogFooter>
          </form>
        </DialogContent>
      </Dialog>
    </div>
  );
}

export function TeacherWorkspaceView() {
  const { t } = useLanguage();
  return (
    <AppShell
      allowedRoles={["teacher"]}
      breadcrumbs={[{ label: t("inst.title") }]}
    >
      <Suspense fallback={<div className="p-8 text-sm text-muted-foreground">Loading...</div>}>
        <TeacherWorkspaceInner />
      </Suspense>
    </AppShell>
  );
}
