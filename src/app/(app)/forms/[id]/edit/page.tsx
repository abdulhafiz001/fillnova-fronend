import type { Metadata } from "next";
import { FormBuilder } from "@/components/builder/form-builder";

export const metadata: Metadata = { title: "Form builder" };

export default async function EditFormPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  return <FormBuilder formId={id} />;
}
