"use client";

import { EmptyState } from "@/components/empty-state";
import { Badge } from "@/components/ui/badge";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { syncFields, uploadTemplate } from "@/lib/api";
import { detectTokens } from "@/lib/detect-tokens";
import { useBuilderStore } from "@/store/useBuilderStore";
import type { Form } from "@/types/form";
import { useRef } from "react";
import { toast } from "sonner";

export function TemplateMapper({ baseForm }: { baseForm: Form }) {
  const template = useBuilderStore((state) => state.template);
  const fields = useBuilderStore((state) => state.fields);
  const mappings = useBuilderStore((state) => state.mappings);
  const mapToken = useBuilderStore((state) => state.mapToken);
  const load = useBuilderStore((state) => state.load);
  const fileInputRef = useRef<HTMLInputElement>(null);

  async function onUpload(file: File) {
    const localTokens = detectTokens(await file.text());
    if (!localTokens.length && file.name.toLowerCase().endsWith(".docx")) {
      toast.error("No {{ tokens }} found in that file.");
      return;
    }

    try {
      const draft = useBuilderStore.getState();
      const saved = await syncFields(baseForm.id, draft.fields);
      const { template, mappings } = await uploadTemplate(saved.id, file);
      if (!template.tokens.length) {
        toast.error("No {{ tokens }} found in that file.");
        return;
      }
      load(
        {
          ...saved,
          name: draft.name,
          slug: draft.slug,
          settings: draft.settings,
        },
        template,
        mappings,
      );
    } catch (error) {
      toast.error(error instanceof Error ? error.message : "Upload failed.");
    }
  }

  if (!template) {
    return (
      <>
        <input
          ref={fileInputRef}
          type="file"
          accept=".pdf,.docx,application/pdf,application/vnd.openxmlformats-officedocument.wordprocessingml.document"
          className="sr-only"
          onChange={(event) => {
            const file = event.target.files?.[0];
            event.target.value = "";
            if (file) void onUpload(file);
          }}
        />
        <EmptyState
          title="No template uploaded"
          message="Drop in a PDF or DOCX that uses placeholders like {{ client_full_name }}. We will detect every token and list it here."
          actionLabel="Upload template"
          onAction={() => fileInputRef.current?.click()}
        />
      </>
    );
  }

  return (
    <div className="flex h-full min-h-0 flex-col">
      <div className="border-b border-border/60 px-5 py-4">
        <p className="text-xs tracking-wide text-muted-foreground uppercase">{template.format}</p>
        <h2 className="text-sm font-semibold">{template.name}</h2>
        <p className="font-mono text-xs text-muted-foreground">{template.fileName}</p>
      </div>
      <div className="min-h-0 flex-1 overflow-auto p-6">
        <article className="mx-auto min-h-[640px] max-w-xl rounded-sm border border-border/70 bg-white px-10 py-12 text-zinc-900 shadow-xl dark:bg-zinc-50">
          <p className="text-[11px] tracking-[0.2em] text-zinc-500 uppercase">{template.fileName}</p>
          <h3 className="mt-3 text-2xl font-semibold tracking-tight">{template.name}</h3>
          <p className="mt-4 text-sm leading-6 text-zinc-600">
            Tokens detected in the file stay highlighted until each one is bound to a form field.
          </p>
          <div className="mt-8 flex flex-col gap-4">
            {template.tokens.map((token) => {
              const mapping = mappings.find((item) => item.tokenId === token.id);
              const bound = fields.find((field) => field.id === mapping?.fieldId);
              return (
                <div
                  key={token.id}
                  className={
                    bound
                      ? "rounded-lg border border-violet-200 bg-violet-50/70 p-3"
                      : "rounded-lg border border-dashed border-amber-400 bg-amber-50 p-3"
                  }
                >
                  <div className="flex items-center justify-between gap-2">
                    <code className={bound ? "text-sm text-violet-800" : "text-sm text-amber-900"}>{token.raw}</code>
                    <Badge
                      className={
                        bound
                          ? undefined
                          : "border-transparent bg-amber-500/20 text-amber-900"
                      }
                    >
                      {bound ? "Mapped" : "Unmapped"}
                    </Badge>
                  </div>
                  <Select
                    value={mapping?.fieldId ?? "none"}
                    onValueChange={(value) => mapToken(token.id, value === "none" ? null : value)}
                  >
                    <SelectTrigger className="mt-2 w-full bg-white">
                      <SelectValue placeholder="Choose a field" />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="none">Leave unmapped</SelectItem>
                      {fields.map((field) => (
                        <SelectItem key={field.id} value={field.id}>
                          {field.label} · {field.key}
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                </div>
              );
            })}
          </div>
        </article>
      </div>
    </div>
  );
}
