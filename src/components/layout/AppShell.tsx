"use client";

import React, { useState } from "react";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { useAuth, UserRole } from "@/lib/auth-context";
import { useLanguage } from "@/lib/language-context";
import { useTheme } from "@/lib/theme-context";
import { RouteGuard } from "@/components/auth/RouteGuard";
import {
  SidebarProvider,
  Sidebar,
  SidebarHeader,
  SidebarContent,
  SidebarFooter,
  SidebarGroup,
  SidebarGroupLabel,
  SidebarMenuButton,
  SidebarTrigger,
  useSidebar,
} from "@/components/ui/sidebar";
import { Breadcrumbs, BreadcrumbItem } from "@/components/shared/Breadcrumbs";
import { Avatar } from "@/components/ui/avatar";
import { Button } from "@/components/ui/button";
import { cn } from "@/lib/utils";
import {
  Compass,
  LayoutDashboard,
  Gamepad2,
  Users,
  Sparkles,
  BookOpen,
  TrendingUp,
  Shield,
  Package,
  Trophy,
  School,
  ClipboardCheck,
  FileCheck2,
  Layers,
  Activity,
  Coins,
  Bell,
  Globe,
  Sun,
  Moon,
  LogOut,
  ChevronDown,
  User as UserIcon,
  Home,
} from "lucide-react";

interface AppShellProps {
  allowedRoles: UserRole[];
  breadcrumbs?: BreadcrumbItem[];
  children: React.ReactNode;
}

