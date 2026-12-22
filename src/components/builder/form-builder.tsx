"use client";

import { BuilderSettings } from "@/components/builder/builder-settings";
import { FieldList } from "@/components/builder/field-list";
import { TemplateMapper } from "@/components/builder/template-mapper";
import { QueryError } from "@/components/empty-state";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Skeleton } from "@/components/ui/skeleton";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { useFormBuilder, usePublishForm, useUpdateFormDraft } from "@/hooks/use-forms";
import { useBuilderStore } from "@/store/useBuilderStore";
import { ExternalLink, Loader2, Save } from "lucide-react";
import Link from "next/link";
import { useEffect, useRef, useState } from "react";
import { toast } from "sonner";

export function FormBuilder({ formId }: { formId: string }) {
  const load = useBuilderStore((state) => state.load);
  const name = useBuilderStore((state) => state.name);
  const slug = useBuilderStore((state) => state.slug);
  const description = useBuilderStore((state) => state.description);
  const status = useBuilderStore((state) => state.status);
  const fields = useBuilderStore((state) => state.fields);
  const template = useBuilderStore((state) => state.template);
  const mappings = useBuilderStore((state) => state.mappings);
  const settings = useBuilderStore((state) => state.settings);
  const isDirty = useBuilderStore((state) => state.isDirty);
  const updateMeta = useBuilderStore((state) => state.updateMeta);

  const { form: formQuery, template: templateQuery, mappings: mappingQuery } = useFormBuilder(formId);
  const publish = usePublishForm();
  const saveDraft = useUpdateFormDraft();
  const [panel, setPanel] = useState("fields");
  const loadedId = useRef<string | null>(null);

  useEffect(() => {
    loadedId.current = null;
  }, [formId]);

  useEffect(() => {
    if (!formQuery.data || loadedId.current === formId) return;
    if (templateQuery.isLoading || mappingQuery.isLoading) return;
    load(formQuery.data, templateQuery.data ?? null, mappingQuery.data ?? []);
    loadedId.current = formId;
  }, [
    formId,
    formQuery.data,
    templateQuery.data,
    mappingQuery.data,
    templateQuery.isLoading,
    mappingQuery.isLoading,
    load,
  ]);

  const templateTokens = template?.tokens ?? [];
  const mappedTokens = templateTokens.filter((token) =>
    Boolean(mappings.find((mapping) => mapping.tokenId === token.id)?.fieldId),
  ).length;
  const totalTokens = templateTokens.length;
  const canPublish = Boolean(template) && totalTokens > 0 && mappedTokens === totalTokens;

  function handleSaveDraft(nextStatus?: "draft" | "active" | "archived") {
    saveDraft.mutate(
      {
        id: formId,
        payload: {
          name,
          slug,
          description,
          status: nextStatus ?? status,
          fields,
          settings,
          mappings,
        },
      },
      {
        onSuccess: (updated) => {
          const byKey = new Map(updated.fields.map((f) => [f.key, f.id]));
          const remapped = mappings.map((m) => {
            const oldField = fields.find((f) => f.id === m.fieldId);
            return oldField && byKey.has(oldField.key) ? { ...m, fieldId: byKey.get(oldField.key)! } : m;
          });
          load(updated, template, remapped);
          toast.success(nextStatus === "draft" ? "Form unpublished to draft." : "Draft saved.");
        },
        onError: (err) => toast.error(err instanceof Error ? err.message : "Could not save draft"),
      },
    );
  }

  if (formQuery.isLoading || templateQuery.isLoading || mappingQuery.isLoading) {
    return (
      <div className="grid h-full lg:grid-cols-[310px_minmax(0,1fr)_310px]">
        <Skeleton className="m-4" />
        <Skeleton className="m-4" />
        <Skeleton className="m-4" />
      </div>
    );
  }

  if (formQuery.isError) {
    return (
      <QueryError
        message="The builder could not load this form."
        onRetry={() => {
          void formQuery.refetch();
          void templateQuery.refetch();
          void mappingQuery.refetch();
        }}
      />
    );
  }

  if (!formQuery.data) {
    return (
      <div className="flex h-full flex-col items-center justify-center gap-3">
        <p className="text-sm text-muted-foreground">That form is not in this workspace.</p>
        <Button asChild>
          <Link href="/dashboard">Back to dashboard</Link>
        </Button>
      </div>
    );
  }

  return (
    <div className="flex h-full min-h-0 flex-col overflow-hidden">
      <div className="flex shrink-0 flex-wrap items-center justify-between gap-3 border-b border-border/60 bg-background px-4 py-2.5">
        <div className="flex min-w-0 flex-1 items-center gap-2.5">
          <Input
            aria-label="Form title"
            value={name}
            onChange={(e) => updateMeta({ name: e.target.value })}
            className="h-8 max-w-xs border-transparent bg-transparent px-1.5 text-base font-semibold hover:border-border focus:border-input focus:bg-background"
          />
          <Badge variant="secondary" className="capitalize">
            {status}
          </Badge>
          {isDirty ? (
            <span className="hidden text-xs text-amber-600 dark:text-amber-400 sm:inline">
              Unsaved changes
            </span>
          ) : null}
        </div>

        <div className="flex flex-wrap items-center gap-2">
          {status === "active" ? (
            <Button variant="ghost" size="sm" asChild>
              <Link href={`/f/${slug}`} target="_blank">
                <ExternalLink className="size-3.5" />
                Public link
              </Link>
            </Button>
          ) : null}
          <Button variant="outline" size="sm" asChild>
            <Link href={`/forms/${formId}/submissions`}>Submissions</Link>
          </Button>
          <Button
            variant="outline"
            size="sm"
            disabled={saveDraft.isPending}
            onClick={() => handleSaveDraft()}
          >
            {saveDraft.isPending ? <Loader2 className="size-3.5 animate-spin" /> : <Save className="size-3.5" />}
            Save
          </Button>
          {status === "active" ? (
            <Button
              variant="secondary"
              size="sm"
              disabled={saveDraft.isPending}
              onClick={() => handleSaveDraft("draft")}
            >
              Unpublish
            </Button>
          ) : null}
          <Button
            size="sm"
            disabled={!canPublish || publish.isPending}
            title={
              !canPublish
                ? "Upload a template and map all detected {{ tokens }} to publish."
                : "Publish live public form"
            }
            onClick={() =>
              publish.mutate(
                { id: formId, mappings },
                {
                  onSuccess: (updated) => {
                    const byKey = new Map(updated.fields.map((f) => [f.key, f.id]));
                    const remapped = mappings.map((m) => {
                      const oldField = fields.find((f) => f.id === m.fieldId);
                      return oldField && byKey.has(oldField.key) ? { ...m, fieldId: byKey.get(oldField.key)! } : m;
                    });
                    load(updated, template, remapped);
                    toast.success("Form published. The public link is live!");
                  },
                  onError: (err) => toast.error(err instanceof Error ? err.message : "Publish failed"),
                },
              )
            }
          >
            {publish.isPending ? <Loader2 className="size-3.5 animate-spin" /> : null}
            {status === "active" ? "Update live" : "Publish"}
          </Button>
        </div>
      </div>

      <div className="hidden min-h-0 flex-1 overflow-hidden lg:grid lg:grid-cols-[310px_minmax(0,1fr)_310px]">
        <section className="h-full min-h-0 overflow-hidden border-r border-border/60">
          <FieldList />
        </section>
        <section className="h-full min-h-0 overflow-hidden bg-muted/30">
          <TemplateMapper baseForm={formQuery.data} />
        </section>
        <section className="h-full min-h-0 overflow-hidden border-l border-border/60">
          <BuilderSettings formId={formId} />
        </section>
      </div>

      <Tabs value={panel} onValueChange={setPanel} className="flex min-h-0 flex-1 flex-col gap-0 overflow-hidden lg:hidden">
        <TabsList className="mx-3 mt-2 shrink-0 w-[calc(100%-1.5rem)]">
          <TabsTrigger value="fields">Fields ({fields.length})</TabsTrigger>
          <TabsTrigger value="template">
            Template {totalTokens > 0 ? `(${mappedTokens}/${totalTokens})` : ""}
          </TabsTrigger>
          <TabsTrigger value="settings">Settings</TabsTrigger>
        </TabsList>
        <TabsContent value="fields" className="min-h-0 flex-1 overflow-hidden">
          <FieldList />
        </TabsContent>
        <TabsContent value="template" className="min-h-0 flex-1 overflow-hidden bg-muted/30">
          <TemplateMapper baseForm={formQuery.data} />
        </TabsContent>
        <TabsContent value="settings" className="min-h-0 flex-1 overflow-hidden">
          <BuilderSettings formId={formId} />
        </TabsContent>
      </Tabs>
    </div>
  );
}
