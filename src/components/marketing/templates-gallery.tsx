"use client";

import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardFooter, CardHeader, CardTitle } from "@/components/ui/card";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { Skeleton } from "@/components/ui/skeleton";
import { cloneStarterTemplate, fetchStarterTemplates } from "@/lib/api";
import { getStoredToken } from "@/store/useAuthStore";
import type { StarterTemplateItem } from "@/types/auth";
import { useQuery } from "@tanstack/react-query";
import { ArrowRight, FileText, Loader2 } from "lucide-react";
import { useRouter } from "next/navigation";
import { useMemo, useState } from "react";
import { toast } from "sonner";

export function TemplatesGallery() {
  const router = useRouter();
  const [category, setCategory] = useState("all");
  const [preview, setPreview] = useState<StarterTemplateItem | null>(null);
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
    if (category === "all") return rows;
    return rows.filter((t) => t.category === category);
  }, [templatesQuery.data, category]);

  async function handleUseTemplate(item: StarterTemplateItem) {
    if (!getStoredToken()) {
      router.push(`/register?template=${encodeURIComponent(item.slug)}`);
      return;
    }

    setCloningSlug(item.slug);
    try {
      const form = await cloneStarterTemplate(item.slug);
      toast.success(`Created "${form.name}" from template`);
      router.push(`/forms/${form.id}/edit`);
    } catch (error) {
      toast.error(error instanceof Error ? error.message : "Could not clone template");
    } finally {
      setCloningSlug(null);
    }
  }

  return (
    <>
      <div className="mt-8 flex flex-wrap gap-2">
        {categories.map((cat) => (
          <Button
            key={cat}
            size="sm"
            variant={category === cat ? "default" : "outline"}
            onClick={() => setCategory(cat)}
          >
            {cat === "all" ? "All categories" : cat}
          </Button>
        ))}
      </div>

      <div className="mt-8 grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
        {templatesQuery.isLoading
          ? Array.from({ length: 6 }).map((_, i) => <Skeleton key={i} className="h-56 rounded-xl" />)
          : visible.map((item) => (
              <Card key={item.id} className="flex flex-col justify-between border-border/60 bg-card/80">
                <CardHeader>
                  <div className="flex items-center justify-between gap-2">
                    <Badge variant="secondary">{item.category}</Badge>
                    <span className="font-mono text-xs text-muted-foreground uppercase">{item.format}</span>
                  </div>
                  <CardTitle className="mt-3 text-lg">{item.title}</CardTitle>
                </CardHeader>
                <CardContent>
                  <p className="text-sm leading-6 text-muted-foreground">{item.description}</p>
                  <p className="mt-3 text-xs text-muted-foreground">{item.fieldCount} pre-mapped fields included</p>
                </CardContent>
                <CardFooter className="flex gap-2">
                  <Button variant="outline" size="sm" className="flex-1" onClick={() => setPreview(item)}>
                    <FileText className="size-3.5" />
                    Inspect
                  </Button>
                  <Button
                    size="sm"
                    className="flex-1"
                    disabled={cloningSlug === item.slug}
                    onClick={() => void handleUseTemplate(item)}
                  >
                    {cloningSlug === item.slug ? <Loader2 className="size-3.5 animate-spin" /> : null}
                    Use template
                    <ArrowRight className="size-3.5" />
                  </Button>
                </CardFooter>
              </Card>
            ))}
      </div>

      <Dialog open={Boolean(preview)} onOpenChange={(open) => !open && setPreview(null)}>
        <DialogContent className="max-w-lg">
          <DialogHeader>
            <DialogTitle>{preview?.title}</DialogTitle>
            <DialogDescription>{preview?.description}</DialogDescription>
          </DialogHeader>
          <div className="max-h-72 space-y-2 overflow-y-auto py-2">
            {preview?.fields.map((field) => (
              <div
                key={field.key}
                className="flex items-center justify-between rounded-lg border border-border/60 px-3 py-2 text-sm"
              >
                <div>
                  <p className="font-medium">{field.label}</p>
                  <code className="text-xs text-primary">{`{{ ${field.key} }}`}</code>
                </div>
                <Badge variant="outline" className="capitalize">
                  {field.type}
                </Badge>
              </div>
            ))}
          </div>
          <DialogFooter>
            <Button variant="outline" onClick={() => setPreview(null)}>
              Close
            </Button>
            {preview ? (
              <Button onClick={() => void handleUseTemplate(preview)}>
                Clone to workspace
                <ArrowRight className="size-4" />
              </Button>
            ) : null}
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </>
  );
}
