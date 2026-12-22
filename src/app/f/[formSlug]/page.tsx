import { PublicForm } from "@/components/public-form/public-form";
import { SITE_NAME, SITE_URL } from "@/lib/seo";
import type { Metadata } from "next";

const API_BASE = (process.env.NEXT_PUBLIC_API_BASE_URL || "http://127.0.0.1:8000/api").replace(/\/$/, "");

export async function generateMetadata({
  params,
}: {
  params: Promise<{ formSlug: string }>;
}): Promise<Metadata> {
  const { formSlug } = await params;
  const fallbackTitle = formSlug
    .split("-")
    .map((part) => (part ? part[0].toUpperCase() + part.slice(1) : ""))
    .join(" ");

  try {
    const response = await fetch(`${API_BASE}/f/${encodeURIComponent(formSlug)}`, {
      next: { revalidate: 60 },
      headers: { Accept: "application/json" },
    });

    if (response.ok) {
      const json = (await response.json()) as {
        name?: string;
        description?: string | null;
      };
      const title = json.name || fallbackTitle || "Public Form";
      const description =
        json.description ||
        `Complete "${title}" securely on ${SITE_NAME} and receive your finished document immediately.`;
      const url = `${SITE_URL}/f/${encodeURIComponent(formSlug)}`;

      return {
        title,
        description,
        alternates: { canonical: url },
        openGraph: {
          title: `${title} · ${SITE_NAME}`,
          description,
          url,
          siteName: SITE_NAME,
          type: "website",
        },
        twitter: {
          card: "summary_large_image",
          title: `${title} · ${SITE_NAME}`,
          description,
        },
      };
    }
  } catch {
    // Fall back gracefully when backend is unreachable during static build
  }

  return {
    title: fallbackTitle || "Form",
    description: `Complete this form securely on ${SITE_NAME} to generate your finished document.`,
  };
}

export default async function PublicFormPage({ params }: { params: Promise<{ formSlug: string }> }) {
  const { formSlug } = await params;
  return <PublicForm key={formSlug} slug={formSlug} />;
}
