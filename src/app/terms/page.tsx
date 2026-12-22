import { MarketingFooter, MarketingHeader } from "@/components/marketing/marketing-shell";
import { buildMetadata } from "@/lib/seo";
import type { Metadata } from "next";

export const metadata: Metadata = buildMetadata({
  title: "Terms of Service",
  description:
    "Fillnova workspace terms of service, acceptable use rules, subscription quotas, and document template guidelines.",
  path: "/terms",
});

export default function TermsPage() {
  return (
    <div className="flex min-h-screen flex-col">
      <MarketingHeader />
      <main className="mx-auto w-full max-w-3xl flex-1 space-y-6 px-4 py-16 text-sm leading-7 text-muted-foreground sm:px-6">
        <h1 className="text-3xl font-semibold tracking-tight text-foreground">Terms of Service</h1>
        <p className="text-xs">Last updated: December 2026</p>
        <section className="space-y-2">
          <h2 className="text-base font-semibold text-foreground">1. Workspace Accounts</h2>
          <p>
            You are responsible for maintaining the confidentiality of your Fillnova login credentials and all forms, templates, and webhooks published under your workspace.
          </p>
        </section>
        <section className="space-y-2">
          <h2 className="text-base font-semibold text-foreground">2. Acceptable Use</h2>
          <p>
            You agree not to upload malicious archives, abuse public submission endpoints, target internal networks via webhooks, or collect sensitive regulated data without appropriate legal basis and notice to respondents.
          </p>
        </section>
        <section className="space-y-2">
          <h2 className="text-base font-semibold text-foreground">3. Plans &amp; Quotas</h2>
          <p>
            Monthly document counts, form limits, storage allowances, and AI credits follow the active plan tier shown in Settings &amp; Billing. Paid subscriptions renew automatically until canceled.
          </p>
        </section>
        <section className="space-y-2">
          <h2 className="text-base font-semibold text-foreground">4. Document Templates</h2>
          <p>
            Starter templates and AI-generated drafts are provided for convenience and do not constitute formal legal advice. Always have legal counsel review binding contracts for your jurisdiction.
          </p>
        </section>
      </main>
      <MarketingFooter />
    </div>
  );
}
