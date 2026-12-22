"use client";

import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardFooter, CardHeader, CardTitle } from "@/components/ui/card";
import { Skeleton } from "@/components/ui/skeleton";
import { cloneStarterTemplate, fetchStarterTemplates } from "@/lib/api";
import { useQuery, useQueryClient } from "@tanstack/react-query";
import { ArrowRight, Layers, Loader2 } from "lucide-react";
import { useRouter } from "next/navigation";
import { useMemo, useState } from "react";
import { toast } from "sonner";

export default function WorkspaceTemplatesPage() {
  const router = useRouter();
  const queryClient = useQueryClient();
  const [category, setCategory] = useState("all");
  const [cloningSlug, setCloningSlug] = useState<string | null>(null);

  const templatesQuery = useQuery({
    queryKey: ["starter-templates"],
    queryFn: () => fetchStarterTemplates(),
  });

  const categories = useMemo(() => {
    const set = new Set((templatesQuery.data ?? []).map((t) => t.category));
    return ["all", ...Array.from(set)];
  }, [templatesQuery.data]);

  const visible = useMemo(() => {
    const rows = templatesQuery.data ?? [];
    return category === "all" ? rows : rows.filter((t) => t.category === category);
  }, [templatesQuery.data, category]);

  async function clone(slug: string) {
    setCloningSlug(slug);
    try {
      const form = await cloneStarterTemplate(slug);
      await queryClient.invalidateQueries({ queryKey: ["forms"] });
      await queryClient.invalidateQueries({ queryKey: ["metrics"] });
      toast.success(`Cloned "${form.name}" into your workspace`);
      router.push(`/forms/${form.id}/edit`);
    } catch (err) {
      toast.error(err instanceof Error ? err.message : "Could not clone template");
    } finally {
      setCloningSlug(null);
    }
  }

  return (
    <div className="mx-auto flex w-full max-w-6xl flex-col gap-6 px-4 py-6 md:px-6">
      <div>
        <h1 className="flex items-center gap-2 text-2xl font-semibold tracking-tight">
          <Layers className="size-5 text-primary" />
          Template Library
        </h1>
        <p className="text-sm text-muted-foreground">
          Launch a ready-made document workflow in one click—fields, DOCX file, and token mappings pre-wired.
        </p>
      </div>

      <div className="flex flex-wrap gap-2">
        {categories.map((cat) => (
          <Button
            key={cat}
            size="sm"
            variant={category === cat ? "default" : "outline"}
            onClick={() => setCategory(cat)}
          >
            {cat === "all" ? "All" : cat}
          </Button>
        ))}
      </div>

      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
        {templatesQuery.isLoading
          ? Array.from({ length: 6 }).map((_, i) => <Skeleton key={i} className="h-52 rounded-xl" />)
          : visible.map((tpl) => (
              <Card key={tpl.id} className="flex flex-col justify-between border-border/60 bg-card/80">
                <CardHeader>
                  <div className="flex items-center justify-between">
                    <Badge variant="secondary">{tpl.category}</Badge>
                    <span className="font-mono text-xs text-muted-foreground uppercase">{tpl.format}</span>
                  </div>
                  <CardTitle className="mt-2 text-base">{tpl.title}</CardTitle>
                </CardHeader>
                <CardContent>
                  <p className="text-sm leading-6 text-muted-foreground">{tpl.description}</p>
                  <p className="mt-2 text-xs text-muted-foreground">{tpl.fieldCount} fields · Ready to publish</p>
                </CardContent>
                <CardFooter>
                  <Button
                    className="w-full"
                    disabled={cloningSlug === tpl.slug}
                    onClick={() => void clone(tpl.slug)}
                  >
                    {cloningSlug === tpl.slug ? <Loader2 className="size-4 animate-spin" /> : null}
                    Use this template
                    <ArrowRight className="size-4" />
                  </Button>
                </CardFooter>
              </Card>
            ))}
      </div>
    </div>
  );
}
