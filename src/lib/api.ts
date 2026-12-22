import { useBuilderStore } from "@/store/useBuilderStore";
import type { Form, FormField, FormSettings } from "@/types/form";
import type { DocumentTemplate, FieldMapping } from "@/types/template";
import type { ActivityEvent, DashboardMetrics, Submission } from "@/types/submission";

const API_URL = process.env.NEXT_PUBLIC_API_URL ?? "http://localhost:8000";

async function request<T>(path: string, init?: RequestInit): Promise<T> {
  const headers = new Headers(init?.headers);
  headers.set("Accept", "application/json");
  if (init?.body && !(init.body instanceof FormData) && !headers.has("Content-Type")) {
    headers.set("Content-Type", "application/json");
  }

  const response = await fetch(`${API_URL}${path}`, { ...init, headers });
  if (response.status === 204) return undefined as T;
  const payload = await response.json().catch(() => null);
  if (!response.ok) {
    const message =
      (payload && typeof payload === "object" && "message" in payload && String(payload.message)) ||
      response.statusText;
    throw new Error(message);
  }
  return payload as T;
}

export async function fetchMetrics(): Promise<DashboardMetrics> {
  return request("/api/dashboard/metrics");
}

export async function fetchActivity(): Promise<ActivityEvent[]> {
  return request("/api/dashboard/activity");
}

export async function fetchForms(): Promise<Form[]> {
  return request("/api/forms");
}

export async function fetchForm(id: string): Promise<Form | null> {
  try {
    return await request(`/api/forms/${id}`);
  } catch {
    return null;
  }
}

export async function fetchFormBySlug(slug: string): Promise<Form | null> {
  return request(`/api/f/${slug}`);
}

export async function fetchTemplate(formId: string): Promise<DocumentTemplate | null> {
  return request(`/api/forms/${formId}/template`);
}

export async function fetchMappings(formId: string): Promise<FieldMapping[]> {
  return request(`/api/forms/${formId}/mappings`);
}

export async function deleteForm(id: string): Promise<void> {
  await request(`/api/forms/${id}`, { method: "DELETE" });
}

export async function createForm(): Promise<Form> {
  return request("/api/forms", { method: "POST" });
}

export async function publishForm(id: string, mappings: FieldMapping[]): Promise<void> {
  const draft = useBuilderStore.getState();
  await request(`/api/forms/${id}/publish`, {
    method: "POST",
    body: JSON.stringify({
      fields: draft.formId === id ? draft.fields : undefined,
      settings: draft.formId === id ? draft.settings : undefined,
      mappings,
    }),
  });
}

export async function syncFields(formId: string, fields: FormField[]): Promise<Form> {
  return request(`/api/forms/${formId}/fields`, {
    method: "PUT",
    body: JSON.stringify({ fields }),
  });
}

export async function uploadTemplate(
  formId: string,
  file: File,
): Promise<{ template: DocumentTemplate; mappings: FieldMapping[] }> {
  const body = new FormData();
  body.append("file", file);
  return request(`/api/forms/${formId}/template`, { method: "POST", body });
}

export async function saveTemplate(template: DocumentTemplate, mappings: FieldMapping[]) {
  await request(`/api/forms/${template.formId}/publish`, {
    method: "POST",
    body: JSON.stringify({ mappings }),
  });
}

export async function saveMapping(formId: string, tokenId: string, fieldId: string | null) {
  await request(`/api/forms/${formId}/publish`, {
    method: "POST",
    body: JSON.stringify({ mappings: [{ tokenId, fieldId }] }),
  });
}

export async function fetchSubmissions(formId: string): Promise<Submission[]> {
  return request(`/api/forms/${formId}/submissions`);
}

export interface PublicSubmissionInput {
  formId: string;
  answers: Record<string, string>;
  emailCopy?: string;
}

export async function submitPublicForm(input: PublicSubmissionInput) {
  const form = await fetchForm(input.formId);
  if (!form?.slug) {
    throw new Error("That form is not available.");
  }
  return request<{ id: string; fileName: string; emailedTo: string | null }>(
    `/api/f/${form.slug}/submissions`,
    {
      method: "POST",
      body: JSON.stringify({
        answers: input.answers,
        emailCopy: input.emailCopy,
      }),
    },
  );
}

export type { FormSettings };
