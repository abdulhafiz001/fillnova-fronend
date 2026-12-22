import type { Metadata } from "next";
import { SubmissionsView } from "@/components/submissions/submissions-view";

export const metadata: Metadata = { title: "Submissions" };

export default async function SubmissionsPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  return <SubmissionsView formId={id} />;
}
