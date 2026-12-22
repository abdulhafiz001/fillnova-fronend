"use client";

import { EmptyState } from "@/components/empty-state";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { aiSuggestFields, syncFields, uploadTemplate } from "@/lib/api";
import { useBuilderStore } from "@/store/useBuilderStore";
import type { Form } from "@/types/form";
import { Loader2, Sparkles, Upload } from "lucide-react";
import { useRef, useState } from "react";
import { toast } from "sonner";

export function TemplateMapper({ baseForm }: { baseForm: Form }) {
  const template = useBuilderStore((state) => state.template);
  const fields = useBuilderStore((state) => state.fields);
  const mappings = useBuilderStore((state) => state.mappings);
  const mapToken = useBuilderStore((state) => state.mapToken);
  const replaceFields = useBuilderStore((state) => state.replaceFields);
  const load = useBuilderStore((state) => state.load);
  const fileInputRef = useRef<HTMLInputElement>(null);

  const [uploading, setUploading] = useState(false);
  const [aiSuggesting, setAiSuggesting] = useState(false);

  async function onUpload(file: File) {
    const ext = file.name.toLowerCase();
    if (!ext.endsWith(".docx") && !ext.endsWith(".pdf")) {
      toast.error("Please upload a .docx or .pdf template file.");
      return;
    }

    setUploading(true);
    try {
      const draft = useBuilderStore.getState();
      const saved = await syncFields(baseForm.id, draft.fields);
      const { template: nextTemplate, mappings: nextMappings } = await uploadTemplate(saved.id, file);
      if (!nextTemplate.tokens.length) {
        toast.warning("Template uploaded, but no {{ tokens }} were detected. Add {{ field_key }} placeholders in your file.");
      } else {
        toast.success(`Detected ${nextTemplate.tokens.length} token(s) in ${nextTemplate.fileName}`);
      }
      load(
        {
          ...saved,
          name: draft.name,
          slug: draft.slug,
          description: draft.description,
          settings: draft.settings,
        },
        nextTemplate,
        nextMappings,
      );
    } catch (error) {
      toast.error(error instanceof Error ? error.message : "Upload failed.");
    } finally {
      setUploading(false);
    }
  }

  async function handleAiSuggestFields() {
    setAiSuggesting(true);
    try {
      const res = await aiSuggestFields(baseForm.id);
      replaceFields(res.fields);
      const draft = useBuilderStore.getState();
      const saved = await syncFields(baseForm.id, draft.fields);
      const byKey = new Map(saved.fields.map((f) => [f.key, f.id]));
      const nextMappings = (draft.template?.tokens ?? []).map((tok) => ({
        tokenId: tok.id,
        fieldId: byKey.get(tok.key) ?? null,
      }));
      load(
        {
          ...saved,
          name: draft.name,
          slug: draft.slug,
          description: draft.description,
          settings: draft.settings,
        },
        draft.template,
        nextMappings,
      );
      toast.success(`Created & auto-mapped ${saved.fields.length} field(s) with Gemini AI`);
    } catch (err) {
      toast.error(err instanceof Error ? err.message : "Could not generate fields from template");
    } finally {
      setAiSuggesting(false);
    }
  }

  const fileInput = (
    <input
      ref={fileInputRef}
      type="file"
      accept=".pdf,.docx,application/pdf,application/vnd.openxmlformats-officedocument.wordprocessingml.document"
      className="hidden"
      onChange={(event) => {
        const file = event.target.files?.[0];
        event.target.value = "";
        if (file) void onUpload(file);
      }}
    />
  );

  if (!template) {
    return (
      <>
        {fileInput}
        <EmptyState
          title={uploading ? "Extracting tokens..." : "No template uploaded"}
          message="Drop in a DOCX or PDF that uses placeholders like {{ client_full_name }}. We inspect headers, footers, and body text automatically."
          actionLabel={uploading ? "Uploading..." : "Upload template"}
          onAction={() => !uploading && fileInputRef.current?.click()}
        />
      </>
    );
  }

  const tokens = template.tokens ?? [];
  const mappedCount = tokens.filter((t) =>
    Boolean(mappings.find((m) => m.tokenId === t.id)?.fieldId),
  ).length;

  return (
    <div className="relative flex h-full min-h-0 flex-col overflow-hidden">
      {fileInput}
      <div className="flex shrink-0 flex-wrap items-center justify-between gap-3 border-b border-border/60 bg-background/60 px-5 py-3.5">
        <div className="min-w-0">
          <div className="flex items-center gap-2">
            <Badge variant="secondary" className="font-mono text-[10px] uppercase">
              {template.format}
            </Badge>
            <h2 className="truncate text-sm font-semibold">{template.name}</h2>
          </div>
          <p className="truncate font-mono text-xs text-muted-foreground">
            {template.fileName} · {mappedCount}/{tokens.length} tokens mapped
          </p>
        </div>

        <div className="flex flex-wrap gap-2">
          <Button
            variant="outline"
            size="sm"
            disabled={aiSuggesting}
            onClick={() => void handleAiSuggestFields()}
          >
            {aiSuggesting ? <Loader2 className="size-3.5 animate-spin" /> : <Sparkles className="size-3.5 text-primary" />}
            AI Auto-Create Fields
          </Button>
          <Button
            variant="outline"
            size="sm"
            disabled={uploading}
            onClick={() => fileInputRef.current?.click()}
          >
            {uploading ? <Loader2 className="size-3.5 animate-spin" /> : <Upload className="size-3.5" />}
            Replace file
          </Button>
        </div>
      </div>

      <div className="min-h-0 flex-1 overflow-y-auto p-6 pb-10">
        <article className="mx-auto max-w-xl rounded-xl border border-border/70 bg-white px-8 py-10 text-zinc-900 shadow-lg dark:bg-zinc-50 sm:px-10">
          <p className="text-[11px] tracking-[0.2em] text-zinc-500 uppercase">{template.fileName}</p>
          <h3 className="mt-2 text-2xl font-semibold tracking-tight">{template.name}</h3>
          <p className="mt-3 text-sm leading-6 text-zinc-600">
            Bind every placeholder below to a form field. Once all tokens are mapped, click <strong>Publish</strong> to make your form live.
          </p>
          <div className="mt-6 flex flex-col gap-3.5">
            {tokens.length === 0 ? (
              <div className="rounded-lg border border-dashed border-amber-400 bg-amber-50 p-4 text-sm text-amber-900">
                No <code>{"{{ tokens }}"}</code> were found in this file. Add placeholders like{" "}
                <code>{"{{ client_full_name }}"}</code> and click <strong>Replace file</strong>.
              </div>
            ) : (
              tokens.map((token) => {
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
                      <code className={bound ? "text-sm text-violet-800" : "text-sm text-amber-900"}>
                        {token.raw}
                      </code>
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
              })
            )}
          </div>
        </article>
      </div>
    </div>
  );
}
