"use client";

import * as React from "react";
import Link from "next/link";
import { PanelLeft } from "lucide-react";
import { cn } from "@/lib/utils";
import { Sheet } from "@/components/ui/dialog";

interface SidebarContextType {
  collapsed: boolean;
  setCollapsed: (v: boolean) => void;
  mobileOpen: boolean;
  setMobileOpen: (v: boolean) => void;
}

const SidebarContext = React.createContext<SidebarContextType>({
  collapsed: false,
  setCollapsed: () => {},
  mobileOpen: false,
  setMobileOpen: () => {},
});

export function SidebarProvider({
  children,
  defaultCollapsed = false,
}: {
  children: React.ReactNode;
  defaultCollapsed?: boolean;
}) {
  const [collapsed, setCollapsed] = React.useState(defaultCollapsed);
  const [mobileOpen, setMobileOpen] = React.useState(false);

  return (
    <SidebarContext.Provider
      value={{ collapsed, setCollapsed, mobileOpen, setMobileOpen }}
    >
      <div className="flex min-h-screen w-full bg-background text-foreground">
        {children}
      </div>
    </SidebarContext.Provider>
  );
}

export function useSidebar() {
  return React.useContext(SidebarContext);
}

export function Sidebar({
  className,
  children,
}: {
  className?: string;
  children: React.ReactNode;
}) {
  const { collapsed, mobileOpen, setMobileOpen } = useSidebar();

  return (
    <>
      <aside
        className={cn(
          "hidden md:flex flex-col shrink-0 border-r border-border bg-card/70 backdrop-blur-sm transition-all duration-200 sticky top-0 h-screen z-sidebar",
          collapsed ? "w-[68px]" : "w-64",
          className
        )}
      >
        {children}
      </aside>

      <div className="md:hidden">
        <Sheet open={mobileOpen} onOpenChange={setMobileOpen} side="left">
          <div className="flex h-full flex-col pt-4">{children}</div>
        </Sheet>
      </div>
    </>
  );
}

export function SidebarHeader({
  className,
  ...props
}: React.HTMLAttributes<HTMLDivElement>) {
  return (
    <div
      className={cn("flex h-14 items-center border-b border-border px-3 shrink-0", className)}
      {...props}
    />
  );
}

export function SidebarContent({
  className,
  ...props
}: React.HTMLAttributes<HTMLDivElement>) {
  return (
    <div
      className={cn("flex-1 overflow-y-auto px-2.5 py-4 space-y-5", className)}
      {...props}
    />
  );
}

export function SidebarFooter({
  className,
  ...props
}: React.HTMLAttributes<HTMLDivElement>) {
  return (
    <div
      className={cn("border-t border-border p-3 shrink-0", className)}
      {...props}
    />
  );
}

export function SidebarGroup({
  className,
  ...props
}: React.HTMLAttributes<HTMLDivElement>) {
  return <div className={cn("space-y-1", className)} {...props} />;
}

export function SidebarGroupLabel({
  className,
  children,
}: {
  className?: string;
  children: React.ReactNode;
}) {
  const { collapsed } = useSidebar();
  if (collapsed) return <div className="my-2 border-t border-border/60" />;
  return (
    <div
      className={cn(
        "px-2.5 pb-1 text-[11px] font-semibold uppercase tracking-wider text-muted-foreground",
        className
      )}
    >
      {children}
    </div>
  );
}

export function SidebarMenuButton({
  href,
  active,
  icon,
  label,
  onClick,
}: {
  href: string;
  active?: boolean;
  icon: React.ReactNode;
  label: string;
  onClick?: () => void;
}) {
  const { collapsed, setMobileOpen } = useSidebar();

  return (
    <Link
      href={href}
      title={collapsed ? label : undefined}
      onClick={() => {
        setMobileOpen(false);
        onClick?.();
      }}
      className={cn(
        "flex items-center gap-3 rounded-lg px-2.5 py-2 text-sm font-medium transition-colors",
        collapsed && "justify-center px-2",
        active
          ? "bg-primary/15 text-primary border border-primary/25"
          : "text-muted-foreground hover:bg-muted hover:text-foreground"
      )}
    >
      <span className="shrink-0">{icon}</span>
      {!collapsed && <span className="truncate">{label}</span>}
    </Link>
  );
}

export function SidebarTrigger({
  className,
  ariaLabel = "Toggle navigation sidebar",
}: {
  className?: string;
  ariaLabel?: string;
}) {
  const { collapsed, setCollapsed, mobileOpen, setMobileOpen } = useSidebar();

  return (
    <>
      <button
        type="button"
        onClick={() => setCollapsed(!collapsed)}
        aria-label={ariaLabel}
        className={cn(
          "hidden md:inline-flex h-9 w-9 items-center justify-center rounded-lg border border-border bg-background text-muted-foreground hover:bg-muted hover:text-foreground transition-colors",
          className
        )}
      >
        <PanelLeft className="h-4 w-4" />
      </button>
      <button
        type="button"
        onClick={() => setMobileOpen(!mobileOpen)}
        aria-label={ariaLabel}
        className={cn(
          "inline-flex md:hidden h-9 w-9 items-center justify-center rounded-lg border border-border bg-background text-muted-foreground hover:bg-muted hover:text-foreground transition-colors",
          className
        )}
      >
        <PanelLeft className="h-4 w-4" />
      </button>
    </>
  );
}
