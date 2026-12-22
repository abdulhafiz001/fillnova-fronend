import type { FormField } from "@/types/form";
import type { PlanUsage } from "@/types/submission";

export interface AuthUser {
  id: string;
  name: string;
  email: string;
  companyName: string | null;
  brandLogoUrl: string | null;
  plan: "free" | "pro" | "business";
  planRenewsAt: string | null;
  usage: PlanUsage;
  createdAt: string;
}

export interface BillingPlan {
  id: "free" | "pro" | "business";
  name: string;
  tagline: string;
  priceMonthly: number;
  priceAnnual: number;
  maxForms: number;
  maxDocumentsPerMonth: number;
  storageLimitMb: number;
  aiCreditsPerMonth: number;
  features: string[];
  customBranding: boolean;
  webhooks: boolean;
  zipExport: boolean;
}

export interface StarterTemplateItem {
  id: string;
  slug: string;
  category: string;
  title: string;
  description: string;
  format: "pdf" | "docx";
  isFeatured: boolean;
  fieldCount: number;
  fields: Omit<FormField, "id">[];
}

export interface WebhookDeliveryLog {
  id: string;
  formId: string;
  formName?: string;
  submissionId?: string | null;
  url: string;
  statusCode: number | null;
  responseExcerpt: string | null;
  success: boolean;
  attemptedAt: string;
}
