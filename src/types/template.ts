export type TemplateFormat = "pdf" | "docx";

export interface TemplateToken {
  id: string;
  /** Full placeholder as it appears in the file, e.g. {{ client_name }} */
  raw: string;
  /** Normalized snake_case key used for field binding */
  key: string;
}

export interface FieldMapping {
  tokenId: string;
  fieldId: string | null;
}

export interface DocumentTemplate {
  id: string;
  formId: string;
  name: string;
  format: TemplateFormat;
  fileName: string;
  tokens: TemplateToken[];
}
