import { MarketingFooter, MarketingHeader } from "@/components/marketing/marketing-shell";
import { Badge } from "@/components/ui/badge";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { buildMetadata } from "@/lib/seo";
import type { Metadata } from "next";

export const metadata: Metadata = buildMetadata({
  title: "Documentation & Quickstart Guide",
  description:
    "Learn Fillnova DOCX placeholder token syntax, iframe form embedding (?embed=1), and HMAC-SHA256 webhook signature verification.",
  path: "/docs",
  keywords: [
    "Fillnova documentation",
    "DOCX template placeholder syntax",
    "embed form iframe",
    "HMAC-SHA256 webhook verification",
  ],
});

export default function DocsPage() {
  return (
    <div className="flex min-h-screen flex-col">
      <MarketingHeader />
      <main className="mx-auto w-full max-w-4xl flex-1 space-y-8 px-4 py-16 sm:px-6">
        <div>
          <Badge variant="secondary">Documentation</Badge>
          <h1 className="mt-4 text-3xl font-semibold tracking-tight sm:text-4xl">Fillnova Quickstart Guide</h1>
          <p className="mt-2 text-sm leading-6 text-muted-foreground sm:text-base">
            Everything you need to author templates, embed forms, and verify signed webhooks.
          </p>
        </div>

        <Card className="border-border/60">
          <CardHeader>
            <CardTitle>1. Template Token Syntax</CardTitle>
          </CardHeader>
          <CardContent className="space-y-3 text-sm leading-6 text-muted-foreground">
            <p>
              Place double-brace snake_case tokens anywhere in your <code>.docx</code> body, header, or footer (or selectable PDF text):
            </p>
            <pre className="overflow-x-auto rounded-lg bg-muted p-4 font-mono text-xs text-foreground">
{`This Agreement is entered into on {{ effective_date }} between
{{ disclosing_party }} and {{ receiving_party }} ({{ client_email }}).

Authorized Signature: {{ client_signature }}`}
            </pre>
            <p>
              When a field has type <code>signature</code>, Fillnova embeds the respondent&apos;s PNG signature directly at that placeholder in both DOCX and PDF output.
            </p>
          </CardContent>
        </Card>

        <Card className="border-border/60">
          <CardHeader>
            <CardTitle>2. Embedding a Public Form</CardTitle>
          </CardHeader>
          <CardContent className="space-y-3 text-sm leading-6 text-muted-foreground">
            <p>Append <code>?embed=1</code> to any active public form URL to render a compact, borderless iframe view:</p>
            <pre className="overflow-x-auto rounded-lg bg-muted p-4 font-mono text-xs text-foreground">
{`<iframe
  src="https://your-domain.com/f/client-onboarding?embed=1"
  width="100%"
  height="680"
  style="border: 0; border-radius: 16px;"
></iframe>`}
            </pre>
          </CardContent>
        </Card>

        <Card id="security" className="border-border/60">
          <CardHeader>
            <CardTitle>3. Verifying Webhook Signatures (HMAC-SHA256)</CardTitle>
          </CardHeader>
          <CardContent className="space-y-3 text-sm leading-6 text-muted-foreground">
            <p>
              Every outgoing webhook includes an <code>X-Fillnova-Signature</code> header formatted as <code>sha256=&lt;hex&gt;</code>. Verify the raw request body using your workspace webhook signing secret before trusting the payload:
            </p>
            <pre className="overflow-x-auto rounded-lg bg-muted p-4 font-mono text-xs text-foreground">
{`const crypto = require("crypto");
const expected = "sha256=" + crypto
  .createHmac("sha256", process.env.WEBHOOK_SIGNING_SECRET)
  .update(rawBody)
  .digest("hex");

const isValid = crypto.timingSafeEqual(
  Buffer.from(req.headers["x-fillnova-signature"]),
  Buffer.from(expected)
);`}
            </pre>
            <p>
              For SSRF protection, Fillnova blocks webhooks targeting private IP ranges, loopback addresses, and internal hostnames.
            </p>
          </CardContent>
        </Card>
      </main>
      <MarketingFooter />
    </div>
  );
}
