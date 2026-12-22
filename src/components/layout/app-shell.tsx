"use client";

import { BrandMark } from "@/components/brand-mark";
import { Button } from "@/components/ui/button";
import { cn } from "cn";
import { FileText, LayoutDashboard, Moon, Sun } from "lucide-react";
import { useTheme } from "next-themes";
import Link from "next/link";
import { usePathname } from "next/navigation";

const links = [
  { href: "/dashboard", label: "Dashboard", icon: LayoutDashboard },
];

export function AppSidebar() {
  const pathname = usePathname();

  return (
    <aside className="sticky top-0 hidden h-screen w-64 shrink-0 flex-col border-r border-border/60 bg-sidebar/80 backdrop-blur-md md:flex">
      <Link href="/dashboard" className="flex items-center gap-3 px-4 py-5">
        <BrandMark />
        <span>
          <span className="block text-sm font-semibold tracking-tight">Fillnova</span>
          <span className="block text-xs text-muted-foreground">Form to document</span>
        </span>
      </Link>
      <nav className="flex flex-1 flex-col gap-1 px-3">
        {links.map((link) => {
          const active = pathname === link.href || pathname.startsWith(`${link.href}/`);
          const Icon = link.icon;
          return (
            <Link
              key={link.href}
              href={link.href}
              className={cn(
                "flex items-center gap-2 rounded-lg px-3 py-2 text-sm text-muted-foreground transition-colors hover:bg-muted hover:text-foreground",
                active && "bg-primary/10 text-foreground",
              )}
            >
              <Icon className="size-4" />
              {link.label}
            </Link>
          );
        })}
        <p className="mt-6 px-3 text-[11px] font-medium tracking-wide text-muted-foreground uppercase">
          Workspace
        </p>
        <Link
          href="/forms/frm_onboarding/edit"
          className="flex items-center gap-2 rounded-lg px-3 py-2 text-sm text-muted-foreground hover:bg-muted hover:text-foreground"
        >
          <FileText className="size-4" />
          Client onboarding
        </Link>
      </nav>
      <div className="border-t border-border/60 p-3">
        <ThemeToggle />
      </div>
    </aside>
  );
}

export function ThemeToggle({ compact = false }: { compact?: boolean }) {
  const { resolvedTheme, setTheme } = useTheme();
  const dark = resolvedTheme === "dark";

  return (
    <Button
      variant="ghost"
      size={compact ? "icon" : "default"}
      className={compact ? undefined : "w-full justify-start"}
      aria-label={dark ? "Switch to light mode" : "Switch to dark mode"}
      onClick={() => setTheme(dark ? "light" : "dark")}
    >
      {dark ? <Sun /> : <Moon />}
      {compact ? null : dark ? "Light mode" : "Dark mode"}
    </Button>
  );
}

export function AppHeader() {
  const pathname = usePathname();
  const formMatch = pathname.match(/^\/forms\/([^/]+)/);

  return (
    <header className="sticky top-0 z-20 flex h-14 items-center justify-between gap-3 border-b border-border/60 bg-background/70 px-4 backdrop-blur-md md:px-6">
      <nav className="flex items-center gap-3 text-sm md:hidden">
        <Link href="/dashboard" className={cn("text-muted-foreground", pathname.startsWith("/dashboard") && "text-foreground")}>
          Dashboard
        </Link>
        {formMatch ? (
          <Link
            href={`/forms/${formMatch[1]}/edit`}
            className={cn("text-muted-foreground", pathname.includes("/edit") && "text-foreground")}
          >
            Builder
          </Link>
        ) : null}
      </nav>
      <p className="hidden text-sm text-muted-foreground md:block">
        Documents from the answers people already give you.
      </p>
      <div className="md:hidden">
        <ThemeToggle compact />
      </div>
    </header>
  );
}
