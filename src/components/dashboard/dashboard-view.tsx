"use client";

import { EmptyState, QueryError } from "@/components/empty-state";
import { EmptyWorkspaceSvg } from "@/components/marketing/illustrations";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Skeleton } from "@/components/ui/skeleton";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import { Textarea } from "@/components/ui/textarea";
import {
  useCreateForm,
  useDashboard,
  useDeleteForm,
  useDuplicateForm,
} from "@/hooks/use-forms";
import { aiGenerateForm } from "@/lib/api";
import type { Form, FormStatus } from "@/types/form";
import type { TrendPoint } from "@/types/submission";
import {
  Code2,
  Copy,
  FileStack,
  Files,
  Gauge,
  HardDrive,
  Layers,
  Loader2,
  MoreHorizontal,
  Plus,
  Search,
  Sparkles,
} from "lucide-react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useMemo, useState } from "react";
import { toast } from "sonner";

const statusTone: Record<FormStatus, string> = {
  active: "border-transparent bg-emerald-500/15 text-emerald-700 dark:text-emerald-300",
  draft: "border-transparent bg-amber-500/15 text-amber-800 dark:text-amber-200",
  archived: "border-transparent bg-muted text-muted-foreground",
};

function formatWhen(iso: string) {
  return new Intl.DateTimeFormat("en", {
    month: "short",
    day: "numeric",
    hour: "numeric",
    minute: "2-digit",
  }).format(new Date(iso));
}

function SubmissionsTrendChart({ data }: { data: TrendPoint[] }) {
  const max = Math.max(1, ...data.map((d) => d.count));
  return (
    <div className="flex h-36 items-end gap-1.5 pt-4" aria-label="14-day submissions trend">
      {data.map((point) => {
        const heightPct = Math.max(6, Math.round((point.count / max) * 100));
        return (
          <div key={point.date} className="group flex flex-1 flex-col items-center gap-1.5">
            <div className="relative flex h-24 w-full items-end">
              <div
                className="w-full rounded-t-md bg-primary/80 transition-colors group-hover:bg-primary"
                style={{ height: `${heightPct}%` }}
                title={`${point.date}: ${point.count} submission(s)`}
              />
            </div>
            <span className="hidden text-[10px] text-muted-foreground sm:block">
              {point.date.split(" ")[1]}
            </span>
          </div>
        );
      })}
    </div>
  );
}

