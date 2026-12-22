"use client";

import { BrandMark } from "@/components/brand-mark";
import { QueryError } from "@/components/empty-state";
import { SignaturePad } from "@/components/public-form/signature-pad";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Textarea } from "@/components/ui/textarea";
import { usePublicForm } from "@/hooks/use-forms";
import { submitPublicForm, type PublicSubmissionResult } from "@/lib/api";
import { buildSubmissionSchema } from "@/lib/submission-schema";
import type { FormField } from "@/types/form";
import { zodResolver } from "@hookform/resolvers/zod";
import { useMutation } from "@tanstack/react-query";
import { AnimatePresence, motion } from "framer-motion";
import { CheckCircle2, Download, Loader2 } from "lucide-react";
import { useSearchParams } from "next/navigation";
import { Suspense, useEffect, useMemo, useState } from "react";
import { Controller, useForm, type Control, type FieldErrors, type Resolver } from "react-hook-form";
import { toast } from "sonner";

function PublicFormInner({ slug }: { slug: string }) {
  const searchParams = useSearchParams();
  const embed = searchParams.get("embed") === "1";

  const formQuery = usePublicForm(slug);
  const form = formQuery.data;
  const schema = useMemo(() => buildSubmissionSchema(form?.fields ?? []), [form]);

  const [step, setStep] = useState(0);
  const [emailCopy, setEmailCopy] = useState("");
  const [result, setResult] = useState<{
    response: PublicSubmissionResult;
    answers: Record<string, string>;
  } | null>(null);

  const methods = useForm<Record<string, string>>({
    resolver: zodResolver(schema) as unknown as Resolver<Record<string, string>>,
    defaultValues: {},
  });

  const reset = methods.reset;
  useEffect(() => {
    if (!form) return;
    reset(Object.fromEntries(form.fields.map((field) => [field.key, ""])));
  }, [form, reset]);

  const submit = useMutation({
    mutationFn: submitPublicForm,
    onSuccess: (response, variables) => {
      setResult({ response, answers: variables.answers });
      if (response.emailedTo) {
        toast.success(`A copy was emailed to ${response.emailedTo}`);
      } else {
        toast.success("Your document is ready to download!");
      }
    },
    onError: (err) => {
      toast.error(err instanceof Error ? err.message : "Could not submit form");
    },
  });

  const accentColor = form?.settings?.accentColor || "#7C3AED";
  const logoUrl = form?.settings?.logoUrl || null;
  const layoutMode = form?.settings?.layoutMode || "steps";

  if (formQuery.isLoading) {
    return <Shell embed={embed} title="Loading form" body="Pulling the questions for this link." />;
  }

  if (formQuery.isError) {
    return (
      <Shell embed={embed} title="Could not load this form" body="The request failed. Try again.">
        <div className="mt-4">
          <QueryError message="Check the link and retry." onRetry={() => formQuery.refetch()} />
        </div>
      </Shell>
    );
  }

  if (!form) {
    return (
      <Shell
        embed={embed}
        title="This form is not accepting responses"
        body="It may be a draft, archived, or the link is wrong."
      />
    );
  }

  if (result) {
    const { response, answers } = result;
    return (
      <Shell
        embed={embed}
        logoUrl={logoUrl}
        accentColor={accentColor}
        title="Your document is ready"
        body={response.thankYouMessage || response.fileName}
      >
        <div className="mt-4 flex items-center gap-2 rounded-xl border border-emerald-500/30 bg-emerald-500/10 px-3.5 py-2.5 text-sm text-emerald-700 dark:text-emerald-300">
          <CheckCircle2 className="size-4 shrink-0" />
          <span className="truncate font-mono text-xs">{response.fileName}</span>
        </div>

        <ul className="mt-4 space-y-2 text-sm">
          {Object.entries(answers).map(([key, value]) => {
            const label = form.fields.find((f) => f.key === key)?.label ?? key;
            return (
              <li key={key} className="flex items-start justify-between gap-4 border-b border-border/60 py-2">
                <span className="text-xs font-medium text-muted-foreground">{label}</span>
                {value.startsWith("data:image/png;base64,") ? (
                  // eslint-disable-next-line @next/next/no-img-element
                  <img src={value} alt="Signature" className="h-12 w-28 object-contain" />
                ) : (
                  <span className="text-right break-words">{value || "—"}</span>
                )}
              </li>
            );
          })}
        </ul>

        <div className="mt-6 flex flex-wrap gap-2">
          <Button asChild style={{ backgroundColor: accentColor }}>
            <a href={response.downloadUrl} download={response.fileName}>
              <Download className="size-4" />
              Download {response.format.toUpperCase()}
            </a>
          </Button>
          <Button
            variant="outline"
            onClick={() => {
              setResult(null);
              setStep(0);
              reset(Object.fromEntries(form.fields.map((f) => [f.key, ""])));
            }}
          >
            Submit another response
          </Button>
        </div>
      </Shell>
    );
  }

  // Single-page layout
  if (layoutMode === "single") {
    const onSubmitAll = methods.handleSubmit((answers) => {
      submit.mutate({ slug: form.slug, answers, emailCopy: emailCopy || undefined });
    });

    return (
      <Shell embed={embed} logoUrl={logoUrl} accentColor={accentColor} title={form.name} body={form.description}>
        <form onSubmit={onSubmitAll} className="mt-6 space-y-5">
          {form.fields.map((field) => (
            <FieldControl
              key={field.id}
              field={field}
              control={methods.control}
              errors={methods.formState.errors}
            />
          ))}

          <div className="space-y-1.5 border-t border-border/60 pt-4">
            <Label htmlFor="email-copy">Email me a copy (optional)</Label>
            <Input
              id="email-copy"
              type="email"
              placeholder="you@example.com"
              value={emailCopy}
              onChange={(e) => setEmailCopy(e.target.value)}
            />
          </div>

          <Button type="submit" className="w-full" disabled={submit.isPending} style={{ backgroundColor: accentColor }}>
            {submit.isPending ? <Loader2 className="size-4 animate-spin" /> : null}
            Generate {form.settings.outputFormat.toUpperCase()}
          </Button>
        </form>
      </Shell>
    );
  }

  // Step-by-step layout
  const field = form.fields[step];
  const isLast = step === form.fields.length - 1;
  const pct = form.fields.length ? Math.round(((step + 1) / form.fields.length) * 100) : 100;

  async function next() {
    if (!field) return;
    const valid = await methods.trigger(field.key);
    if (!valid) return;
    if (!isLast) {
      setStep((current) => current + 1);
      return;
    }
    const answers = methods.getValues();
    submit.mutate({ slug: form!.slug, answers, emailCopy: emailCopy || undefined });
  }

  return (
    <Shell embed={embed} logoUrl={logoUrl} accentColor={accentColor} title={form.name} body={form.description}>
      <div className="mt-5">
        <div className="flex items-center justify-between text-xs text-muted-foreground">
          <span>
            Step {step + 1} of {form.fields.length}
          </span>
          <span>{pct}%</span>
        </div>
        <div className="mt-1.5 h-1.5 w-full overflow-hidden rounded-full bg-muted">
          <div
            className="h-full rounded-full transition-all duration-300"
            style={{ width: `${pct}%`, backgroundColor: accentColor }}
          />
        </div>
      </div>

      {field ? (
        <div className="mt-6">
          <AnimatePresence mode="wait">
            <motion.div
              key={field.id}
              initial={{ opacity: 0, x: 10 }}
              animate={{ opacity: 1, x: 0 }}
              exit={{ opacity: 0, x: -10 }}
              transition={{ duration: 0.16 }}
              className="space-y-4"
            >
              <FieldControl field={field} control={methods.control} errors={methods.formState.errors} />

              {isLast ? (
                <div className="space-y-1.5 border-t border-border/60 pt-4">
                  <Label htmlFor="email-copy">Email me a copy (optional)</Label>
                  <Input
                    id="email-copy"
                    type="email"
                    placeholder="you@example.com"
                    value={emailCopy}
                    onChange={(e) => setEmailCopy(e.target.value)}
                  />
                </div>
              ) : null}
            </motion.div>
          </AnimatePresence>

          <div className="mt-7 flex items-center justify-between gap-3">
            <Button
              type="button"
              variant="ghost"
              disabled={step === 0 || submit.isPending}
              onClick={() => setStep((current) => Math.max(0, current - 1))}
            >
              Back
            </Button>
            <Button
              type="button"
              disabled={submit.isPending}
              style={{ backgroundColor: accentColor }}
              onClick={() => void next()}
            >
              {submit.isPending ? <Loader2 className="size-4 animate-spin" /> : null}
              {isLast ? `Submit & Generate ${form.settings.outputFormat.toUpperCase()}` : "Continue"}
            </Button>
          </div>
        </div>
      ) : (
        <p className="mt-6 text-sm text-muted-foreground">This form has no fields yet.</p>
      )}
    </Shell>
  );
}

