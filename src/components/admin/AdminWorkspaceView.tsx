"use client";

import React, { useState, useEffect, Suspense } from "react";
import { useSearchParams } from "next/navigation";
import { useLanguage } from "@/lib/language-context";
import { NCTB_CLASSES, getSubjectsForClass, Subject } from "@/lib/curriculum-data";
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
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Select } from "@/components/ui/select";
import { PlusCircle, Users, Layers, Activity, ShieldCheck } from "lucide-react";

interface PlatformUserRow {
  id: string;
  name: string;
  handle: string;
  role: "Student" | "Teacher" | "Admin";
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
    id: "u2",
    name: "Master Rafiqul Islam",
    handle: "@rafiqul_physics",
    role: "Teacher",
    institution: "Motijheel Ideal School & College",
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
  const [activeTab, setActiveTab] = useState<string>(
    tabParam === "users" || tabParam === "telemetry" ? tabParam : "curriculum"
  );

  useEffect(() => {
    if (tabParam === "users" || tabParam === "telemetry") {
      setActiveTab(tabParam);
    }
  }, [tabParam]);

  const [selectedClass, setSelectedClass] = useState<number>(10);
  const [customChapters, setCustomChapters] = useState<
    Record<string, { id: string; title: string; num: number }[]>
  >({});
  const [addTargetSubject, setAddTargetSubject] = useState<Subject | null>(null);
  const [newChapterTitle, setNewChapterTitle] = useState("");

  const [users, setUsers] = useState<PlatformUserRow[]>(INITIAL_USERS);
  const [roleFilter, setRoleFilter] = useState<string>("All");

  const subjects = getSubjectsForClass(selectedClass);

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
        title={language === "bn" ? "অ্যাডমিন কন্ট্রোল ও সিলেবাস" : "System Administration"}
        description={
          language === "bn"
            ? "১ম থেকে ১২শ শ্রেণির সিলেবাস, ব্যবহারকারী এবং এআই সিস্টেম পরিচালনা করুন।"
            : "Manage NCTB Class 1-12 curriculum topics, user roles, and AI pipeline configuration."
        }
      />

      <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
        <StatCard
          label={language === "bn" ? "পাঠ্যক্রম স্তর" : "Curriculum Levels"}
          value={NCTB_CLASSES.length}
          icon={<Layers className="h-4 w-4" />}
          accent
        />
        <StatCard
          label={language === "bn" ? "সক্রিয় অ্যাকাউন্ট" : "Managed Accounts"}
          value={users.length}
          icon={<Users className="h-4 w-4" />}
        />
        <StatCard
          label={language === "bn" ? "এআই মডিউল" : "AI Tutor Modes"}
          value="5"
          icon={<Activity className="h-4 w-4" />}
        />
      </div>

      <Tabs value={activeTab} onValueChange={setActiveTab}>
        <TabsList>
          <TabsTrigger value="curriculum">{t("sidebar.admin_curriculum")}</TabsTrigger>
          <TabsTrigger value="users">{t("sidebar.admin_users")}</TabsTrigger>
          <TabsTrigger value="telemetry">{t("sidebar.admin_telemetry")}</TabsTrigger>
        </TabsList>

        <TabsContent value="curriculum" className="space-y-4">
          <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
            <h2 className="type-h2 text-foreground">
              {language === "bn" ? "শ্রেণি অনুযায়ী সিলেবাস" : "Curriculum by Grade Level"}
            </h2>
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
                      <span>{language === "bn" ? "অধ্যায় যোগ করুন" : "Add Chapter"}</span>
                    </Button>
                  </CardContent>
                </Card>
              );
            })}
          </div>
        </TabsContent>

        <TabsContent value="users" className="space-y-4">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <h2 className="type-h2 text-foreground">
              {language === "bn" ? "ব্যবহারকারী ও রোল নিয়ন্ত্রণ" : "User & Role Governance"}
            </h2>
            <div className="w-44">
              <Select value={roleFilter} onChange={(e) => setRoleFilter(e.target.value)}>
                <option value="All">All Roles</option>
                <option value="Student">Student</option>
                <option value="Teacher">Teacher</option>
                <option value="Admin">Admin</option>
              </Select>
            </div>
          </div>

          <DataTable columns={userColumns} data={filteredUsers} rowKey={(u) => u.id} />
        </TabsContent>

        <TabsContent value="telemetry" className="space-y-4">
          <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
            <Card>
              <CardContent className="p-5 space-y-2">
                <div className="flex items-center gap-2 font-semibold text-sm text-foreground">
                  <ShieldCheck className="h-4 w-4 text-primary" />
                  <span>Curriculum Grounding Guardrails</span>
                </div>
                <p className="text-xs text-muted-foreground leading-relaxed">
                  Tutor responses and escape missions align with NCTB subject chapters, OpenStax passages, and Khan Academy skill nodes. Formula puzzles and khata verification steps check numeric and symbolic invariants before granting unlocks.
                </p>
              </CardContent>
            </Card>
            <Card>
              <CardContent className="p-5 space-y-2">
                <div className="flex items-center gap-2 font-semibold text-sm text-foreground">
                  <Activity className="h-4 w-4 text-primary" />
                  <span>Active Model &amp; Assets Status</span>
                </div>
                <p className="text-xs text-muted-foreground leading-relaxed">
                  3 Mixamo rigged character models (`Soldier.glb`, `Xbot.glb`, `Michelle.glb`), 1 CC0 HDRI studio lighting map, and 5 local MCP server packages inside `mcp/`.
                </p>
              </CardContent>
            </Card>
          </div>
        </TabsContent>
      </Tabs>

      {/* Add Chapter Dialog */}
      <Dialog
        open={Boolean(addTargetSubject)}
        onOpenChange={(o) => !o && setAddTargetSubject(null)}
      >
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
    <AppShell
      allowedRoles={["admin"]}
      breadcrumbs={[{ label: t("sidebar.admin") }]}
    >
      <Suspense fallback={<div className="p-8 text-sm text-muted-foreground">Loading...</div>}>
        <AdminWorkspaceInner />
      </Suspense>
    </AppShell>
  );
}
