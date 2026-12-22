import { getStoredToken, useAuthStore } from "@/store/useAuthStore";
import { useBuilderStore } from "@/store/useBuilderStore";
import type {
  AuthUser,
  BillingPlan,
  StarterTemplateItem,
  WebhookDeliveryLog,
} from "@/types/auth";
import type { Form, FormField, FormSettings, FormStatus } from "@/types/form";
import type { ActivityEvent, DashboardMetrics, Submission } from "@/types/submission";
import type { DocumentTemplate, FieldMapping } from "@/types/template";

export const API_URL = process.env.NEXT_PUBLIC_API_URL ?? "http://localhost:8000";

export class ApiError extends Error {
  status: number;
  errors?: Record<string, string[]>;

  constructor(message: string, status: number, errors?: Record<string, string[]>) {
    super(message);
    this.status = status;
    this.errors = errors;
  }
}

async function request<T>(path: string, init?: RequestInit & { skipAuth?: boolean }): Promise<T> {
  const headers = new Headers(init?.headers);
  headers.set("Accept", "application/json");
  if (init?.body && !(init.body instanceof FormData) && !headers.has("Content-Type")) {
    headers.set("Content-Type", "application/json");
  }

  if (!init?.skipAuth) {
    const token = useAuthStore.getState().token ?? getStoredToken();
    if (token) {
      headers.set("Authorization", `Bearer ${token}`);
    }
  }

  const response = await fetch(`${API_URL}${path}`, { ...init, headers });
  if (response.status === 204) return undefined as T;

  const payload = await response.json().catch(() => null);

  if (response.status === 401 && !init?.skipAuth) {
    useAuthStore.getState().clearSession();
  }

  if (!response.ok) {
    const message =
      (payload && typeof payload === "object" && "message" in payload && String(payload.message)) ||
      response.statusText ||
      "Request failed";
    const fieldErrors =
      payload && typeof payload === "object" && "errors" in payload
        ? (payload.errors as Record<string, string[]>)
        : undefined;
    throw new ApiError(message, response.status, fieldErrors);
  }

  return payload as T;
}

export async function downloadAuthenticatedFile(path: string, fallbackFileName: string) {
  const token = useAuthStore.getState().token ?? getStoredToken();
  const headers = new Headers();
  if (token) headers.set("Authorization", `Bearer ${token}`);

  const response = await fetch(`${API_URL}${path}`, { headers });
  if (!response.ok) {
    const payload = await response.json().catch(() => null);
    throw new Error((payload && payload.message) || "Download failed");
  }

  const disposition = response.headers.get("Content-Disposition") ?? "";
  const match = disposition.match(/filename="?([^"]+)"?/i);
  const fileName = match?.[1] || fallbackFileName;

  const blob = await response.blob();
  const url = URL.createObjectURL(blob);
  const anchor = document.createElement("a");
  anchor.href = url;
  anchor.download = fileName;
  document.body.appendChild(anchor);
  anchor.click();
  anchor.remove();
  URL.revokeObjectURL(url);
}

// ── Authentication ──────────────────────────────────────────────────────────

export async function registerUser(input: {
  name: string;
  email: string;
  password: string;
  password_confirmation: string;
  companyName?: string;
}): Promise<{ token: string; user: AuthUser }> {
  return request("/api/auth/register", {
    method: "POST",
    body: JSON.stringify(input),
    skipAuth: true,
  });
}

export async function loginUser(input: {
  email: string;
  password: string;
}): Promise<{ token: string; user: AuthUser }> {
  return request("/api/auth/login", {
    method: "POST",
    body: JSON.stringify(input),
    skipAuth: true,
  });
}

export async function logoutUser(): Promise<void> {
  await request("/api/auth/logout", { method: "POST" }).catch(() => undefined);
  useAuthStore.getState().clearSession();
}

export async function fetchMe(): Promise<{ user: AuthUser }> {
  return request("/api/auth/me");
}

export async function updateProfile(input: {
  name: string;
  email: string;
  companyName?: string;
}): Promise<{ user: AuthUser }> {
  return request("/api/auth/profile", {
    method: "PUT",
    body: JSON.stringify(input),
  });
}

export async function updatePassword(input: {
  currentPassword: string;
  password: string;
  password_confirmation: string;
}): Promise<{ message: string }> {
  return request("/api/auth/password", {
    method: "PUT",
    body: JSON.stringify(input),
  });
}

export async function uploadBrandLogo(file: File): Promise<{ logoUrl: string; user: AuthUser }> {
  const body = new FormData();
  body.append("logo", file);
  return request("/api/auth/brand-logo", { method: "POST", body });
}

export async function requestPasswordReset(email: string): Promise<{ message: string; devToken?: string | null }> {
  return request("/api/auth/forgot-password", {
    method: "POST",
    body: JSON.stringify({ email }),
    skipAuth: true,
  });
}

export async function resetPassword(input: {
  token: string;
  email: string;
  password: string;
  password_confirmation: string;
}): Promise<{ message: string }> {
  return request("/api/auth/reset-password", {
    method: "POST",
    body: JSON.stringify(input),
    skipAuth: true,
  });
}

// ── Dashboard & Analytics ───────────────────────────────────────────────────

export async function fetchMetrics(): Promise<DashboardMetrics> {
  return request("/api/dashboard/metrics");
}

export async function fetchActivity(): Promise<ActivityEvent[]> {
  return request("/api/dashboard/activity");
}

export async function fetchWebhookDeliveries(): Promise<WebhookDeliveryLog[]> {
  return request("/api/dashboard/webhooks");
}

// ── Starter Templates & Billing ─────────────────────────────────────────────