function AppShellInner({
  breadcrumbs,
  children,
}: {
  breadcrumbs?: BreadcrumbItem[];
  children: React.ReactNode;
}) {
  const pathname = usePathname();
  const router = useRouter();
  const { user, logout } = useAuth();
  const { language, setLanguage, t } = useLanguage();
  const { theme, toggleTheme } = useTheme();
  const { collapsed } = useSidebar();

  const [notifOpen, setNotifOpen] = useState(false);
  const [profileOpen, setProfileOpen] = useState(false);

  const role = user?.role || "student";

  const studentGroups = [
    {
      label: t("sidebar.home"),
      items: [{ href: "/app", label: t("sidebar.dashboard"), icon: <LayoutDashboard className="h-4 w-4" /> }],
    },
    {
      label: t("sidebar.play"),
      items: [
        { href: "/app/arena", label: t("sidebar.arena"), icon: <Gamepad2 className="h-4 w-4" /> },
        { href: "/app/multiplayer", label: t("sidebar.multiplayer"), icon: <Users className="h-4 w-4" /> },
      ],
    },
    {
      label: t("sidebar.learn"),
      items: [
        { href: "/app/tutor", label: t("sidebar.tutor"), icon: <Sparkles className="h-4 w-4" /> },
        { href: "/app/practice", label: t("sidebar.practice"), icon: <BookOpen className="h-4 w-4" /> },
        { href: "/app/progress", label: t("sidebar.progress"), icon: <TrendingUp className="h-4 w-4" /> },
      ],
    },
    {
      label: t("sidebar.collection"),
      items: [
        { href: "/app/armory", label: t("sidebar.characters"), icon: <Shield className="h-4 w-4" /> },
        { href: "/app/inventory", label: t("sidebar.inventory"), icon: <Package className="h-4 w-4" /> },
      ],
    },
    {
      label: t("sidebar.community"),
      items: [{ href: "/app/leaderboard", label: t("sidebar.leaderboard"), icon: <Trophy className="h-4 w-4" /> }],
    },
  ];

  const teacherGroups = [
    {
      label: t("sidebar.teaching"),
      items: [
        { href: "/teacher", label: t("sidebar.teacher_overview"), icon: <School className="h-4 w-4" /> },
        { href: "/teacher?tab=batches", label: t("sidebar.teacher_batches"), icon: <Users className="h-4 w-4" /> },
        { href: "/teacher?tab=assignments", label: t("sidebar.teacher_assignments"), icon: <ClipboardCheck className="h-4 w-4" /> },
        { href: "/teacher?tab=reviews", label: t("sidebar.teacher_reviews"), icon: <FileCheck2 className="h-4 w-4" /> },
      ],
    },
  ];

  const adminGroups = [
    {
      label: t("sidebar.admin"),
      items: [
        { href: "/admin", label: t("sidebar.admin_curriculum"), icon: <Layers className="h-4 w-4" /> },
        { href: "/admin?tab=users", label: t("sidebar.admin_users"), icon: <Users className="h-4 w-4" /> },
        { href: "/admin?tab=telemetry", label: t("sidebar.admin_telemetry"), icon: <Activity className="h-4 w-4" /> },
      ],
    },
  ];

  const navGroups =
    role === "admin" ? adminGroups : role === "teacher" ? teacherGroups : studentGroups;

  const defaultBreadcrumbs: BreadcrumbItem[] = breadcrumbs || [
    {
      label:
        role === "admin"
          ? t("sidebar.admin")
          : role === "teacher"
          ? t("nav.institution_dashboard")
          : t("sidebar.dashboard"),
      href:
        role === "admin"
          ? "/admin"
          : role === "teacher"
          ? "/teacher"
          : "/app",
    },
  ];

  const handleSignOut = () => {
    setProfileOpen(false);
    logout();
    router.push("/");
  };

  return (
    <div className="flex min-h-screen w-full">
      {/* Role Sidebar */}
      <Sidebar>
        <SidebarHeader className={cn(collapsed ? "justify-center" : "justify-between")}>
          <Link href="/" className="flex items-center gap-2.5 min-w-0">
            <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg bg-primary/15 border border-primary/25 text-primary">
              <Compass className="h-4 w-4" />
            </span>
            {!collapsed && (
              <span className="truncate text-sm font-bold tracking-tight text-foreground">
                {t("nav.brand")}
              </span>
            )}
          </Link>
        </SidebarHeader>

        <SidebarContent>
          {navGroups.map((group) => (
            <SidebarGroup key={group.label}>
              <SidebarGroupLabel>{group.label}</SidebarGroupLabel>
              <div className="space-y-1">
                {group.items.map((item) => {
                  const baseHref = item.href.split("#")[0].split("?")[0];
                  const active =
                    baseHref === "/app"
                      ? pathname === "/app" && !item.href.includes("#")
                      : pathname === baseHref && !item.href.includes("#") && !item.href.includes("?");
                  return (
                    <SidebarMenuButton
                      key={item.href}
                      href={item.href}
                      active={active}
                      icon={item.icon}
                      label={item.label}
                    />
                  );
                })}
              </div>
            </SidebarGroup>
          ))}
        </SidebarContent>

        <SidebarFooter>
          <SidebarMenuButton
            href="/"
            icon={<Home className="h-4 w-4" />}
            label={language === "bn" ? "পাবলিক সাইট" : "Public site"}
          />
        </SidebarFooter>
      </Sidebar>

      {/* Main Content Area */}
      <div className="flex min-w-0 flex-1 flex-col">
        {/* Top App Bar */}
        <header className="sticky top-0 z-sticky flex h-14 items-center justify-between gap-3 border-b border-border bg-background/85 px-4 backdrop-blur-md sm:px-6">
          <div className="flex items-center gap-3 min-w-0">
            <SidebarTrigger />
            <Breadcrumbs items={defaultBreadcrumbs} className="hidden sm:flex" />
          </div>

          <div className="flex items-center gap-1.5 sm:gap-2 shrink-0">
            {/* Student Coin Balance */}
            {role === "student" && user && (
              <Link
                href="/app/armory"
                className="inline-flex items-center gap-1.5 rounded-full border border-border bg-card px-2.5 py-1 text-xs font-semibold text-foreground hover:border-primary/40 transition-colors"
                aria-label={`${user.goldCoins.toLocaleString()} ${t("ui.coins")}`}
              >
                <Coins className="h-3.5 w-3.5 text-amber-500" />
                <span>{user.goldCoins.toLocaleString()}</span>
              </Link>
            )}

            {/* Language Switch */}
            <Button
              type="button"
              variant="ghost"
              size="sm"
              onClick={() => setLanguage(language === "en" ? "bn" : "en")}
              className="gap-1.5 px-2.5 text-xs"
              aria-label={t("ui.switch_lang")}
            >
              <Globe className="h-3.5 w-3.5 text-primary" />
              <span className="hidden sm:inline">{language === "en" ? "বাংলা" : "EN"}</span>
            </Button>

            {/* Theme Switch */}
            <Button
              type="button"
              variant="ghost"
              size="icon"
              onClick={toggleTheme}
              aria-label={t("ui.switch_theme")}
            >
              {theme === "dark" ? (
                <Sun className="h-4 w-4 text-amber-400" />
              ) : (
                <Moon className="h-4 w-4" />
              )}
            </Button>

            {/* Notifications Popover */}
            <div className="relative">
              <Button
                type="button"
                variant="ghost"
                size="icon"
                onClick={() => {
                  setNotifOpen((v) => !v);
                  setProfileOpen(false);
                }}
                aria-label={t("ui.notifications")}
              >
                <Bell className="h-4 w-4" />
              </Button>
              {notifOpen && (
                <div className="absolute right-0 mt-2 w-64 rounded-xl border border-border bg-popover p-3 shadow-elevated z-drawer">
                  <div className="text-xs font-semibold text-foreground mb-1">
                    {t("ui.notifications")}
                  </div>
                  <p className="text-xs text-muted-foreground">{t("ui.no_notifications")}</p>
                </div>
              )}
            </div>

            {/* Profile Dropdown */}
            {user && (
              <div className="relative">
                <button
                  type="button"
                  onClick={() => {
                    setProfileOpen((v) => !v);
                    setNotifOpen(false);
                  }}
                  className="inline-flex items-center gap-2 rounded-full border border-border bg-card py-1 pl-1 pr-2.5 text-xs font-medium text-foreground hover:bg-muted transition-colors"
                  aria-expanded={profileOpen}
                >
                  <Avatar src={user.avatarUrl} name={user.fullName} size="sm" />
                  <span className="hidden sm:inline max-w-[110px] truncate">
                    @{user.username}
                  </span>
                  <ChevronDown className="h-3.5 w-3.5 text-muted-foreground" />
                </button>

                {profileOpen && (
                  <div className="absolute right-0 mt-2 w-56 rounded-xl border border-border bg-popover p-1.5 shadow-elevated z-drawer space-y-1">
                    <div className="px-2.5 py-2 border-b border-border/70">
                      <div className="text-xs font-semibold text-foreground truncate">
                        {user.fullName}
                      </div>
                      <div className="text-[11px] font-mono text-muted-foreground truncate">
                        @{user.username}
                      </div>
                    </div>
                    {role === "student" && (
                      <Link
                        href={`/app/profile/${user.username}`}
                        onClick={() => setProfileOpen(false)}
                        className="flex items-center gap-2 rounded-lg px-2.5 py-2 text-xs text-foreground hover:bg-muted transition-colors"
                      >
                        <UserIcon className="h-3.5 w-3.5 text-muted-foreground" />
                        <span>{t("sidebar.profile")}</span>
                      </Link>
                    )}
                    <button
                      type="button"
                      onClick={handleSignOut}
                      className="flex w-full items-center gap-2 rounded-lg px-2.5 py-2 text-xs text-destructive hover:bg-destructive/10 transition-colors"
                    >
                      <LogOut className="h-3.5 w-3.5" />
                      <span>{t("nav.logout")}</span>
                    </button>
                  </div>
                )}
              </div>
            )}
          </div>
        </header>

        {/* Scrollable Workspace */}
        <main className="flex-1 pb-20 md:pb-8">{children}</main>

        {/* Mobile Bottom Tab Bar (Student Role, 4 Primary Items) */}
        {role === "student" && (
          <nav
            aria-label="Mobile quick navigation"
            className="fixed bottom-0 inset-x-0 z-sticky flex md:hidden items-center justify-around border-t border-border bg-card/95 px-2 py-1.5 backdrop-blur-md"
          >
            {[
              { href: "/app", label: t("sidebar.home"), icon: <LayoutDashboard className="h-4 w-4" />, match: pathname === "/app" },
              { href: "/app/arena", label: t("sidebar.play"), icon: <Gamepad2 className="h-4 w-4" />, match: pathname.startsWith("/app/arena") || pathname.startsWith("/app/escape") || pathname.startsWith("/app/multiplayer") },
              { href: "/app/tutor", label: t("sidebar.learn"), icon: <Sparkles className="h-4 w-4" />, match: pathname.startsWith("/app/tutor") || pathname.startsWith("/app/practice") || pathname.startsWith("/app/progress") },
              { href: "/app/armory", label: t("sidebar.collection"), icon: <Shield className="h-4 w-4" />, match: pathname.startsWith("/app/armory") || pathname.startsWith("/app/inventory") },
            ].map((tab) => (
              <Link
                key={tab.href}
                href={tab.href}
                className={cn(
                  "flex flex-col items-center gap-0.5 rounded-lg px-3 py-1 text-[11px] font-medium transition-colors",
                  tab.match ? "text-primary" : "text-muted-foreground hover:text-foreground"
                )}
              >
                {tab.icon}
                <span>{tab.label}</span>
              </Link>
            ))}
          </nav>
        )}
      </div>
    </div>
  );
}

export function AppShell({ allowedRoles, breadcrumbs, children }: AppShellProps) {
  return (
    <RouteGuard allowedRoles={allowedRoles}>
      <SidebarProvider>
        <AppShellInner breadcrumbs={breadcrumbs}>{children}</AppShellInner>
      </SidebarProvider>
    </RouteGuard>
  );
}
