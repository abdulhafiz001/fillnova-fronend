"use client";

import { BrandMark } from "@/components/brand-mark";
import { Button } from "@/components/ui/button";
import { Sheet, SheetContent, SheetHeader, SheetTitle, SheetTrigger } from "@/components/ui/sheet";
import { getStoredToken, useAuthStore } from "@/store/useAuthStore";
import { ArrowRight, Menu, Moon, Sun } from "lucide-react";
import { useTheme } from "next-themes";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { useState, useSyncExternalStore } from "react";

const noopSubscribe = () => () => {};

const navItems = [
  { href: "/templates", label: "Templates" },
  { href: "/pricing", label: "Pricing" },
  { href: "/docs", label: "Docs" },
  { href: "/about", label: "About" },
];

export function MarketingHeader() {
  const pathname = usePathname();
  const { resolvedTheme, setTheme } = useTheme();
  const mounted = useSyncExternalStore(noopSubscribe, () => true, () => false);
  const [open, setOpen] = useState(false);
  const user = useAuthStore((s) => s.user);
  const hasToken = useSyncExternalStore(noopSubscribe, () => Boolean(getStoredToken()), () => false);

  const isSignedIn = Boolean(user || hasToken);
  const dark = mounted && resolvedTheme === "dark";

  return (
    <header className="sticky top-0 z-40 border-b border-border/60 bg-background/80 backdrop-blur-md">
      <div className="mx-auto flex h-16 max-w-6xl items-center justify-between gap-4 px-4 sm:px-6">
        <Link href="/" className="flex items-center gap-2.5">
          <BrandMark />
          <span className="text-base font-semibold tracking-tight">Fillnova</span>
        </Link>

        <nav className="hidden items-center gap-1 md:flex" aria-label="Main navigation">
          {navItems.map((item) => {
            const active = pathname === item.href;
            return (
              <Link
                key={item.href}
                href={item.href}
                className={`rounded-lg px-3 py-2 text-sm transition-colors ${
                  active
                    ? "bg-primary/10 font-medium text-foreground"
                    : "text-muted-foreground hover:bg-muted hover:text-foreground"
                }`}
              >
                {item.label}
              </Link>
            );
          })}
        </nav>

        <div className="hidden items-center gap-2 md:flex">
          <Button
            variant="ghost"
            size="icon"
            aria-label="Toggle theme"
            onClick={() => setTheme(dark ? "light" : "dark")}
          >
            {mounted ? dark ? <Sun className="size-4" /> : <Moon className="size-4" /> : <span className="size-4" />}
          </Button>
          {isSignedIn ? (
            <Button asChild>
              <Link href="/dashboard">
                Open Dashboard
                <ArrowRight className="size-4" />
              </Link>
            </Button>
          ) : (
            <>
              <Button variant="ghost" asChild>
                <Link href="/login">Sign in</Link>
              </Button>
              <Button asChild>
                <Link href="/register">
                  Start free
                  <ArrowRight className="size-4" />
                </Link>
              </Button>
            </>
          )}
        </div>

        <div className="flex items-center gap-1 md:hidden">
          <Button
            variant="ghost"
            size="icon"
            aria-label="Toggle theme"
            onClick={() => setTheme(dark ? "light" : "dark")}
          >
            {mounted ? dark ? <Sun className="size-4" /> : <Moon className="size-4" /> : <span className="size-4" />}
          </Button>
          <Sheet open={open} onOpenChange={setOpen}>
            <SheetTrigger asChild>
              <Button variant="ghost" size="icon" aria-label="Open menu">
                <Menu className="size-5" />
              </Button>
            </SheetTrigger>
            <SheetContent side="right" className="w-72">
              <SheetHeader>
                <SheetTitle className="flex items-center gap-2.5 text-left">
                  <BrandMark />
                  <span>Fillnova</span>
                </SheetTitle>
              </SheetHeader>
              <nav className="mt-6 flex flex-col gap-1">
                {navItems.map((item) => (
                  <Link
                    key={item.href}
                    href={item.href}
                    onClick={() => setOpen(false)}
                    className="rounded-lg px-3 py-2.5 text-sm font-medium text-muted-foreground hover:bg-muted hover:text-foreground"
                  >
                    {item.label}
                  </Link>
                ))}
                <div className="mt-4 flex flex-col gap-2 border-t border-border/60 pt-4">
                  {isSignedIn ? (
                    <Button asChild onClick={() => setOpen(false)}>
                      <Link href="/dashboard">Open Dashboard</Link>
                    </Button>
                  ) : (
                    <>
                      <Button variant="outline" asChild onClick={() => setOpen(false)}>
                        <Link href="/login">Sign in</Link>
                      </Button>
                      <Button asChild onClick={() => setOpen(false)}>
                        <Link href="/register">Start free</Link>
                      </Button>
                    </>
                  )}
                </div>
              </nav>
            </SheetContent>
          </Sheet>
        </div>
      </div>
    </header>
  );
}

