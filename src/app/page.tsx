import {
  AiSparkSvg,
  HeroWorkflowSvg,
  SecurityShieldSvg,
} from "@/components/marketing/illustrations";
import { InteractiveDemo } from "@/components/marketing/interactive-demo";
import { MarketingFooter, MarketingHeader } from "@/components/marketing/marketing-shell";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { SITE_DESCRIPTION, SITE_NAME, SITE_TAGLINE, SITE_URL } from "@/lib/seo";
import {
  ArrowRight,
  Check,
  FileArchive,
  FileCheck2,
  FileSignature,
  Lock,
  Mail,
  Sparkles,
  Upload,
  Webhook,
  Zap,
} from "lucide-react";
import type { Metadata } from "next";
import Link from "next/link";

export const metadata: Metadata = {
  title: `${SITE_NAME} — ${SITE_TAGLINE}`,
  description: SITE_DESCRIPTION,
  alternates: { canonical: SITE_URL },
};

const steps = [
  {
    number: "01",
    title: "Upload a DOCX/PDF or describe it to Gemini AI",
    description:
      "Drop in any template containing {{ placeholders }} or ask Fillnova AI to draft both the form and matching Word template in seconds.",
    icon: Upload,
  },
  {
    number: "02",
    title: "Bind tokens, brand the form, and publish",
    description:
      "Map every token visually, add e-signature capture, upload your company logo, and share one clean link or iframe embed.",
    icon: FileSignature,
  },
  {
    number: "03",
    title: "Finished PDFs & DOCX files delivered automatically",
    description:
      "Every response produces a verified file—available via signed download link, emailed attachment, batch ZIP, or HMAC-signed webhook.",
    icon: FileCheck2,
  },
];

const faqs = [
  {
    q: "How do placeholders work in my existing Word or PDF files?",
    a: "Add double curly braces like {{ client_full_name }} or {{ client_signature }} anywhere in your DOCX body, header, or footer. Fillnova extracts every token automatically and binds it to your form fields.",
  },
  {
    q: "Can respondents download a real PDF or DOCX immediately?",
    a: "Yes. Every submission generates a real filled DOCX (via PhpWord) or print-ready A4 PDF (via DomPDF) with embedded signatures and serves it through a 24-hour signed URL.",
  },
  {
    q: "How does Fillnova use Google Gemini AI?",
    a: "Describe the document you need—like a Contractor NDA or Employment Offer—and Gemini generates structured form fields plus a matching, pre-mapped DOCX template. You can also auto-generate fields from any uploaded template.",
  },
  {
    q: "Is document storage and webhook delivery secure?",
    a: "Every workspace is isolated behind Sanctum authentication and ownership policies, documents live on private storage behind signed URLs, public forms enforce rate limits and schema validation, and webhooks are SSRF-protected and HMAC-SHA256 signed.",
  },
];

