"use client";

import { EmptyState, QueryError } from "@/components/empty-state";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { Skeleton } from "@/components/ui/skeleton";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import { useCreateForm, useDashboard, useDeleteForm } from "@/hooks/use-forms";
import type { FormStatus } from "@/types/form";
import { FileStack, Files, Gauge, HardDrive, MoreHorizontal } from "lucide-react";
import { useRouter } from "next/navigation";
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

export function DashboardView() {
  const { metrics, activity, forms } = useDashboard();
  const remove = useDeleteForm();
  const create = useCreateForm();
  const router = useRouter();

  async function copyLink(slug: string) {
    const url = `${window.location.origin}/f/${slug}`;
    await navigator.clipboard.writeText(url);
    toast.success("Share link copied", { description: url });
  }

  return (
    <div className="mx-auto flex w-full max-w-6xl flex-col gap-6 px-4 py-6 md:px-6">
      <div>
        <h1 className="text-2xl font-semibold tracking-tight">Dashboard</h1>
        <p className="text-sm text-muted-foreground">Forms, responses, and the files they produced.</p>
      </div>

      <section className="grid gap-3 sm:grid-cols-2 xl:grid-cols-4">
        {metrics.isError ? (
          <Card className="border-border/60 sm:col-span-2 xl:col-span-4">
            <QueryError message="Metrics could not be loaded." onRetry={() => metrics.refetch()} />
          </Card>
        ) : metrics.isLoading ? (
          Array.from({ length: 4 }).map((_, index) => <Skeleton key={index} className="h-28 rounded-xl" />)
        ) : (
          <>
            <MetricCard icon={FileStack} label="Forms created" value={String(metrics.data?.totalForms ?? 0)} />
            <MetricCard icon={Files} label="Documents this month" value={String(metrics.data?.documentsThisMonth ?? 0)} />
            <MetricCard
              icon={Gauge}
              label="Response rate"
              value={`${Math.round((metrics.data?.responseRate ?? 0) * 100)}%`}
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

      <section className="grid gap-4 lg:grid-cols-[320px_minmax(0,1fr)]">
        <Card className="border-border/60 bg-card/80">
          <CardHeader>
            <CardTitle className="text-base">Recent activity</CardTitle>
          </CardHeader>
          <CardContent className="flex flex-col gap-3">
            {activity.isError ? (
              <QueryError message="Activity could not be loaded." onRetry={() => activity.refetch()} />
            ) : activity.isLoading ? (
              Array.from({ length: 3 }).map((_, index) => <Skeleton key={index} className="h-14" />)
            ) : activity.data?.length ? (
              activity.data.map((event) => (
                <div key={event.id} className="rounded-lg border border-border/60 px-3 py-2">
                  <p className="text-sm font-medium">{event.submitterName}</p>
                  <p className="text-xs text-muted-foreground">
                    {event.documentName} · {event.formName}
                  </p>
                  <p className="mt-1 text-[11px] text-muted-foreground">{formatWhen(event.createdAt)}</p>
                </div>
              ))
            ) : (
              <p className="py-6 text-center text-sm text-muted-foreground">No activity yet.</p>
            )}
          </CardContent>
        </Card>

        <Card className="border-border/60 bg-card/80">
          <CardHeader>
            <CardTitle className="text-base">Forms</CardTitle>
          </CardHeader>
          <CardContent>
            {forms.isError ? (
              <QueryError message="Forms could not be loaded." onRetry={() => forms.refetch()} />
            ) : forms.isLoading ? (
              <Skeleton className="h-48" />
            ) : forms.data?.length ? (
              <div className="overflow-x-auto">
                <Table className="min-w-[640px]">
                  <TableHeader>
                    <TableRow>
                      <TableHead>Name</TableHead>
                      <TableHead>Status</TableHead>
                      <TableHead>Responses</TableHead>
                      <TableHead>Updated</TableHead>
                      <TableHead className="w-12" />
                    </TableRow>
                  </TableHeader>
                  <TableBody>
                    {forms.data.map((form) => (
                      <TableRow key={form.id}>
                        <TableCell>
                          <p className="font-medium">{form.name}</p>
                          <p className="text-xs text-muted-foreground">{form.description}</p>
                        </TableCell>
                        <TableCell>
                          <Badge className={statusTone[form.status]}>{form.status}</Badge>
                        </TableCell>
                        <TableCell>{form.submissionCount}</TableCell>
                        <TableCell className="text-muted-foreground">{formatWhen(form.updatedAt)}</TableCell>
                        <TableCell>
                          <DropdownMenu>
                            <DropdownMenuTrigger asChild>
                              <Button variant="ghost" size="icon" aria-label={`Actions for ${form.name}`}>
                                <MoreHorizontal />
                              </Button>
                            </DropdownMenuTrigger>
                            <DropdownMenuContent align="end">
                              <DropdownMenuItem onSelect={() => router.push(`/forms/${form.id}/edit`)}>
                                Edit builder
                              </DropdownMenuItem>
                              <DropdownMenuItem onSelect={() => router.push(`/forms/${form.id}/edit`)}>
                                View mapping
                              </DropdownMenuItem>
                              <DropdownMenuItem onSelect={() => copyLink(form.slug)}>Copy shareable link</DropdownMenuItem>
                              <DropdownMenuItem onSelect={() => router.push(`/f/${form.slug}`)}>
                                Preview template
                              </DropdownMenuItem>
                              <DropdownMenuItem
                                variant="destructive"
                                onSelect={() =>
                                  remove.mutate(form.id, {
                                    onSuccess: () => toast.success(`${form.name} deleted`),
                                  })
                                }
                              >
                                Delete
                              </DropdownMenuItem>
                            </DropdownMenuContent>
                          </DropdownMenu>
                        </TableCell>
                      </TableRow>
                    ))}
                  </TableBody>
                </Table>
              </div>
            ) : (
              <EmptyState
                title="No forms yet"
                message="Create a form, upload a document template, and start collecting completed files."
                actionLabel="Create a form"
                onAction={() =>
                  create.mutate(undefined, {
                    onSuccess: (form) => router.push(`/forms/${form.id}/edit`),
                  })
                }
              />
            )}
          </CardContent>
        </Card>
      </section>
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
