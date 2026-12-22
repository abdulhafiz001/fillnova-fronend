"use client";

import {
  createForm,
  deleteForm,
  duplicateForm,
  fetchActivity,
  fetchForm,
  fetchFormBySlug,
  fetchForms,
  fetchMappings,
  fetchMetrics,
  fetchTemplate,
  publishForm,
  updateFormDraft,
} from "@/lib/api";
import type { FormField, FormSettings, FormStatus } from "@/types/form";
import type { FieldMapping } from "@/types/template";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";

export function useDashboard() {
  const metrics = useQuery({ queryKey: ["metrics"], queryFn: fetchMetrics });
  const activity = useQuery({ queryKey: ["activity"], queryFn: fetchActivity });
  const forms = useQuery({ queryKey: ["forms"], queryFn: fetchForms });
  return { metrics, activity, forms };
}

export function useForm(formId: string) {
  return useQuery({
    queryKey: ["form", formId],
    queryFn: () => fetchForm(formId),
    enabled: Boolean(formId),
  });
}

export function useFormBuilder(formId: string) {
  const form = useForm(formId);
  const template = useQuery({
    queryKey: ["template", formId],
    queryFn: () => fetchTemplate(formId),
    enabled: Boolean(formId),
  });
  const mappings = useQuery({
    queryKey: ["mappings", formId],
    queryFn: () => fetchMappings(formId),
    enabled: Boolean(formId),
  });
  return { form, template, mappings };
}

export function usePublicForm(slug: string) {
  return useQuery({
    queryKey: ["public-form", slug],
    queryFn: () => fetchFormBySlug(slug),
    enabled: Boolean(slug),
  });
}

export function useDeleteForm() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: deleteForm,
    onSuccess: async () => {
      await queryClient.invalidateQueries({ queryKey: ["forms"] });
      await queryClient.invalidateQueries({ queryKey: ["metrics"] });
    },
  });
}

export function useCreateForm() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (input?: { name?: string; description?: string }) => createForm(input),
    onSuccess: async () => {
      await queryClient.invalidateQueries({ queryKey: ["forms"] });
      await queryClient.invalidateQueries({ queryKey: ["metrics"] });
    },
  });
}

export function useDuplicateForm() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: duplicateForm,
    onSuccess: async () => {
      await queryClient.invalidateQueries({ queryKey: ["forms"] });
      await queryClient.invalidateQueries({ queryKey: ["metrics"] });
    },
  });
}

export function useUpdateFormDraft() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: ({
      id,
      payload,
    }: {
      id: string;
      payload: {
        name?: string;
        slug?: string;
        description?: string;
        status?: FormStatus;
        fields?: FormField[];
        settings?: FormSettings;
        mappings?: FieldMapping[];
      };
    }) => updateFormDraft(id, payload),
    onSuccess: async (updated) => {
      await queryClient.invalidateQueries({ queryKey: ["forms"] });
      await queryClient.invalidateQueries({ queryKey: ["form", updated.id] });
    },
  });
}

export function usePublishForm() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: ({ id, mappings }: { id: string; mappings: FieldMapping[] }) => publishForm(id, mappings),
    onSuccess: async (updated) => {
      await queryClient.invalidateQueries({ queryKey: ["forms"] });
      await queryClient.invalidateQueries({ queryKey: ["form", updated.id] });
      await queryClient.invalidateQueries({ queryKey: ["metrics"] });
    },
  });
}
