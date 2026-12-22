import type { Metadata } from "next";

export const SITE_URL =
  (process.env.NEXT_PUBLIC_SITE_URL || "https://fillnova.app").replace(/\/$/, "");

export const SITE_NAME = "Fillnova";

export const SITE_TAGLINE = "AI Form-to-Document Automation for PDF & DOCX";

export const SITE_DESCRIPTION =
  "Turn client intake, NDAs, contracts, and onboarding forms into signed, ready-to-send PDF and Word (DOCX) documents automatically with Google Gemini AI.";

export function buildMetadata(options: {
  title: string;
  description: string;
  path: string;
  keywords?: string[];
  noIndex?: boolean;
}): Metadata {
  const url = `${SITE_URL}${options.path.startsWith("/") ? options.path : `/${options.path}`}`;

  return {
    title: options.title,
    description: options.description,
    keywords: options.keywords,
    alternates: {
      canonical: url,
    },
    openGraph: {
      title: `${options.title} · ${SITE_NAME}`,
      description: options.description,
      url,
      siteName: SITE_NAME,
      type: "website",
      locale: "en_US",
    },
    twitter: {
      card: "summary_large_image",
      title: `${options.title} · ${SITE_NAME}`,
      description: options.description,
    },
    robots: options.noIndex
      ? { index: false, follow: false, googleBot: { index: false, follow: false } }
      : { index: true, follow: true },
  };
}