export async function fetchStarterTemplates(category?: string): Promise<StarterTemplateItem[]> {
  const qs = category && category !== "all" ? `?category=${encodeURIComponent(category)}` : "";
  return request(`/api/starter-templates${qs}`, { skipAuth: true });
}

export async function cloneStarterTemplate(slug: string): Promise<Form> {
  return request(`/api/starter-templates/${slug}/clone`, { method: "POST" });
}

export async function fetchBillingPlans(): Promise<BillingPlan[]> {
  return request("/api/billing/plans", { skipAuth: true });
}

export async function startBillingCheckout(plan: "free" | "pro" | "business", interval: "monthly" | "annual" = "monthly"): Promise<{
  mode: "stripe" | "sandbox";
  checkoutUrl?: string;
  plan?: string;
  message?: string;
}> {
  return request("/api/billing/checkout", {
    method: "POST",
    body: JSON.stringify({ plan, interval }),
  });
}

export async function openBillingPortal(): Promise<{ portalUrl: string | null; message?: string }> {
  return request("/api/billing/portal", { method: "POST" });
}

// ── Forms & Builder ─────────────────────────────────────────────────────────

export async function fetchForms(): Promise<Form[]> {
  return request("/api/forms");
}

export async function fetchForm(id: string): Promise<Form | null> {
  try {
    return await request(`/api/forms/${id}`);
  } catch (err) {
    if (err instanceof ApiError && err.status === 404) return null;
    throw err;
  }
}

export async function fetchFormBySlug(slug: string): Promise<Form | null> {
  const data = await request<Form | null>(`/api/f/${slug}`, { skipAuth: true });
  return data && typeof data === "object" && "id" in data ? data : null;
}

export async function fetchTemplate(formId: string): Promise<DocumentTemplate | null> {
  const data = await request<DocumentTemplate | null>(`/api/forms/${formId}/template`);
  return data && typeof data === "object" && "id" in data ? data : null;
}

export async function fetchMappings(formId: string): Promise<FieldMapping[]> {
  return request(`/api/forms/${formId}/mappings`);
}

export async function deleteForm(id: string): Promise<void> {
  await request(`/api/forms/${id}`, { method: "DELETE" });
}

export async function createForm(input?: { name?: string; description?: string }): Promise<Form> {
  return request("/api/forms", {
    method: "POST",
    body: input ? JSON.stringify(input) : undefined,
  });
}

export async function duplicateForm(id: string): Promise<Form> {
  return request(`/api/forms/${id}/duplicate`, { method: "POST" });
}

export async function updateFormDraft(
  id: string,
  payload: {
    name?: string;
    slug?: string;
    description?: string;
    status?: FormStatus;
    fields?: FormField[];
    settings?: FormSettings;
    mappings?: FieldMapping[];
  },
): Promise<Form> {
  return request(`/api/forms/${id}`, {
    method: "PUT",
    body: JSON.stringify(payload),
  });
}

export async function publishForm(id: string, mappings: FieldMapping[]): Promise<Form> {
  const draft = useBuilderStore.getState();
  return request(`/api/forms/${id}/publish`, {
    method: "POST",
    body: JSON.stringify({
      name: draft.formId === id ? draft.name : undefined,
      slug: draft.formId === id ? draft.slug : undefined,
      description: draft.formId === id ? draft.description : undefined,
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

export async function uploadFormLogo(formId: string, file: File): Promise<{ logoUrl: string; form: Form }> {
  const body = new FormData();
  body.append("logo", file);
  return request(`/api/forms/${formId}/logo`, { method: "POST", body });
}

export async function testFormWebhook(formId: string, url: string): Promise<WebhookDeliveryLog> {
  return request(`/api/forms/${formId}/webhooks/test`, {
    method: "POST",
    body: JSON.stringify({ url }),
  });
}

// ── Gemini AI ───────────────────────────────────────────────────────────────

export async function aiGenerateForm(prompt: string): Promise<{ provider: string; form: Form }> {
  return request("/api/ai/generate-form", {
    method: "POST",
    body: JSON.stringify({ prompt }),
  });
}

export async function aiSuggestFields(formId: string): Promise<{
  provider: string;
  fields: Omit<FormField, "id">[];
}> {
  return request(`/api/ai/forms/${formId}/suggest-fields`, { method: "POST" });
}

export async function aiImproveField(input: {
  label: string;
  type: string;
  formContext?: string;
}): Promise<{ provider: string; label: string; placeholder: string; options: string[] | null }> {
  return request("/api/ai/improve-field", {
    method: "POST",
    body: JSON.stringify(input),
  });
}

// ── Submissions & Public Submission ─────────────────────────────────────────

export async function fetchSubmissions(formId: string): Promise<Submission[]> {
  return request(`/api/forms/${formId}/submissions`);
}

export async function deleteSubmission(submissionId: string): Promise<void> {
  await request(`/api/submissions/${submissionId}`, { method: "DELETE" });
}

export async function resendSubmissionDelivery(submissionId: string): Promise<{
  emailed: boolean;
  webhookDispatched: boolean;
  webhookSuccess: boolean;
}> {
  return request(`/api/submissions/${submissionId}/resend`, { method: "POST" });
}

export interface PublicSubmissionInput {
  slug: string;
  answers: Record<string, string>;
  emailCopy?: string;
}

export interface PublicSubmissionResult {
  id: string;
  fileName: string;
  format: "pdf" | "docx";
  downloadUrl: string;
  emailedTo: string | null;
  thankYouMessage?: string;
}

export async function submitPublicForm(input: PublicSubmissionInput): Promise<PublicSubmissionResult> {
  return request<PublicSubmissionResult>(`/api/f/${input.slug}/submissions`, {
    method: "POST",
    body: JSON.stringify({
      answers: input.answers,
      emailCopy: input.emailCopy,
    }),
    skipAuth: true,
  });
}

export type { FormSettings };
