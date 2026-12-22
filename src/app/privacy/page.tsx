import { MarketingFooter, MarketingHeader } from "@/components/marketing/marketing-shell";
import { buildMetadata } from "@/lib/seo";
import type { Metadata } from "next";

export const metadata: Metadata = buildMetadata({
  title: "Privacy Policy",
  description:
    "How Fillnova collects, secures, processes, and deletes workspace credentials, form schemas, uploaded templates, and generated PDF/DOCX documents.",
  path: "/privacy",
});

export default function PrivacyPage() {
  return (
    <div className="flex min-h-screen flex-col">
      <MarketingHeader />
      <main className="mx-auto w-full max-w-3xl flex-1 space-y-6 px-4 py-16 text-sm leading-7 text-muted-foreground sm:px-6">
        <h1 className="text-3xl font-semibold tracking-tight text-foreground">Privacy Policy</h1>
        <p className="text-xs">Last updated: December 2026</p>
        <section className="space-y-2">
          <h2 className="text-base font-semibold text-foreground">1. Data We Collect</h2>
          <p>
            Fillnova collects account credentials (name, email, hashed password), form schemas, uploaded templates, and respondent answers solely to generate requested PDF and DOCX documents on behalf of workspace owners.
          </p>
        </section>
        <section className="space-y-2">
          <h2 className="text-base font-semibold text-foreground">2. Storage &amp; Access Controls</h2>
          <p>
            Uploaded templates and generated documents are stored on private storage disks, isolated per workspace via Sanctum authorization policies. Public downloads are restricted to short-lived cryptographically signed URLs.
          </p>
        </section>
        <section className="space-y-2">
          <h2 className="text-base font-semibold text-foreground">3. AI Processing</h2>
          <p>
            When you explicitly invoke AI form or field generation, your prompt or template token labels are sent to the configured Google Gemini endpoint. Respondent submission payloads are never sent to AI models for training.
          </p>
        </section>
        <section className="space-y-2">
          <h2 className="text-base font-semibold text-foreground">4. Deletion &amp; Retention</h2>
          <p>
            Workspace owners may delete individual submissions or entire forms at any time, which permanently removes associated database records and generated files from disk.
          </p>
        </section>
      </main>
      <MarketingFooter />
    </div>
  );
}
