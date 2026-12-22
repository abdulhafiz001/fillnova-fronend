import { BrandMark } from "@/components/brand-mark";
import { Button } from "@/components/ui/button";
import { ArrowRight } from "lucide-react";
import Link from "next/link";

export default function HomePage() {
  return (
    <div className="relative flex min-h-screen flex-col overflow-hidden">
      <div className="pointer-events-none absolute inset-0 bg-[radial-gradient(circle_at_top,oklch(0.541_0.281_293.009/0.18),transparent_42%)]" />
      <header className="relative z-10 flex items-center justify-between px-6 py-5">
        <div className="flex items-center gap-3">
          <BrandMark />
          <span className="text-sm font-semibold tracking-tight">Fillnova</span>
        </div>
        <Button variant="outline" asChild>
          <Link href="/dashboard">Open app</Link>
        </Button>
      </header>
      <main className="relative z-10 mx-auto flex w-full max-w-3xl flex-1 flex-col items-center justify-center px-6 pb-20 text-center">
        <BrandMark variant="lockup" />
        <h1 className="mt-8 max-w-xl text-4xl font-semibold tracking-tight text-balance sm:text-5xl">
          Forms in. Finished documents out.
        </h1>
        <p className="mt-4 max-w-lg text-base leading-7 text-muted-foreground">
          Build a form, drop in a PDF or DOCX with tokens like {"{{ client_full_name }}"}, and share one link. Every response comes back as a filled file.
        </p>
        <div className="mt-8 flex flex-col gap-3 sm:flex-row">
          <Button size="lg" asChild>
            <Link href="/dashboard">
              Go to dashboard
              <ArrowRight />
            </Link>
          </Button>
          <Button size="lg" variant="outline" asChild>
            <Link href="/f/client-onboarding">Try a public form</Link>
          </Button>
        </div>
      </main>
    </div>
  );
}
