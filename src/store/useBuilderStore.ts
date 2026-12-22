import { uniqueFieldKey } from "@/lib/field-key";
import type {
  CreateFieldInput,
  Form,
  FormField,
  FormSettings,
} from "@/types/form";
import type { DocumentTemplate, FieldMapping } from "@/types/template";
import { create } from "zustand";

export interface BuilderState {
  formId: string | null;
  name: string;
  slug: string;
  description: string;
  status: Form["status"];
  fields: FormField[];
  selectedFieldId: string | null;
  template: DocumentTemplate | null;
  mappings: FieldMapping[];
  settings: FormSettings;
  isDirty: boolean;
  load: (form: Form, template: DocumentTemplate | null, mappings: FieldMapping[]) => void;
  updateMeta: (patch: { name?: string; slug?: string; description?: string; status?: Form["status"] }) => void;
  addField: (input: CreateFieldInput) => void;
  replaceFields: (fields: Omit<FormField, "id">[]) => void;
  updateField: (id: string, patch: Partial<Omit<FormField, "id" | "key">>) => void;
  removeField: (id: string) => void;
  reorderFields: (activeId: string, overId: string) => void;
  selectField: (id: string | null) => void;
  mapToken: (tokenId: string, fieldId: string | null) => void;
  updateSettings: (patch: Partial<FormSettings>) => void;
  markClean: () => void;
  reset: () => void;
}

const emptySettings: FormSettings = {
  outputFormat: "pdf",
  delivery: "download",
  webhookEnabled: false,
  webhookUrl: "",
  notifyEmail: "",
  logoUrl: null,
  accentColor: "#7C3AED",
  layoutMode: "steps",
  customThankYou: "Your document has been generated and is ready to download.",
};

const initialState = {
  formId: null as string | null,
  name: "",
  slug: "",
  description: "",
  status: "draft" as Form["status"],
  fields: [] as FormField[],
  selectedFieldId: null as string | null,
  template: null as DocumentTemplate | null,
  mappings: [] as FieldMapping[],
  settings: emptySettings,
  isDirty: false,
};

function nextId(prefix: string) {
  return `${prefix}_${Math.random().toString(36).slice(2, 8)}`;
}

export const useBuilderStore = create<BuilderState>((set) => ({
  ...initialState,
  load: (form, template, mappings) =>
    set({
      formId: form.id,
      name: form.name,
      slug: form.slug,
      description: form.description ?? "",
      status: form.status,
      fields: [...form.fields].sort((a, b) => a.order - b.order),
      selectedFieldId: form.fields[0]?.id ?? null,
      template,
      mappings,
      settings: { ...emptySettings, ...form.settings },
      isDirty: false,
    }),
  updateMeta: (patch) =>
    set((state) => ({
      name: patch.name ?? state.name,
      slug: patch.slug ?? state.slug,
      description: patch.description ?? state.description,
      status: patch.status ?? state.status,
      isDirty: true,
    })),
  addField: (input) =>
    set((state) => {
      const key = uniqueFieldKey(
        input.label,
        state.fields.map((field) => field.key),
      );
      const field: FormField = {
        id: nextId("fld"),
        key,
        label: input.label.trim() || "Untitled field",
        type: input.type,
        required: input.required ?? true,
        placeholder: input.placeholder,
        options: input.type === "dropdown" ? input.options ?? ["Option 1", "Option 2"] : undefined,
        order: state.fields.length,
      };
      return {
        fields: [...state.fields, field],
        selectedFieldId: field.id,
        isDirty: true,
      };
    }),
  replaceFields: (incoming) =>
    set((state) => {
      const created: FormField[] = incoming.map((item, idx) => ({
        ...item,
        id: nextId("fld"),
        order: idx,
      }));
      const byKey = new Map(created.map((f) => [f.key, f.id]));
      const nextMappings = (state.template?.tokens ?? []).map((tok) => ({
        tokenId: tok.id,
        fieldId: byKey.get(tok.key) ?? null,
      }));
      return {
        fields: created,
        selectedFieldId: created[0]?.id ?? null,
        mappings: state.template ? nextMappings : state.mappings,
        isDirty: true,
      };
    }),
  updateField: (id, patch) =>
    set((state) => ({
      fields: state.fields.map((field) => (field.id === id ? { ...field, ...patch } : field)),
      isDirty: true,
    })),
  removeField: (id) =>
    set((state) => ({
      fields: state.fields
        .filter((field) => field.id !== id)
        .map((field, index) => ({ ...field, order: index })),
      mappings: state.mappings.map((mapping) =>
        mapping.fieldId === id ? { ...mapping, fieldId: null } : mapping,
      ),
      selectedFieldId: state.selectedFieldId === id ? null : state.selectedFieldId,
      isDirty: true,
    })),
  reorderFields: (activeId, overId) =>
    set((state) => {
      const from = state.fields.findIndex((field) => field.id === activeId);
      const to = state.fields.findIndex((field) => field.id === overId);
      if (from < 0 || to < 0 || from === to) return state;
      const next = [...state.fields];
      const [moved] = next.splice(from, 1);
      next.splice(to, 0, moved);
      return {
        fields: next.map((field, index) => ({ ...field, order: index })),
        isDirty: true,
      };
    }),
  selectField: (id) => set({ selectedFieldId: id }),
  mapToken: (tokenId, fieldId) =>
    set((state) => {
      const exists = state.mappings.some((m) => m.tokenId === tokenId);
      const mappings = exists
        ? state.mappings.map((mapping) =>
            mapping.tokenId === tokenId ? { ...mapping, fieldId } : mapping,
          )
        : [...state.mappings, { tokenId, fieldId }];
      return { mappings, isDirty: true };
    }),
  updateSettings: (patch) =>
    set((state) => ({
      settings: { ...state.settings, ...patch },
      isDirty: true,
    })),
  markClean: () => set({ isDirty: false }),
  reset: () => set(initialState),
}));
