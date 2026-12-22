"use client";

import { BuilderSettings } from "@/components/builder/builder-settings";
import { FieldList } from "@/components/builder/field-list";
import { TemplateMapper } from "@/components/builder/template-mapper";
import { QueryError } from "@/components/empty-state";
import { Button } from "@/components/ui/button";
import { Skeleton } from "@/components/ui/skeleton";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { useFormBuilder, usePublishForm } from "@/hooks/use-forms";
import { useBuilderStore } from "@/store/useBuilderStore";
import { motion } from "framer-motion";
import Link from "next/link";
import { useEffect, useRef, useState } from "react";
import { toast } from "sonner";

export function FormBuilder({ formId }: { formId: string }) {
  const load = useBuilderStore((state) => state.load);
  const name = useBuilderStore((state) => state.name);
  const template = useBuilderStore((state) => state.template);
  const mappings = useBuilderStore((state) => state.mappings);
  const { form: formQuery, template: templateQuery, mappings: mappingQuery } = useFormBuilder(formId);
  const publish = usePublishForm();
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
  }, [formId, formQuery.data, templateQuery.data, mappingQuery.data, templateQuery.isLoading, mappingQuery.isLoading, load]);

  const canPublish =
    Boolean(template) &&
    (template?.tokens.length ?? 0) > 0 &&
    (template?.tokens.every((token) => Boolean(mappings.find((mapping) => mapping.tokenId === token.id)?.fieldId)) ??
      false);

  if (formQuery.isLoading || templateQuery.isLoading || mappingQuery.isLoading) {
    return (
      <div className="grid h-[calc(100vh-3.5rem)] lg:grid-cols-[300px_minmax(0,1fr)_300px]">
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
      <div className="flex h-[calc(100vh-3.5rem)] flex-col items-center justify-center gap-3">
        <p className="text-sm text-muted-foreground">That form is not in this workspace.</p>
        <Button asChild>
          <Link href="/dashboard">Back to dashboard</Link>
        </Button>
      </div>
    );
  }

  return (
    <div className="flex h-[calc(100vh-3.5rem)] flex-col">
      <div className="flex flex-wrap items-center justify-between gap-3 border-b border-border/60 px-4 py-3">
        <div className="min-w-0">
          <h1 className="truncate text-base font-semibold">{name || formQuery.data.name}</h1>
          <p className="text-xs text-muted-foreground">Map fields to template tokens.</p>
        </div>
        <div className="flex shrink-0 gap-2">
          <Button variant="outline" asChild>
            <Link href={`/forms/${formId}/submissions`}>View submissions</Link>
          </Button>
          <Button
            disabled={!canPublish || publish.isPending}
            onClick={() =>
              publish.mutate(
                { id: formId, mappings },
                { onSuccess: () => toast.success("Form published. The public link is live.") },
              )
            }
          >
            Publish
          </Button>
        </div>
      </div>

      <div className="hidden min-h-0 flex-1 lg:grid lg:grid-cols-[300px_minmax(0,1fr)_300px]">
        <section className="min-h-0 border-r border-border/60">
          <FieldList />
        </section>
        <section className="min-h-0 bg-muted/30">
          <TemplateMapper baseForm={formQuery.data} />
        </section>
        <section className="min-h-0 border-l border-border/60">
          <BuilderSettings />
        </section>
      </div>

      <Tabs value={panel} onValueChange={setPanel} className="flex min-h-0 flex-1 gap-0 lg:hidden">
        <TabsList className="mx-3 mt-2 w-[calc(100%-1.5rem)]">
          <TabsTrigger value="fields">Fields</TabsTrigger>
          <TabsTrigger value="template">Template</TabsTrigger>
          <TabsTrigger value="settings">Settings</TabsTrigger>
        </TabsList>
        <TabsContent value="fields" className="min-h-0 overflow-auto">
          <PanelFade>
            <FieldList />
          </PanelFade>
        </TabsContent>
        <TabsContent value="template" className="min-h-0 overflow-auto">
          <PanelFade>
            <TemplateMapper baseForm={formQuery.data} />
          </PanelFade>
        </TabsContent>
        <TabsContent value="settings" className="min-h-0 overflow-auto">
          <PanelFade>
            <BuilderSettings />
          </PanelFade>
        </TabsContent>
      </Tabs>
    </div>
  );
}

function PanelFade({ children }: { children: React.ReactNode }) {
  return (
    <motion.div
      initial={{ opacity: 0, y: 6 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.16 }}
      className="h-full"
    >
      {children}
    </motion.div>
  );
}
