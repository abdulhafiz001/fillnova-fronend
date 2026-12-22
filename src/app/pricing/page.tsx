import { MarketingFooter, MarketingHeader } from "@/components/marketing/marketing-shell";
import { PricingView } from "@/components/marketing/pricing-view";
import { Badge } from "@/components/ui/badge";
import { buildMetadata, SITE_NAME, SITE_URL } from "@/lib/seo";
import type { Metadata } from "next";

export const metadata: Metadata = buildMetadata({
  title: "Pricing — Free, Pro & Business Plans",
  description:
    "Start free with 25 automated PDF/DOCX documents per month, or upgrade to Fillnova Pro ($29/mo) or Business ($79/mo) for custom branding, webhooks, and higher quotas.",
  path: "/pricing",
  keywords: [
    "document automation pricing",
    "Fillnova pricing",
    "PDF form automation SaaS plans",
    "e-signature workflow pricing",
  ],
});

const pricingJsonLd = {
  "@context": "https://schema.org",
  "@type": "Product",
  name: `${SITE_NAME} Document Automation`,
  description: "AI form-to-document automation platform for generating signed PDF and Word DOCX files.",
  brand: { "@type": "Brand", name: SITE_NAME },
  url: `${SITE_URL}/pricing`,
  offers: [
    { "@type": "Offer", name: "Free", price: "0", priceCurrency: "USD", availability: "https://schema.org/InStock" },
    { "@type": "Offer", name: "Pro", price: "29", priceCurrency: "USD", availability: "https://schema.org/InStock" },
    { "@type": "Offer", name: "Business", price: "79", priceCurrency: "USD", availability: "https://schema.org/InStock" },
  ],
};

export default function PricingPage() {
  return (
    <div className="flex min-h-screen flex-col">
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(pricingJsonLd) }}
      />
      <MarketingHeader />
      <main className="mx-auto w-full max-w-6xl flex-1 px-4 py-16 sm:px-6">
        <div className="mx-auto max-w-2xl text-center">
          <Badge variant="secondary">Simple SaaS pricing</Badge>
          <h1 className="mt-4 text-3xl font-semibold tracking-tight sm:text-5xl">
            Predictable pricing as your document volume grows
          </h1>
          <p className="mt-3 text-sm leading-6 text-muted-foreground sm:text-base">
            Every tier includes real DOCX + PDF rendering, e-signatures, and secure signed downloads. Upgrade or downgrade anytime.
          </p>
        </div>
        <PricingView />
      </main>
      <MarketingFooter />
    </div>
  );
}
