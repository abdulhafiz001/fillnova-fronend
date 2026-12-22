export type FormStatus = "draft" | "active" | "archived";

export type FieldType =
  | "text"
  | "textarea"
  | "date"
  | "email"
  | "phone"
  | "signature"
  | "file"
  | "dropdown"
  | "number"
  | "checkbox";

export interface FormField {
  id: string;
  /** snake_case token key, e.g. client_full_name */
  key: string;
  label: string;
  type: FieldType;
  required: boolean;
  placeholder?: string;
  options?: string[];
  order: number;
}

export type OutputFormat = "pdf" | "docx";

export type DeliveryMode = "download" | "email";

export type LayoutMode = "steps" | "single";

export interface FormSettings {
  outputFormat: OutputFormat;
  delivery: DeliveryMode;
  webhookEnabled: boolean;
  webhookUrl: string;
  notifyEmail: string;
  logoUrl: string | null;
  accentColor?: string;
  layoutMode?: LayoutMode;
  customThankYou?: string;
}

export interface Form {
  id: string;
  name: string;
  slug: string;
  status: FormStatus;
  description: string;
  fields: FormField[];
  settings: FormSettings;
  submissionCount: number;
  viewsCount?: number;
  updatedAt: string;
}

export interface CreateFieldInput {
  label: string;
  type: FieldType;
  required?: boolean;
  placeholder?: string;
  options?: string[];
}
