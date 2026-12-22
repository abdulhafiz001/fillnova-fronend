import { SecurityShieldSvg } from "@/components/marketing/illustrations";
import { MarketingFooter, MarketingHeader } from "@/components/marketing/marketing-shell";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { buildMetadata } from "@/lib/seo";
import { ArrowRight } from "lucide-react";
import type { Metadata } from "next";
import Link from "next/link";

export const metadata: Metadata = buildMetadata({
  title: "About Fillnova",
  description:
    "Learn how Fillnova eliminates manual copy-paste document assembly for agencies, legal ops, HR teams, and founders with secure AI-powered form-to-document automation.",
  path: "/about",
});

export default function AboutPage() {
  return (
    <div className="flex min-h-screen flex-col">
      <MarketingHeader />
      <main className="mx-auto w-full max-w-4xl flex-1 px-4 py-16 sm:px-6">
        <Badge variant="secondary">About Fillnova</Badge>
        <h1 className="mt-4 text-3xl font-semibold tracking-tight sm:text-5xl">
          Built to eliminate manual document assembly forever
        </h1>
        <p className="mt-5 text-base leading-7 text-muted-foreground">
          Every day, agencies, legal teams, HR managers, and founders collect answers through a form—then spend twenty minutes copying those exact answers into a Word contract, exporting a PDF, chasing a signature, and emailing it back. Fillnova collapses that entire workflow into one link.
        </p>

        <div className="mt-10 grid gap-6 md:grid-cols-2">
          <Card className="border-border/60">
            <CardContent className="p-6">
              <h2 className="text-lg font-semibold">Crafted for real teams</h2>
              <p className="mt-2 text-sm leading-6 text-muted-foreground">
                Whether you upload an existing legal DOCX template or prompt Google Gemini AI to generate a packet from scratch, Fillnova keeps your formatting sharp, your data structured, and your respondents moving smoothly on mobile or desktop.
              </p>
            </CardContent>
          </Card>

          <Card className="border-border/60">
            <CardContent className="flex flex-col justify-between gap-4 p-6">
              <div>
                <h2 className="text-lg font-semibold">Security by default</h2>
                <p className="mt-2 text-sm leading-6 text-muted-foreground">
                  All files live on private disk storage, downloads require Sanctum authentication or short-lived signed URLs, and webhooks are SSRF-guarded and HMAC-SHA256 signed.
                </p>
              </div>
              <SecurityShieldSvg className="h-24 w-32" />
            </CardContent>
          </Card>
        </div>

        <div className="mt-12 flex flex-wrap gap-3">
          <Button size="lg" asChild>
            <Link href="/register">
              Create your workspace
              <ArrowRight className="size-4" />
            </Link>
          </Button>
          <Button size="lg" variant="outline" asChild>
            <Link href="/docs">Read the docs</Link>
          </Button>
        </div>
      </main>
      <MarketingFooter />
    </div>
  );
}
