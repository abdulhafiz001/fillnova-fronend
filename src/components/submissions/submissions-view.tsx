"use client";

import { EmptyState, QueryError } from "@/components/empty-state";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { Skeleton } from "@/components/ui/skeleton";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import { useForm } from "@/hooks/use-forms";
import { localCalendarDay, useSubmissions } from "@/hooks/use-submissions";
import type { Submission } from "@/types/submission";
import Link from "next/link";
import { useMemo, useState } from "react";
import { toast } from "sonner";

export function SubmissionsView({ formId }: { formId: string }) {
  const formQuery = useForm(formId);
  const submissions = useSubmissions(formId);
  const [query, setQuery] = useState("");
  const [from, setFrom] = useState("");
  const [to, setTo] = useState("");
  const [preview, setPreview] = useState<Submission | null>(null);

  const filtered = useMemo(() => {
    const rows = submissions.data ?? [];
    const needle = query.trim().toLowerCase();
    return rows.filter((submission) => {
      const day = localCalendarDay(submission.createdAt);
      if (from && day < from) return false;
      if (to && day > to) return false;
      if (!needle) return true;
      return (
        submission.submitterName.toLowerCase().includes(needle) ||
        submission.submitterEmail.toLowerCase().includes(needle) ||
        submission.document.fileName.toLowerCase().includes(needle)
      );
    });
  }, [submissions.data, query, from, to]);

  async function copyLink() {
    const slug = formQuery.data?.slug;
    if (!slug) {
      toast.error("This form does not have a public slug yet.");
      return;
    }
    const url = `${window.location.origin}/f/${slug}`;
    await navigator.clipboard.writeText(url);
    toast.success("Share link copied", { description: url });
  }

  return (
    <div className="mx-auto flex w-full max-w-6xl flex-col gap-5 px-4 py-6 md:px-6">
      <div className="flex flex-wrap items-end justify-between gap-3">
        <div>
          <h1 className="text-2xl font-semibold tracking-tight">{formQuery.data?.name ?? "Submissions"}</h1>
          <p className="text-sm text-muted-foreground">Every completed response and the file it generated.</p>
        </div>
        <div className="flex gap-2">
          <Button variant="outline" asChild>
            <Link href={`/forms/${formId}/edit`}>Back to builder</Link>
          </Button>
          <Button
            onClick={() =>
              toast.success("Batch download queued", {
                description: `${filtered.length} documents will be packed into a ZIP when storage is connected.`,
              })
            }
          >
            Download ZIP
          </Button>
        </div>
      </div>

      <div className="grid gap-3 md:grid-cols-[minmax(0,1fr)_180px_180px]">
        <Input
          placeholder="Search name, email, or file"
          value={query}
          onChange={(event) => setQuery(event.target.value)}
        />
        <Input type="date" aria-label="From" value={from} onChange={(event) => setFrom(event.target.value)} />
        <Input type="date" aria-label="To" value={to} onChange={(event) => setTo(event.target.value)} />
      </div>

      {formQuery.isError || submissions.isError ? (
        <QueryError
          message="Submissions could not be loaded."
          onRetry={() => {
            void formQuery.refetch();
            void submissions.refetch();
          }}
        />
      ) : submissions.isLoading ? (
        <Skeleton className="h-64" />
      ) : !submissions.data?.length ? (
        <EmptyState
          title="No submissions yet"
          message="Share the public form link. Completed responses and generated files will show up here."
          actionLabel="Copy share link"
          onAction={() => void copyLink()}
        />
      ) : (
        <div className="overflow-x-auto rounded-xl border border-border/60">
          <Table className="min-w-[720px]">
            <TableHeader>
              <TableRow>
                <TableHead>Submitter</TableHead>
                <TableHead>Document</TableHead>
                <TableHead>When</TableHead>
                <TableHead />
              </TableRow>
            </TableHeader>
            <TableBody>
              {filtered.length ? (
                filtered.map((submission) => (
                  <TableRow key={submission.id}>
                    <TableCell>
                      <p className="font-medium">{submission.submitterName}</p>
                      <p className="text-xs text-muted-foreground">{submission.submitterEmail}</p>
                    </TableCell>
                    <TableCell>
                      <Badge variant="secondary">{submission.document.format}</Badge>
                      <p className="mt-1 font-mono text-xs">{submission.document.fileName}</p>
                    </TableCell>
                    <TableCell className="text-muted-foreground">
                      {new Intl.DateTimeFormat("en", { dateStyle: "medium", timeStyle: "short" }).format(
                        new Date(submission.createdAt),
                      )}
                    </TableCell>
                    <TableCell className="text-right">
                      <Button variant="outline" size="sm" onClick={() => setPreview(submission)}>
                        Preview
                      </Button>
                    </TableCell>
                  </TableRow>
                ))
              ) : (
                <TableRow>
                  <TableCell colSpan={4} className="py-10 text-center text-sm text-muted-foreground">
                    No submissions match these filters.
                  </TableCell>
                </TableRow>
              )}
            </TableBody>
          </Table>
        </div>
      )}

      <Dialog open={Boolean(preview)} onOpenChange={(open) => !open && setPreview(null)}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>{preview?.document.fileName}</DialogTitle>
          </DialogHeader>
          <dl className="flex flex-col gap-2 text-sm">
            {preview
              ? Object.entries(preview.answers).map(([key, value]) => (
                  <div key={key} className="flex justify-between gap-4 border-b border-border/60 py-2">
                    <dt className="font-mono text-xs text-muted-foreground">{key}</dt>
                    <dd>{value}</dd>
                  </div>
                ))
              : null}
          </dl>
        </DialogContent>
      </Dialog>
    </div>
  );
}
