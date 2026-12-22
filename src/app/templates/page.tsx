import { MarketingFooter, MarketingHeader } from "@/components/marketing/marketing-shell";
import { TemplatesGallery } from "@/components/marketing/templates-gallery";
import { Badge } from "@/components/ui/badge";
import { buildMetadata } from "@/lib/seo";
import { Layers } from "lucide-react";
import type { Metadata } from "next";

export const metadata: Metadata = buildMetadata({
  title: "Document & Form Template Gallery",
  description:
    "Browse ready-to-launch NDA, employment offer, client onboarding, invoice, and lease agreement templates with pre-mapped DOCX placeholders and instant PDF output.",
  path: "/templates",
  keywords: [
    "NDA form template",
    "employment offer letter template",
    "client onboarding form",
    "DOCX template automation",
    "lease agreement generator",
  ],
});

export default function PublicTemplatesPage() {
  return (
    <div className="flex min-h-screen flex-col">
      <MarketingHeader />
      <main className="mx-auto w-full max-w-6xl flex-1 px-4 py-14 sm:px-6">
        <div className="max-w-2xl">
          <Badge variant="secondary" className="gap-1.5">
            <Layers className="size-3.5 text-primary" /> Ready-to-launch blueprints
          </Badge>
          <h1 className="mt-4 text-3xl font-semibold tracking-tight sm:text-4xl">Template Gallery</h1>
          <p className="mt-2 text-sm leading-6 text-muted-foreground sm:text-base">
            Every template ships with pre-built form fields, a matching DOCX file with {"{{ tokens }}"}, and instant PDF export. Clone one into your workspace in a single click.
          </p>
        </div>
        <TemplatesGallery />
      </main>
      <MarketingFooter />
    </div>
  );
}
