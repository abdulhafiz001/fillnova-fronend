"use client";

import { EmptyState, QueryError } from "@/components/empty-state";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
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
import {
  deleteSubmission,
  downloadAuthenticatedFile,
  resendSubmissionDelivery,
} from "@/lib/api";
import type { Submission } from "@/types/submission";
import { useQueryClient } from "@tanstack/react-query";
import { Download, FileArchive, FileSpreadsheet, Loader2, RefreshCw, Trash2 } from "lucide-react";
import Link from "next/link";
import { useMemo, useState } from "react";
import { toast } from "sonner";

export function SubmissionsView({ formId }: { formId: string }) {
  const queryClient = useQueryClient();
  const formQuery = useForm(formId);
  const submissions = useSubmissions(formId);

  const [query, setQuery] = useState("");
  const [from, setFrom] = useState("");
  const [to, setTo] = useState("");
  const [preview, setPreview] = useState<Submission | null>(null);
  const [deleteTarget, setDeleteTarget] = useState<Submission | null>(null);
  const [exporting, setExporting] = useState<"zip" | "csv" | null>(null);
  const [resendingId, setResendingId] = useState<string | null>(null);
  const [deleting, setDeleting] = useState(false);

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

  function filterParams() {
    const qs = new URLSearchParams();
    if (query.trim()) qs.set("query", query.trim());
    if (from) qs.set("from", from);
    if (to) qs.set("to", to);
    const str = qs.toString();
    return str ? `?${str}` : "";
  }

  async function handleExport(kind: "zip" | "csv") {
    setExporting(kind);
    try {
      const path = `/api/forms/${formId}/submissions/export-${kind}${filterParams()}`;
      const fallback = `${formQuery.data?.slug || "form"}-${kind === "zip" ? "documents.zip" : "submissions.csv"}`;
      await downloadAuthenticatedFile(path, fallback);
      toast.success(kind === "zip" ? "ZIP archive downloaded" : "CSV spreadsheet downloaded");
    } catch (err) {
      toast.error(err instanceof Error ? err.message : `Could not export ${kind.toUpperCase()}`);
    } finally {
      setExporting(null);
    }
  }

  async function handleDownloadDoc(sub: Submission) {
    try {
      await downloadAuthenticatedFile(
        `/api/documents/${sub.document.id}`,
        sub.document.fileName || `document-${sub.id}.${sub.document.format}`,
      );
    } catch (err) {
      toast.error(err instanceof Error ? err.message : "Could not download file");
    }
  }

  async function handleResend(sub: Submission) {
    setResendingId(sub.id);
    try {
      const res = await resendSubmissionDelivery(sub.id);
      toast.success(
        `Redelivery complete (${res.emailed ? "email sent" : "no email"} · ${res.webhookDispatched ? (res.webhookSuccess ? "webhook OK" : "webhook failed") : "webhook off"})`,
      );
    } catch (err) {
      toast.error(err instanceof Error ? err.message : "Resend failed");
    } finally {
      setResendingId(null);
    }
  }

  async function handleDelete() {
    if (!deleteTarget) return;
    setDeleting(true);
    try {
      await deleteSubmission(deleteTarget.id);
      await queryClient.invalidateQueries({ queryKey: ["submissions", formId] });
      await queryClient.invalidateQueries({ queryKey: ["metrics"] });
      toast.success("Submission deleted");
      setDeleteTarget(null);
      if (preview?.id === deleteTarget.id) setPreview(null);
    } catch (err) {
      toast.error(err instanceof Error ? err.message : "Delete failed");
    } finally {
      setDeleting(false);
    }
  }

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
          <p className="text-sm text-muted-foreground">
            Every completed response and the generated PDF/DOCX file.
          </p>
        </div>
        <div className="flex flex-wrap gap-2">
          <Button variant="outline" size="sm" asChild>
            <Link href={`/forms/${formId}/edit`}>Back to builder</Link>
          </Button>
          <Button
            variant="outline"
            size="sm"
            disabled={exporting !== null || !filtered.length}
            onClick={() => void handleExport("csv")}
          >
            {exporting === "csv" ? <Loader2 className="size-4 animate-spin" /> : <FileSpreadsheet className="size-4" />}
            Export CSV
          </Button>
          <Button
            size="sm"
            disabled={exporting !== null || !filtered.length}
            onClick={() => void handleExport("zip")}
          >
            {exporting === "zip" ? <Loader2 className="size-4 animate-spin" /> : <FileArchive className="size-4" />}
            Download ZIP ({filtered.length})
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
          <Table className="min-w-[740px]">
            <TableHeader>
              <TableRow>
                <TableHead>Submitter</TableHead>
                <TableHead>Document</TableHead>
                <TableHead>When</TableHead>
                <TableHead className="text-right">Actions</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {filtered.length ? (
                filtered.map((submission) => (
                  <TableRow key={submission.id}>
                    <TableCell>
                      <p className="font-medium">{submission.submitterName}</p>
                      <p className="text-xs text-muted-foreground">{submission.submitterEmail || "—"}</p>
                    </TableCell>
                    <TableCell>
                      <Badge variant="secondary" className="uppercase">
                        {submission.document.format}
                      </Badge>
                      <p className="mt-1 font-mono text-xs">{submission.document.fileName}</p>
                    </TableCell>
                    <TableCell className="text-muted-foreground">
                      {new Intl.DateTimeFormat("en", { dateStyle: "medium", timeStyle: "short" }).format(
                        new Date(submission.createdAt),
                      )}
                    </TableCell>
                    <TableCell className="text-right">
                      <div className="inline-flex items-center gap-1.5">
                        <Button variant="outline" size="sm" onClick={() => setPreview(submission)}>
                          Inspect
                        </Button>
                        <Button
                          variant="outline"
                          size="icon"
                          className="size-8"
                          aria-label="Download file"
                          onClick={() => void handleDownloadDoc(submission)}
                        >
                          <Download className="size-3.5" />
                        </Button>
                        <Button
                          variant="ghost"
                          size="icon"
                          className="size-8"
                          aria-label="Resend delivery"
                          disabled={resendingId === submission.id}
                          onClick={() => void handleResend(submission)}
                        >
                          {resendingId === submission.id ? (
                            <Loader2 className="size-3.5 animate-spin" />
                          ) : (
                            <RefreshCw className="size-3.5" />
                          )}
                        </Button>
                        <Button
                          variant="ghost"
                          size="icon"
                          className="size-8 text-muted-foreground hover:text-destructive"
                          aria-label="Delete submission"
                          onClick={() => setDeleteTarget(submission)}
                        >
                          <Trash2 className="size-3.5" />
                        </Button>
                      </div>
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

      {/* Inspect Dialog */}
      <Dialog open={Boolean(preview)} onOpenChange={(open) => !open && setPreview(null)}>
        <DialogContent className="max-w-lg">
          <DialogHeader>
            <DialogTitle>{preview?.document.fileName}</DialogTitle>
            <DialogDescription>
              Submitted by {preview?.submitterName} {preview?.submitterEmail ? `(${preview.submitterEmail})` : ""}
            </DialogDescription>
          </DialogHeader>
          <dl className="max-h-80 flex flex-col gap-2 overflow-y-auto text-sm">
            {preview
              ? Object.entries(preview.answers).map(([key, value]) => (
                  <div key={key} className="flex items-start justify-between gap-4 border-b border-border/60 py-2">
                    <dt className="font-mono text-xs text-muted-foreground">{key}</dt>
                    <dd className="text-right break-words">
                      {value.startsWith("data:image/png;base64,") ? (
                        // eslint-disable-next-line @next/next/no-img-element
                        <img src={value} alt="Signature" className="h-12 w-32 object-contain" />
                      ) : (
                        value || "—"
                      )}
                    </dd>
                  </div>
                ))
              : null}
          </dl>
          <DialogFooter>
            {preview ? (
              <Button onClick={() => void handleDownloadDoc(preview)}>
                <Download className="size-4" />
                Download {preview.document.format.toUpperCase()}
              </Button>
            ) : null}
          </DialogFooter>
        </DialogContent>
      </Dialog>

      {/* Delete Confirmation */}
      <Dialog open={Boolean(deleteTarget)} onOpenChange={(open) => !open && setDeleteTarget(null)}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Delete submission?</DialogTitle>
            <DialogDescription>
              This permanently deletes the response from {deleteTarget?.submitterName} and its generated file.
            </DialogDescription>
          </DialogHeader>
          <DialogFooter>
            <Button variant="outline" onClick={() => setDeleteTarget(null)}>
              Cancel
            </Button>
            <Button variant="destructive" disabled={deleting} onClick={() => void handleDelete()}>
              {deleting ? <Loader2 className="size-4 animate-spin" /> : null}
              Delete
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  );
}