function FieldControl({
  field,
  control,
  errors,
}: {
  field: FormField;
  control: Control<Record<string, string>>;
  errors: FieldErrors<Record<string, string>>;
}) {
  const errMsg = errors[field.key]?.message as string | undefined;

  return (
    <div className="space-y-1.5">
      <Label htmlFor={`fld-${field.key}`} className="text-sm font-medium">
        {field.label}
        {field.required ? <span className="ml-0.5 text-destructive">*</span> : null}
      </Label>

      <Controller
        control={control}
        name={field.key}
        render={({ field: rhf }) => {
          const val = rhf.value ?? "";
          if (field.type === "signature") {
            return <SignaturePad value={val} onChange={rhf.onChange} />;
          }
          if (field.type === "textarea") {
            return (
              <Textarea
                id={`fld-${field.key}`}
                rows={4}
                placeholder={field.placeholder}
                value={val}
                onChange={rhf.onChange}
              />
            );
          }
          if (field.type === "dropdown") {
            return (
              <Select value={val} onValueChange={rhf.onChange}>
                <SelectTrigger id={`fld-${field.key}`} className="w-full">
                  <SelectValue placeholder={field.placeholder || "Select an option"} />
                </SelectTrigger>
                <SelectContent>
                  {(field.options ?? []).map((opt) => (
                    <SelectItem key={opt} value={opt}>
                      {opt}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            );
          }
          if (field.type === "checkbox") {
            return (
              <label className="flex items-center gap-2.5 rounded-lg border border-border/70 px-3 py-2.5 text-sm">
                <input
                  id={`fld-${field.key}`}
                  type="checkbox"
                  checked={val === "Yes"}
                  onChange={(e) => rhf.onChange(e.target.checked ? "Yes" : "")}
                  className="size-4 accent-primary"
                />
                <span>{field.placeholder || "I confirm and agree"}</span>
              </label>
            );
          }
          if (field.type === "file") {
            return (
              <div className="space-y-1">
                <Input
                  id={`fld-${field.key}`}
                  type="file"
                  onChange={(e) => {
                    const file = e.target.files?.[0];
                    rhf.onChange(file ? file.name : "");
                  }}
                />
                {val ? <p className="font-mono text-xs text-muted-foreground">Selected: {val}</p> : null}
              </div>
            );
          }

          const inputType =
            field.type === "email"
              ? "email"
              : field.type === "date"
                ? "date"
                : field.type === "number"
                  ? "number"
                  : field.type === "phone"
                    ? "tel"
                    : "text";

          return (
            <Input
              id={`fld-${field.key}`}
              type={inputType}
              placeholder={field.placeholder}
              value={val}
              onChange={rhf.onChange}
            />
          );
        }}
      />

      {errMsg ? <p className="text-xs text-destructive">{errMsg}</p> : null}
    </div>
  );
}

function Shell({
  title,
  body,
  embed,
  logoUrl,
  accentColor = "#7C3AED",
  children,
}: {
  title: string;
  body?: string;
  embed?: boolean;
  logoUrl?: string | null;
  accentColor?: string;
  children?: React.ReactNode;
}) {
  return (
    <div
      className={
        embed
          ? "min-h-screen bg-transparent p-2"
          : "flex min-h-screen flex-col items-center justify-center bg-muted/20 px-4 py-10"
      }
    >
      {!embed ? (
        <div className="mb-6">
          {logoUrl ? (
            // eslint-disable-next-line @next/next/no-img-element
            <img src={logoUrl} alt="Form logo" className="h-12 max-w-[200px] object-contain" />
          ) : (
            <BrandMark variant="lockup" />
          )}
        </div>
      ) : null}

      <div className="w-full max-w-lg overflow-hidden rounded-2xl border border-border/70 bg-card shadow-sm">
        <div className="h-1.5 w-full" style={{ backgroundColor: accentColor }} />
        <div className="p-6 sm:p-8">
          <h1 className="text-xl font-semibold tracking-tight sm:text-2xl">{title}</h1>
          {body ? <p className="mt-1.5 text-sm leading-6 text-muted-foreground">{body}</p> : null}
          {children}
        </div>
      </div>

      {!embed ? (
        <p className="mt-6 text-xs text-muted-foreground">Powered securely by Fillnova</p>
      ) : null}
    </div>
  );
}

export function PublicForm({ slug }: { slug: string }) {
  return (
    <Suspense>
      <PublicFormInner slug={slug} />
    </Suspense>
  );
}
