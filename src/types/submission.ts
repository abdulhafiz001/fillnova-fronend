import type { TemplateFormat } from "@/types/template";

export interface GeneratedDocument {
  id: string;
  format: TemplateFormat;
  fileName: string;
  previewUrl: string;
}

export interface Submission {
  id: string;
  formId: string;
  submitterName: string;
  submitterEmail: string;
  answers: Record<string, string>;
  document: GeneratedDocument;
  createdAt: string;
}

export interface ActivityEvent {
  id: string;
  formId: string;
  formName: string;
  submitterName: string;
  documentName: string;
  createdAt: string;
}

export interface DashboardMetrics {
  totalForms: number;
  documentsThisMonth: number;
  responseRate: number;
  storageUsedMb: number;
  storageLimitMb: number;
}

export interface SubmissionFilters {
  query: string;
  from: string;
  to: string;
}
