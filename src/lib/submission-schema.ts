import type { FieldType, FormField } from "@/types/form";
import { z } from "zod";

const emailPattern = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
const numberPattern = /^-?\d+(\.\d+)?$/;
const signaturePattern = /^data:image\/png;base64,/;
const datePattern = /^\d{4}-\d{2}-\d{2}$/;
const phonePattern = /^[+\d()\-\s.]{6,25}$/;

function isRealCalendarDate(value: string) {
  if (!datePattern.test(value)) return false;
  const [year, month, day] = value.split("-").map(Number);
  const parsed = new Date(Date.UTC(year, month - 1, day));
  return (
    parsed.getUTCFullYear() === year &&
    parsed.getUTCMonth() === month - 1 &&
    parsed.getUTCDate() === day
  );
}

function fieldSchema(field: FormField) {
  switch (field.type) {
    case "email":
      return z
        .string()
        .trim()
        .min(1, "Enter an email")
        .refine((value) => emailPattern.test(value), "Enter a valid email");
    case "number":
      return z
        .string()
        .trim()
        .min(1, "Enter a number")
        .refine((value) => numberPattern.test(value), "Use digits only");
    case "signature":
      return z.string().regex(signaturePattern, "Sign in the box before continuing");
    case "date":
      return z.string().refine(isRealCalendarDate, "Enter a real calendar date");
    case "dropdown":
      return z
        .string()
        .refine((value) => (field.options ?? []).includes(value), "Choose one of the listed options");
    case "phone":
      return z
        .string()
        .trim()
        .min(1, "Enter a phone number")
        .refine((value) => phonePattern.test(value), "Enter a valid phone number");
    case "checkbox":
      return z.string().refine((value) => value === "Yes" || value === "true", "Please confirm this checkbox");
    case "file":
      return z.string().trim().min(1, "Choose a file");
    case "textarea":
    case "text":
      return z.string().trim().min(1, "This field is required");
    default: {
      const _exhaustive: never = field.type;
      return _exhaustive;
    }
  }
}

export function buildSubmissionSchema(fields: FormField[]) {
  const shape: Record<string, z.ZodType<string>> = {};

  for (const field of fields) {
    const schema = fieldSchema(field);
    shape[field.key] = field.required ? schema : z.union([z.literal(""), schema]);
  }

  return z.object(shape);
}

export const fieldTypeLabels: Record<FieldType, string> = {
  text: "Short text",
  textarea: "Long text",
  email: "Email",
  phone: "Phone",
  number: "Number",
  date: "Date",
  dropdown: "Dropdown",
  checkbox: "Checkbox",
  signature: "Signature",
  file: "File upload",
};