export function DashboardView() {
  const { metrics, activity, forms } = useDashboard();
  const remove = useDeleteForm();
  const create = useCreateForm();
  const duplicate = useDuplicateForm();
  const router = useRouter();

  const [search, setSearch] = useState("");
  const [statusFilter, setStatusFilter] = useState<"all" | FormStatus>("all");
  const [aiOpen, setAiOpen] = useState(false);
  const [aiPrompt, setAiPrompt] = useState("");
  const [aiPending, setAiPending] = useState(false);
  const [shareForm, setShareForm] = useState<Form | null>(null);
  const [deleteTarget, setDeleteTarget] = useState<Form | null>(null);

  const filteredForms = useMemo(() => {
    const rows = forms.data ?? [];
    const q = search.trim().toLowerCase();
    return rows.filter((f) => {
      if (statusFilter !== "all" && f.status !== statusFilter) return false;
      if (!q) return true;
      return (
        f.name.toLowerCase().includes(q) ||
        f.slug.toLowerCase().includes(q) ||
        f.description.toLowerCase().includes(q)
      );
    });
  }, [forms.data, search, statusFilter]);

  async function copyText(value: string, label: string) {
    await navigator.clipboard.writeText(value);
    toast.success(`${label} copied`, { description: value });
  }

  async function handleAiGenerate(event: React.FormEvent) {
    event.preventDefault();
    if (aiPrompt.trim().length < 6) {
      toast.error("Describe the form or document you want in a few words.");
      return;
    }

    setAiPending(true);
    try {
      const res = await aiGenerateForm(aiPrompt.trim());
      toast.success(`Generated "${res.form.name}" with a mapped DOCX template!`);
      setAiOpen(false);
      setAiPrompt("");
      router.push(`/forms/${res.form.id}/edit`);
    } catch (err) {
      toast.error(err instanceof Error ? err.message : "AI generation failed");
    } finally {
      setAiPending(false);
    }
  }

  const shareUrl =
    shareForm && typeof window !== "undefined" ? `${window.location.origin}/f/${shareForm.slug}` : "";
  const embedSnippet = shareUrl
    ? `<iframe src="${shareUrl}?embed=1" width="100%" height="680" style="border:0;border-radius:16px;"></iframe>`
    : "";

  return (
    <div className="mx-auto flex w-full max-w-6xl flex-col gap-6 px-4 py-6 md:px-6">
      <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-end">
        <div>
          <h1 className="text-2xl font-semibold tracking-tight">Dashboard</h1>
          <p className="text-sm text-muted-foreground">Forms, responses, and the files they produced.</p>
        </div>
        <div className="flex flex-wrap gap-2">
          <Button variant="outline" asChild>
            <Link href="/workspace/templates">
              <Layers className="size-4" />
              Templates
            </Link>
          </Button>
          <Button variant="outline" onClick={() => setAiOpen(true)}>
            <Sparkles className="size-4 text-primary" />
            Generate with AI
          </Button>
          <Button
            disabled={create.isPending}
            onClick={() =>
              create.mutate(undefined, {
                onSuccess: (form) => router.push(`/forms/${form.id}/edit`),
                onError: (err) => toast.error(err instanceof Error ? err.message : "Could not create form"),
              })
            }
          >
            {create.isPending ? <Loader2 className="size-4 animate-spin" /> : <Plus className="size-4" />}
            New form
          </Button>
        </div>
      </div>

      {/* Metrics */}
      <section className="grid gap-3 sm:grid-cols-2 xl:grid-cols-4">
        {metrics.isError ? (
          <Card className="border-border/60 sm:col-span-2 xl:col-span-4">
            <QueryError message="Metrics could not be loaded." onRetry={() => metrics.refetch()} />
          </Card>
        ) : metrics.isLoading ? (
          Array.from({ length: 4 }).map((_, index) => <Skeleton key={index} className="h-28 rounded-xl" />)
        ) : (
          <>
            <MetricCard
              icon={FileStack}
              label="Forms created"
              value={String(metrics.data?.totalForms ?? 0)}
              hint={
                metrics.data?.usage
                  ? `Limit: ${metrics.data.usage.formsLimit > 10000 ? "Unlimited" : metrics.data.usage.formsLimit}`
                  : undefined
              }
            />
            <MetricCard
              icon={Files}
              label="Documents this month"
              value={String(metrics.data?.documentsThisMonth ?? 0)}
              hint={
                metrics.data?.usage
                  ? `of ${metrics.data.usage.documentsLimit} monthly quota`
                  : undefined
              }
            />
            <MetricCard
              icon={Gauge}
              label="Completion rate"
              value={`${Math.round((metrics.data?.responseRate ?? 0) * 100)}%`}
              hint={`${metrics.data?.totalViews ?? 0} public views`}
            />
            <MetricCard
              icon={HardDrive}
              label="Storage used"
              value={`${metrics.data?.storageUsedMb ?? 0} MB`}
              hint={`of ${metrics.data?.storageLimitMb ?? 0} MB`}
            />
          </>
        )}
      </section>

      {/* Submissions Trend + Recent Activity */}
      <section className="grid gap-4 lg:grid-cols-[minmax(0,1fr)_340px]">
        <Card className="border-border/60 bg-card/80">
          <CardHeader className="flex flex-row items-center justify-between pb-2">
            <div>
              <CardTitle className="text-base">Submissions (Last 14 days)</CardTitle>
              <p className="text-xs text-muted-foreground">Daily completed documents generated across your workspace</p>
            </div>
            <Badge variant="secondary">{metrics.data?.totalSubmissions ?? 0} total</Badge>
          </CardHeader>
          <CardContent>
            {metrics.isLoading ? (
              <Skeleton className="h-36" />
            ) : metrics.data?.trend ? (
              <SubmissionsTrendChart data={metrics.data.trend} />
            ) : null}
          </CardContent>
        </Card>

        <Card className="border-border/60 bg-card/80">
          <CardHeader>
            <CardTitle className="text-base">Recent activity</CardTitle>
          </CardHeader>
          <CardContent className="flex max-h-48 flex-col gap-2.5 overflow-y-auto">
            {activity.isError ? (
              <QueryError message="Activity could not be loaded." onRetry={() => activity.refetch()} />
            ) : activity.isLoading ? (
              Array.from({ length: 3 }).map((_, index) => <Skeleton key={index} className="h-14" />)
            ) : activity.data?.length ? (
              activity.data.slice(0, 6).map((event) => (
                <div key={event.id} className="rounded-lg border border-border/60 px-3 py-2">
                  <div className="flex items-center justify-between gap-2">
                    <p className="truncate text-sm font-medium">{event.submitterName}</p>
                    <span className="shrink-0 text-[11px] text-muted-foreground">{formatWhen(event.createdAt)}</span>
                  </div>
                  <p className="truncate text-xs text-muted-foreground">
                    {event.documentName} · {event.formName}
                  </p>
                </div>
              ))
            ) : (
              <p className="py-6 text-center text-sm text-muted-foreground">No submissions yet.</p>
            )}
          </CardContent>
        </Card>
      </section>

      {/* Forms Table */}
      <Card className="border-border/60 bg-card/80">
        <CardHeader className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
          <CardTitle className="text-base">Your Forms</CardTitle>
          <div className="flex flex-wrap items-center gap-2">
            <div className="relative flex-1 sm:w-56">
              <Search className="pointer-events-none absolute top-2.5 left-2.5 size-4 text-muted-foreground" />
              <Input
                placeholder="Search forms..."
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                className="pl-8"
              />
            </div>
            {(["all", "active", "draft", "archived"] as const).map((status) => (
              <Button
                key={status}
                size="sm"
                variant={statusFilter === status ? "default" : "outline"}
                className="capitalize"
                onClick={() => setStatusFilter(status)}
              >
                {status}
              </Button>
            ))}
          </div>
        </CardHeader>
        <CardContent>
          {forms.isError ? (
            <QueryError message="Forms could not be loaded." onRetry={() => forms.refetch()} />
          ) : forms.isLoading ? (
            <Skeleton className="h-48" />
          ) : forms.data?.length ? (
            <div className="overflow-x-auto">
              <Table className="min-w-[680px]">
                <TableHeader>
                  <TableRow>
                    <TableHead>Name</TableHead>
                    <TableHead>Status</TableHead>
                    <TableHead>Format</TableHead>
                    <TableHead>Responses</TableHead>
                    <TableHead>Updated</TableHead>
                    <TableHead className="w-12" />
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {filteredForms.length ? (
                    filteredForms.map((form) => (
                      <TableRow key={form.id}>
                        <TableCell>
                          <Link href={`/forms/${form.id}/edit`} className="font-medium hover:text-primary hover:underline">
                            {form.name}
                          </Link>
                          <p className="max-w-md truncate text-xs text-muted-foreground">{form.description}</p>
                        </TableCell>
                        <TableCell>
                          <Badge className={statusTone[form.status]}>{form.status}</Badge>
                        </TableCell>
                        <TableCell className="font-mono text-xs uppercase text-muted-foreground">
                          {form.settings.outputFormat}
                        </TableCell>
                        <TableCell>
                          <Link href={`/forms/${form.id}/submissions`} className="hover:underline">
                            {form.submissionCount}
                          </Link>
                        </TableCell>
                        <TableCell className="text-muted-foreground">{formatWhen(form.updatedAt)}</TableCell>
                        <TableCell>
                          <DropdownMenu>
                            <DropdownMenuTrigger asChild>
                              <Button variant="ghost" size="icon" aria-label={`Actions for ${form.name}`}>
                                <MoreHorizontal className="size-4" />
                              </Button>
                            </DropdownMenuTrigger>
                            <DropdownMenuContent align="end">
                              <DropdownMenuItem onSelect={() => router.push(`/forms/${form.id}/edit`)}>
                                Edit builder
                              </DropdownMenuItem>
                              <DropdownMenuItem onSelect={() => router.push(`/forms/${form.id}/submissions`)}>
                                View submissions
                              </DropdownMenuItem>
                              <DropdownMenuItem onSelect={() => setShareForm(form)}>
                                Share &amp; embed
                              </DropdownMenuItem>
                              <DropdownMenuItem onSelect={() => router.push(`/f/${form.slug}`)}>
                                Open public form
                              </DropdownMenuItem>
                              <DropdownMenuItem
                                onSelect={() =>
                                  duplicate.mutate(form.id, {
                                    onSuccess: () => toast.success(`Duplicated "${form.name}"`),
                                    onError: (err) => toast.error(err instanceof Error ? err.message : "Could not duplicate"),
                                  })
                                }
                              >
                                Duplicate
                              </DropdownMenuItem>
                              <DropdownMenuSeparator />
                              <DropdownMenuItem variant="destructive" onSelect={() => setDeleteTarget(form)}>
                                Delete
                              </DropdownMenuItem>
                            </DropdownMenuContent>
                          </DropdownMenu>
                        </TableCell>
                      </TableRow>
                    ))
                  ) : (
                    <TableRow>
                      <TableCell colSpan={6} className="py-10 text-center text-sm text-muted-foreground">
                        No forms match your filter.
                      </TableCell>
                    </TableRow>
                  )}
                </TableBody>
              </Table>
            </div>
          ) : (
            <div className="flex flex-col items-center py-6">
              <EmptyWorkspaceSvg className="mb-2 h-28 w-44" />
              <EmptyState
                title="No forms yet"
                message="Create a blank form, generate one with Gemini AI, or start from our template library."
                actionLabel="Generate with AI"
                onAction={() => setAiOpen(true)}
              />
            </div>
          )}
        </CardContent>
      </Card>

      {/* AI Form Generator Dialog */}
      <Dialog open={aiOpen} onOpenChange={setAiOpen}>
        <DialogContent className="max-w-lg">
          <DialogHeader>
            <DialogTitle className="flex items-center gap-2">
              <Sparkles className="size-4 text-primary" />
              Generate Form &amp; Template with Gemini AI
            </DialogTitle>
            <DialogDescription>
              Describe the document workflow you want. Fillnova will create the fields, draft a matching DOCX template with {"{{ tokens }}"}, and auto-map every placeholder.
            </DialogDescription>
          </DialogHeader>
          <form onSubmit={handleAiGenerate} className="space-y-4">
            <div className="space-y-2">
              <Label htmlFor="ai-prompt">What document should this form generate?</Label>
              <Textarea
                id="ai-prompt"
                rows={4}
                required
                placeholder="e.g., Mutual NDA for software consulting with company name, signer email, effective date, governing state dropdown, and e-signature."
                value={aiPrompt}
                onChange={(e) => setAiPrompt(e.target.value)}
              />
            </div>
            <div className="flex flex-wrap gap-1.5">
              {[
                "Contractor NDA with jurisdiction and signature",
                "Freelance invoice with line items and due date",
                "Client onboarding agreement with kickoff date",
              ].map((suggestion) => (
                <button
                  key={suggestion}
                  type="button"
                  onClick={() => setAiPrompt(suggestion)}
                  className="rounded-full border border-border/70 px-2.5 py-1 text-xs text-muted-foreground hover:bg-muted hover:text-foreground"
                >
                  {suggestion}
                </button>
              ))}
            </div>
            <DialogFooter>
              <Button type="button" variant="outline" onClick={() => setAiOpen(false)}>
                Cancel
              </Button>
              <Button type="submit" disabled={aiPending}>
                {aiPending ? <Loader2 className="size-4 animate-spin" /> : <Sparkles className="size-4" />}
                Generate form
              </Button>
            </DialogFooter>
          </form>
        </DialogContent>
      </Dialog>

      {/* Share & Embed Dialog */}
      <Dialog open={Boolean(shareForm)} onOpenChange={(open) => !open && setShareForm(null)}>
        <DialogContent className="max-w-lg">
          <DialogHeader>
            <DialogTitle>Share &amp; Embed · {shareForm?.name}</DialogTitle>
            <DialogDescription>
              {shareForm?.status === "active"
                ? "This form is live and ready to accept responses."
                : "Publish this form in the builder before sharing the link publicly."}
            </DialogDescription>
          </DialogHeader>
          <div className="space-y-4">
            <div className="space-y-1.5">
              <Label>Direct public link</Label>
              <div className="flex gap-2">
                <Input readOnly value={shareUrl} className="font-mono text-xs" />
                <Button variant="outline" onClick={() => void copyText(shareUrl, "Public link")}>
                  <Copy className="size-4" />
                </Button>
              </div>
            </div>
            <div className="space-y-1.5">
              <Label className="flex items-center gap-1.5">
                <Code2 className="size-3.5" /> Embed iframe snippet
              </Label>
              <Textarea readOnly rows={3} value={embedSnippet} className="font-mono text-xs" />
              <Button variant="outline" size="sm" onClick={() => void copyText(embedSnippet, "Embed code")}>
                <Copy className="size-3.5" />
                Copy embed snippet
              </Button>
            </div>
          </div>
        </DialogContent>
      </Dialog>

      {/* Delete Confirmation Dialog */}
      <Dialog open={Boolean(deleteTarget)} onOpenChange={(open) => !open && setDeleteTarget(null)}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Delete &ldquo;{deleteTarget?.name}&rdquo;?</DialogTitle>
            <DialogDescription>
              This permanently removes the form, uploaded template, and all generated submissions. This action cannot be undone.
            </DialogDescription>
          </DialogHeader>
          <DialogFooter>
            <Button variant="outline" onClick={() => setDeleteTarget(null)}>
              Cancel
            </Button>
            <Button
              variant="destructive"
              disabled={remove.isPending}
              onClick={() => {
                if (!deleteTarget) return;
                remove.mutate(deleteTarget.id, {
                  onSuccess: () => {
                    toast.success(`${deleteTarget.name} deleted`);
                    setDeleteTarget(null);
                  },
                });
              }}
            >
              {remove.isPending ? <Loader2 className="size-4 animate-spin" /> : null}
              Delete form
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  );
}

function MetricCard({
  icon: Icon,
  label,
  value,
  hint,
}: {
  icon: typeof Files;
  label: string;
  value: string;
  hint?: string;
}) {
  return (
    <Card className="border-border/60 bg-card/80">
      <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
        <CardTitle className="text-sm font-medium text-muted-foreground">{label}</CardTitle>
        <Icon className="size-4 text-primary" />
      </CardHeader>
      <CardContent>
        <p className="text-2xl font-semibold tracking-tight">{value}</p>
        {hint ? <p className="text-xs text-muted-foreground">{hint}</p> : null}
      </CardContent>
    </Card>
  );
}