export default function HomePage() {
  const structuredData = [
    {
      "@context": "https://schema.org",
      "@type": "Organization",
      name: SITE_NAME,
      url: SITE_URL,
      logo: `${SITE_URL}/images/fillnova-icon.png`,
    },
    {
      "@context": "https://schema.org",
      "@type": "WebSite",
      name: SITE_NAME,
      url: SITE_URL,
      description: SITE_DESCRIPTION,
    },
    {
      "@context": "https://schema.org",
      "@type": "SoftwareApplication",
      name: SITE_NAME,
      applicationCategory: "BusinessApplication",
      operatingSystem: "Web",
      url: SITE_URL,
      description: SITE_DESCRIPTION,
      offers: {
        "@type": "AggregateOffer",
        lowPrice: "0",
        highPrice: "79",
        priceCurrency: "USD",
        offerCount: "3",
      },
      featureList: [
        "Google Gemini AI form and DOCX template generation",
        "Visual {{ placeholder }} token mapping",
        "Native touch and mouse e-signature capture",
        "Real DOCX and print-ready A4 PDF output",
        "HMAC-SHA256 signed webhooks and email delivery",
        "Batch ZIP and CSV export",
      ],
    },
    {
      "@context": "https://schema.org",
      "@type": "FAQPage",
      mainEntity: faqs.map((item) => ({
        "@type": "Question",
        name: item.q,
        acceptedAnswer: {
          "@type": "Answer",
          text: item.a,
        },
      })),
    },
  ];

  return (
    <div className="flex min-h-screen flex-col">
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(structuredData) }}
      />
      <MarketingHeader />

      <main className="flex-1">
        {/* Hero */}
        <section className="relative overflow-hidden border-b border-border/60">
          <div className="pointer-events-none absolute inset-0 bg-[radial-gradient(ellipse_at_top,oklch(0.541_0.281_293.009/0.16),transparent_58%)]" />
          <div className="relative mx-auto max-w-6xl px-4 py-16 sm:px-6 lg:py-24">
            <div className="grid items-center gap-12 lg:grid-cols-[minmax(0,1fr)_minmax(0,1.08fr)]">
              <div className="text-center lg:text-left">
                <Badge variant="secondary" className="gap-1.5 px-3 py-1 text-xs">
                  <Sparkles className="size-3.5 text-primary" />
                  Powered by Google Gemini AI &middot; Real DOCX + PDF Engine
                </Badge>
                <h1 className="mt-5 text-4xl font-semibold tracking-tight text-balance sm:text-5xl lg:text-[3.25rem] lg:leading-[1.1]">
                  Forms in. Signed, finished documents out.
                </h1>
                <p className="mt-5 max-w-xl text-base leading-7 text-muted-foreground mx-auto lg:mx-0">
                  Turn client intake, NDAs, offers, and onboarding forms into polished PDF and Word documents automatically. Upload a template or generate one with AI, share one link, and ship finished files in seconds.
                </p>

                <div className="mt-8 flex flex-col justify-center gap-3 sm:flex-row lg:justify-start">
                  <Button size="lg" asChild>
                    <Link href="/register">
                      Start free — no card required
                      <ArrowRight className="size-4" />
                    </Link>
                  </Button>
                  <Button size="lg" variant="outline" asChild>
                    <Link href="/f/client-onboarding">Try live public form</Link>
                  </Button>
                </div>

                <div className="mt-7 flex flex-wrap items-center justify-center gap-x-6 gap-y-2 text-xs text-muted-foreground lg:justify-start">
                  <span className="inline-flex items-center gap-1.5">
                    <Check className="size-3.5 text-primary" /> Free plan includes 25 docs/mo
                  </span>
                  <span className="inline-flex items-center gap-1.5">
                    <Check className="size-3.5 text-primary" /> E-signatures built in
                  </span>
                  <span className="inline-flex items-center gap-1.5">
                    <Check className="size-3.5 text-primary" /> 6 ready-to-launch templates
                  </span>
                </div>
              </div>

              <div className="mx-auto w-full max-w-xl lg:max-w-none">
                <HeroWorkflowSvg className="h-auto w-full" />
              </div>
            </div>
          </div>
        </section>

        {/* Built for teams strip */}
        <section className="border-b border-border/60 bg-muted/25">
          <div className="mx-auto flex max-w-6xl flex-wrap items-center justify-between gap-4 px-4 py-6 text-xs font-medium tracking-wider text-muted-foreground uppercase sm:px-6">
            <span>Built for high-output teams:</span>
            <div className="flex flex-wrap gap-x-8 gap-y-2 text-foreground/70">
              <span>Agencies &amp; Studios</span>
              <span>Legal Ops</span>
              <span>People &amp; HR</span>
              <span>Real Estate</span>
              <span>Consultancies</span>
            </div>
          </div>
        </section>

        {/* 3-Step Workflow */}
        <section className="mx-auto max-w-6xl px-4 py-20 sm:px-6">
          <div className="mx-auto max-w-2xl text-center">
            <p className="text-xs font-semibold tracking-wider text-primary uppercase">How it works</p>
            <h2 className="mt-2 text-3xl font-semibold tracking-tight sm:text-4xl">
              From blank prompt to signed PDF in under two minutes
            </h2>
            <p className="mt-3 text-sm leading-6 text-muted-foreground sm:text-base">
              Stop pasting form responses into Word docs by hand. Fillnova automates the entire document pipeline.
            </p>
          </div>

          <div className="mt-12 grid gap-6 md:grid-cols-3">
            {steps.map((step) => {
              const Icon = step.icon;
              return (
                <Card key={step.number} className="border-border/60 bg-card/80">
                  <CardHeader>
                    <div className="flex items-center justify-between">
                      <span className="inline-flex size-10 items-center justify-center rounded-xl bg-primary/10 text-primary">
                        <Icon className="size-5" />
                      </span>
                      <span className="font-mono text-xs text-muted-foreground">{step.number}</span>
                    </div>
                    <CardTitle className="mt-4 text-lg">{step.title}</CardTitle>
                  </CardHeader>
                  <CardContent>
                    <p className="text-sm leading-6 text-muted-foreground">{step.description}</p>
                  </CardContent>
                </Card>
              );
            })}
          </div>
        </section>

        {/* Interactive Token Demo */}
        <section className="border-y border-border/60 bg-muted/20">
          <div className="mx-auto max-w-6xl px-4 py-20 sm:px-6">
            <div className="mb-10 max-w-2xl">
              <p className="text-xs font-semibold tracking-wider text-primary uppercase">Interactive demo</p>
              <h2 className="mt-2 text-3xl font-semibold tracking-tight">
                See {"{{ tokens }}"} resolve in real time
              </h2>
              <p className="mt-2 text-sm text-muted-foreground sm:text-base">
                Edit any field on the left to watch how Fillnova populates your document template automatically.
              </p>
            </div>
            <InteractiveDemo />
          </div>
        </section>

        {/* Feature Bento Grid */}
        <section className="mx-auto max-w-6xl px-4 py-20 sm:px-6">
          <div className="mx-auto max-w-2xl text-center">
            <p className="text-xs font-semibold tracking-wider text-primary uppercase">Everything included</p>
            <h2 className="mt-2 text-3xl font-semibold tracking-tight sm:text-4xl">
              Engineered like a serious revenue-ready SaaS
            </h2>
          </div>

          <div className="mt-12 grid gap-5 md:grid-cols-2 lg:grid-cols-3">
            <Card className="border-border/60 md:col-span-2 lg:col-span-2">
              <CardContent className="grid items-center gap-6 p-6 sm:grid-cols-[minmax(0,1fr)_180px]">
                <div>
                  <Badge variant="secondary" className="mb-3 gap-1">
                    <Sparkles className="size-3 text-primary" /> Gemini AI Copilot
                  </Badge>
                  <h3 className="text-xl font-semibold">Generate forms &amp; templates from plain English</h3>
                  <p className="mt-2 text-sm leading-6 text-muted-foreground">
                    Describe an NDA, onboarding packet, or service contract. Fillnova builds the fields, creates a structured DOCX with {"{{ tokens }}"}, and binds every mapping automatically.
                  </p>
                </div>
                <AiSparkSvg className="mx-auto h-32 w-44 shrink-0" />
              </CardContent>
            </Card>

            <Card className="border-border/60">
              <CardContent className="flex h-full flex-col justify-between p-6">
                <span className="inline-flex size-10 items-center justify-center rounded-xl bg-primary/10 text-primary">
                  <FileSignature className="size-5" />
                </span>
                <div className="mt-4">
                  <h3 className="text-lg font-semibold">Native E-Signatures</h3>
                  <p className="mt-1.5 text-sm leading-6 text-muted-foreground">
                    Touch and mouse signature pads capture crisp PNG signatures and embed them straight into your PDF or DOCX.
                  </p>
                </div>
              </CardContent>
            </Card>

            <Card className="border-border/60">
              <CardContent className="flex h-full flex-col justify-between p-6">
                <span className="inline-flex size-10 items-center justify-center rounded-xl bg-primary/10 text-primary">
                  <FileArchive className="size-5" />
                </span>
                <div className="mt-4">
                  <h3 className="text-lg font-semibold">Batch ZIP &amp; CSV Export</h3>
                  <p className="mt-1.5 text-sm leading-6 text-muted-foreground">
                    Filter submissions by date or keyword, then download every generated file in a single ZIP archive or export answers to CSV.
                  </p>
                </div>
              </CardContent>
            </Card>

            <Card className="border-border/60">
              <CardContent className="flex h-full flex-col justify-between p-6">
                <span className="inline-flex size-10 items-center justify-center rounded-xl bg-primary/10 text-primary">
                  <Webhook className="size-5" />
                </span>
                <div className="mt-4">
                  <h3 className="text-lg font-semibold">Signed Webhooks &amp; Email</h3>
                  <p className="mt-1.5 text-sm leading-6 text-muted-foreground">
                    Deliver attachments automatically via email and fire HMAC-SHA256 signed webhooks with full delivery logs and SSRF protection.
                  </p>
                </div>
              </CardContent>
            </Card>

            <Card className="border-border/60">
              <CardContent className="grid items-center gap-4 p-6">
                <SecurityShieldSvg className="h-28 w-36" />
                <div>
                  <h3 className="text-lg font-semibold">Zero-Trust Document Security</h3>
                  <p className="mt-1.5 text-sm leading-6 text-muted-foreground">
                    Sanctum workspace isolation, temporary signed download URLs, zip-bomb upload checks, and strict server-side schema validation.
                  </p>
                </div>
              </CardContent>
            </Card>
          </div>
        </section>

        {/* Pricing Preview */}
        <section className="border-t border-border/60 bg-muted/20">
          <div className="mx-auto max-w-6xl px-4 py-20 sm:px-6">
            <div className="flex flex-col items-start justify-between gap-4 sm:flex-row sm:items-end">
              <div>
                <p className="text-xs font-semibold tracking-wider text-primary uppercase">Transparent pricing</p>
                <h2 className="mt-2 text-3xl font-semibold tracking-tight">Start free. Scale when documents take off.</h2>
              </div>
              <Button variant="outline" asChild>
                <Link href="/pricing">
                  Compare all plans
                  <ArrowRight className="size-4" />
                </Link>
              </Button>
            </div>

            <div className="mt-10 grid gap-5 md:grid-cols-3">
              {[
                { name: "Free", price: "$0", desc: "3 forms · 25 docs/mo · 10 AI credits", cta: "Start free", highlight: false },
                { name: "Pro", price: "$29", desc: "25 forms · 1,000 docs/mo · Custom branding & webhooks", cta: "Start Pro", highlight: true },
                { name: "Business", price: "$79", desc: "Unlimited forms · 10,000 docs/mo · 50 GB storage", cta: "Go Business", highlight: false },
              ].map((tier) => (
                <Card
                  key={tier.name}
                  className={tier.highlight ? "border-primary bg-card shadow-md" : "border-border/60 bg-card/80"}
                >
                  <CardHeader>
                    <div className="flex items-center justify-between">
                      <CardTitle className="text-lg">{tier.name}</CardTitle>
                      {tier.highlight ? <Badge>Most popular</Badge> : null}
                    </div>
                    <p className="mt-2 text-3xl font-semibold">
                      {tier.price}
                      <span className="text-sm font-normal text-muted-foreground">/mo</span>
                    </p>
                  </CardHeader>
                  <CardContent className="flex flex-col gap-5">
                    <p className="text-sm text-muted-foreground">{tier.desc}</p>
                    <Button variant={tier.highlight ? "default" : "outline"} asChild>
                      <Link href="/register">{tier.cta}</Link>
                    </Button>
                  </CardContent>
                </Card>
              ))}
            </div>
          </div>
        </section>

        {/* FAQ */}
        <section className="mx-auto max-w-4xl px-4 py-20 sm:px-6">
          <div className="text-center">
            <p className="text-xs font-semibold tracking-wider text-primary uppercase">FAQ</p>
            <h2 className="mt-2 text-3xl font-semibold tracking-tight">Common questions</h2>
          </div>
          <div className="mt-10 grid gap-4 sm:grid-cols-2">
            {faqs.map((item) => (
              <Card key={item.q} className="border-border/60">
                <CardHeader className="pb-2">
                  <CardTitle className="text-base leading-snug">{item.q}</CardTitle>
                </CardHeader>
                <CardContent>
                  <p className="text-sm leading-6 text-muted-foreground">{item.a}</p>
                </CardContent>
              </Card>
            ))}
          </div>
        </section>

        {/* Final CTA */}
        <section className="border-t border-border/60">
          <div className="mx-auto max-w-5xl px-4 py-16 sm:px-6">
            <div className="rounded-3xl bg-primary px-6 py-12 text-center text-primary-foreground shadow-lg sm:px-12">
              <div className="mx-auto inline-flex items-center gap-2 rounded-full bg-white/15 px-3 py-1 text-xs font-medium">
                <Zap className="size-3.5" /> Ready in 60 seconds
              </div>
              <h2 className="mt-4 text-3xl font-semibold tracking-tight sm:text-4xl">
                Automate your first document workflow today
              </h2>
              <p className="mx-auto mt-3 max-w-xl text-sm leading-6 text-primary-foreground/85 sm:text-base">
                Pick a starter template or prompt Gemini AI. Your branded public form and document pipeline go live immediately.
              </p>
              <div className="mt-8 flex flex-col justify-center gap-3 sm:flex-row">
                <Button size="lg" variant="secondary" asChild>
                  <Link href="/register">
                    Create free workspace
                    <ArrowRight className="size-4" />
                  </Link>
                </Button>
                <Button size="lg" variant="outline" className="border-white/30 bg-transparent text-white hover:bg-white/10 hover:text-white" asChild>
                  <Link href="/templates">Explore templates</Link>
                </Button>
              </div>
              <div className="mt-6 flex flex-wrap justify-center gap-6 text-xs text-primary-foreground/80">
                <span className="inline-flex items-center gap-1.5"><Lock className="size-3.5" /> Private storage</span>
                <span className="inline-flex items-center gap-1.5"><Mail className="size-3.5" /> Instant email delivery</span>
                <span className="inline-flex items-center gap-1.5"><FileCheck2 className="size-3.5" /> DOCX &amp; PDF output</span>
              </div>
            </div>
          </div>
        </section>
      </main>

      <MarketingFooter />
    </div>
  );
}