export function MarketingFooter() {
  return (
    <footer className="border-t border-border/60 bg-muted/20">
      <div className="mx-auto max-w-6xl px-4 py-14 sm:px-6">
        <div className="grid gap-10 sm:grid-cols-2 lg:grid-cols-5">
          <div className="lg:col-span-2">
            <Link href="/" className="flex items-center gap-2.5">
              <BrandMark />
              <span className="text-base font-semibold tracking-tight">Fillnova</span>
            </Link>
            <p className="mt-3 max-w-xs text-sm leading-6 text-muted-foreground">
              Turn every web form response into a signed, print-ready DOCX or PDF document automatically—with Gemini AI, webhooks, and zero manual copy-pasting.
            </p>
            <p className="mt-4 text-xs text-muted-foreground">
              Built for agencies, legal ops, HR teams, and modern SaaS workflows.
            </p>
          </div>

          <div>
            <p className="text-xs font-semibold tracking-wider text-foreground uppercase">Product</p>
            <ul className="mt-3 space-y-2.5 text-sm text-muted-foreground">
              <li><Link href="/templates" className="hover:text-foreground">Template Gallery</Link></li>
              <li><Link href="/pricing" className="hover:text-foreground">Pricing</Link></li>
              <li><Link href="/f/client-onboarding" className="hover:text-foreground">Live Form Demo</Link></li>
              <li><Link href="/docs" className="hover:text-foreground">Documentation</Link></li>
            </ul>
          </div>

          <div>
            <p className="text-xs font-semibold tracking-wider text-foreground uppercase">Company</p>
            <ul className="mt-3 space-y-2.5 text-sm text-muted-foreground">
              <li><Link href="/about" className="hover:text-foreground">About Fillnova</Link></li>
              <li><Link href="/register" className="hover:text-foreground">Create Account</Link></li>
              <li><Link href="/login" className="hover:text-foreground">Workspace Login</Link></li>
            </ul>
          </div>

          <div>
            <p className="text-xs font-semibold tracking-wider text-foreground uppercase">Legal & Security</p>
            <ul className="mt-3 space-y-2.5 text-sm text-muted-foreground">
              <li><Link href="/privacy" className="hover:text-foreground">Privacy Policy</Link></li>
              <li><Link href="/terms" className="hover:text-foreground">Terms of Service</Link></li>
              <li><Link href="/docs#security" className="hover:text-foreground">Webhook & File Security</Link></li>
            </ul>
          </div>
        </div>

        <div className="mt-12 flex flex-col items-center justify-between gap-4 border-t border-border/60 pt-6 text-xs text-muted-foreground sm:flex-row">
          <p>&copy; {new Date().getFullYear()} Fillnova Inc. All rights reserved.</p>
          <p>Signed URLs · HMAC-SHA256 Webhooks · Private Document Storage</p>
        </div>
      </div>
    </footer>
  );
}
