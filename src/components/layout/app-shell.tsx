"use client";

import { BrandMark } from "@/components/brand-mark";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Sheet, SheetContent, SheetHeader, SheetTitle, SheetTrigger } from "@/components/ui/sheet";
import { useDashboard } from "@/hooks/use-forms";
import { logoutUser } from "@/lib/api";
import { useAuthStore } from "@/store/useAuthStore";
import { cn } from "cn";
import {
  FileText,
  Layers,
  LayoutDashboard,
  LogOut,
  Menu,
  Moon,
  Settings,
  Sun,
} from "lucide-react";
import { useTheme } from "next-themes";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { useState, useSyncExternalStore } from "react";
import { toast } from "sonner";

const noopSubscribe = () => () => {};

const links = [
  { href: "/dashboard", label: "Dashboard", icon: LayoutDashboard },
  { href: "/workspace/templates", label: "Templates", icon: Layers },
  { href: "/settings", label: "Settings & Billing", icon: Settings },
];

function SidebarNavContent({ onNavigate }: { onNavigate?: () => void }) {
  const pathname = usePathname();
  const router = useRouter();
  const user = useAuthStore((s) => s.user);
  const { forms } = useDashboard();
  const recentForms = (forms.data ?? []).slice(0, 5);

  async function handleLogout() {
    await logoutUser();
    toast.success("Signed out");
    router.replace("/login");
  }

  const docsUsed = user?.usage?.documentsThisMonth ?? 0;
  const docsLimit = user?.usage?.documentsLimit ?? 25;
  const pct = Math.min(100, Math.round((docsUsed / Math.max(1, docsLimit)) * 100));

  return (
    <div className="flex h-full flex-col">
      <Link href="/dashboard" onClick={onNavigate} className="flex items-center gap-3 px-4 py-5">
        <BrandMark />
        <span className="min-w-0">
          <span className="block truncate text-sm font-semibold tracking-tight">Fillnova</span>
          <span className="block truncate text-xs text-muted-foreground">
            {user?.companyName || "Workspace"}
          </span>
        </span>
      </Link>

      <nav className="flex flex-1 flex-col gap-1 overflow-y-auto px-3">
        {links.map((link) => {
          const active = pathname === link.href || pathname.startsWith(`${link.href}/`);
          const Icon = link.icon;
          return (
            <Link
              key={link.href}
              href={link.href}
              onClick={onNavigate}
              className={cn(
                "flex items-center gap-2.5 rounded-lg px-3 py-2 text-sm text-muted-foreground transition-colors hover:bg-muted hover:text-foreground",
                active && "bg-primary/10 font-medium text-foreground",
              )}
            >
              <Icon className="size-4" />
              {link.label}
            </Link>
          );
        })}

        {recentForms.length > 0 ? (
          <>
            <p className="mt-6 px-3 text-[11px] font-medium tracking-wide text-muted-foreground uppercase">
              Recent forms
            </p>
            <div className="mt-1 flex flex-col gap-0.5">
              {recentForms.map((form) => {
                const active = pathname.startsWith(`/forms/${form.id}`);
                return (
                  <Link
                    key={form.id}
                    href={`/forms/${form.id}/edit`}
                    onClick={onNavigate}
                    className={cn(
                      "flex items-center gap-2 rounded-lg px-3 py-1.5 text-sm text-muted-foreground hover:bg-muted hover:text-foreground",
                      active && "bg-muted font-medium text-foreground",
                    )}
                  >
                    <FileText className="size-3.5 shrink-0" />
                    <span className="truncate">{form.name}</span>
                  </Link>
                );
              })}
            </div>
          </>
        ) : null}
      </nav>

      <div className="space-y-3 border-t border-border/60 p-3">
        <Link
          href="/settings?tab=billing"
          onClick={onNavigate}
          className="block rounded-xl border border-border/60 bg-muted/40 p-3 transition-colors hover:bg-muted/70"
        >
          <div className="flex items-center justify-between text-xs">
            <span className="font-medium capitalize">{user?.plan ?? "free"} plan</span>
            <Badge variant="secondary" className="text-[10px]">
              {docsUsed}/{docsLimit} docs
            </Badge>
          </div>
          <div className="mt-2 h-1.5 w-full overflow-hidden rounded-full bg-border">
            <div className="h-full rounded-full bg-primary transition-all" style={{ width: `${pct}%` }} />
          </div>
        </Link>

        <div className="flex items-center justify-between gap-2 px-1">
          <div className="min-w-0">
            <p className="truncate text-xs font-medium">{user?.name}</p>
            <p className="truncate text-[11px] text-muted-foreground">{user?.email}</p>
          </div>
          <Button variant="ghost" size="icon" aria-label="Sign out" onClick={() => void handleLogout()}>
            <LogOut className="size-4" />
          </Button>
        </div>

        <ThemeToggle />
      </div>
    </div>
  );
}

