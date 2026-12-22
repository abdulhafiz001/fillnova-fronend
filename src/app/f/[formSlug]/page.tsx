import type { Metadata } from "next";
import { PublicForm } from "@/components/public-form/public-form";

export const metadata: Metadata = { title: "Form" };

export default async function PublicFormPage({ params }: { params: Promise<{ formSlug: string }> }) {
  const { formSlug } = await params;
  return <PublicForm key={formSlug} slug={formSlug} />;
}