export function AppSidebar() {
  return (
    <aside className="hidden h-full w-64 shrink-0 flex-col border-r border-border/60 bg-sidebar/80 backdrop-blur-md md:flex">
      <SidebarNavContent />
    </aside>
  );
}

export function ThemeToggle({ compact = false }: { compact?: boolean }) {
  const { resolvedTheme, setTheme } = useTheme();
  const mounted = useSyncExternalStore(noopSubscribe, () => true, () => false);

  const dark = mounted && resolvedTheme === "dark";

  return (
    <Button
      variant="ghost"
      size={compact ? "icon" : "default"}
      className={compact ? undefined : "w-full justify-start"}
      aria-label={dark ? "Switch to light mode" : "Switch to dark mode"}
      onClick={() => setTheme(dark ? "light" : "dark")}
    >
      {mounted ? dark ? <Sun className="size-4" /> : <Moon className="size-4" /> : <span className="size-4" />}
      {compact ? null : mounted ? (dark ? "Light mode" : "Dark mode") : "Theme"}
    </Button>
  );
}

export function AppHeader() {
  const pathname = usePathname();
  const [mobileOpen, setMobileOpen] = useState(false);

  const pageTitle = pathname.startsWith("/dashboard")
    ? "Dashboard"
    : pathname.startsWith("/workspace/templates")
      ? "Template Library"
      : pathname.startsWith("/settings")
        ? "Settings & Billing"
        : pathname.includes("/submissions")
          ? "Submissions"
          : pathname.includes("/edit")
            ? "Form Builder"
            : "Workspace";

  return (
    <header className="sticky top-0 z-20 flex h-14 items-center justify-between gap-3 border-b border-border/60 bg-background/80 px-4 backdrop-blur-md md:px-6">
      <div className="flex items-center gap-2 md:hidden">
        <Sheet open={mobileOpen} onOpenChange={setMobileOpen}>
          <SheetTrigger asChild>
            <Button variant="ghost" size="icon" aria-label="Open workspace menu">
              <Menu className="size-5" />
            </Button>
          </SheetTrigger>
          <SheetContent side="left" className="w-64 p-0">
            <SheetHeader className="sr-only">
              <SheetTitle>Fillnova Navigation</SheetTitle>
            </SheetHeader>
            <SidebarNavContent onNavigate={() => setMobileOpen(false)} />
          </SheetContent>
        </Sheet>
        <span className="text-sm font-semibold">{pageTitle}</span>
      </div>

      <p className="hidden text-sm text-muted-foreground md:block">
        Documents from the answers people already give you.
      </p>

      <div className="flex items-center gap-2">
        <Button variant="outline" size="sm" asChild className="hidden sm:inline-flex">
          <Link href="/docs">Docs</Link>
        </Button>
        <div className="md:hidden">
          <ThemeToggle compact />
        </div>
      </div>
    </header>
  );
}
