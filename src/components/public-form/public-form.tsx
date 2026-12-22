"use client";

import { BrandMark } from "@/components/brand-mark";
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
import { QueryError } from "@/components/empty-state";
import { submitPublicForm } from "@/lib/api";
import { usePublicForm } from "@/hooks/use-forms";
import { buildSubmissionSchema } from "@/lib/submission-schema";
import { zodResolver } from "@hookform/resolvers/zod";
import { useMutation } from "@tanstack/react-query";
import { AnimatePresence, motion } from "framer-motion";
import { useEffect, useMemo, useState } from "react";
import { Controller, useForm, type Resolver } from "react-hook-form";
import { toast } from "sonner";

export function PublicForm({ slug }: { slug: string }) {
  const formQuery = usePublicForm(slug);
  const form = formQuery.data;
  const schema = useMemo(() => buildSubmissionSchema(form?.fields ?? []), [form]);
  const [step, setStep] = useState(0);
  const [emailCopy, setEmailCopy] = useState("");
  const [result, setResult] = useState<{ fileName: string; answers: Record<string, string> } | null>(null);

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
      setResult({ fileName: response.fileName, answers: variables.answers });
      if (variables.emailCopy) toast.success(`A copy will be sent to ${variables.emailCopy}`);
    },
  });

  if (formQuery.isLoading) {
    return <Shell title="Loading form" body="Pulling the questions for this link." />;
  }

  if (formQuery.isError) {
    return (
      <Shell title="Could not load this form" body="The request failed. Try again.">
        <div className="mt-4">
          <QueryError message="Check the link and retry." onRetry={() => formQuery.refetch()} />
        </div>
      </Shell>
    );
  }

  if (!form) {
    return (
      <Shell
        title="This form is not accepting responses"
        body="It may be a draft, archived, or the link is wrong."
      />
    );
  }

  const field = form.fields[step];
  const isLast = step === form.fields.length - 1;

  async function next() {
    if (!field) return;
    const valid = await methods.trigger(field.key);
    if (!valid) return;
    if (!isLast) {
      setStep((current) => current + 1);
      return;
    }
    const answers = methods.getValues();
    submit.mutate({ formId: form!.id, answers, emailCopy: emailCopy || undefined });
  }

  function downloadPreview() {
    if (!result) return;
    const lines = Object.entries(result.answers).map(([key, value]) => {
      const display = value.startsWith("data:image/png;base64,") ? "[signature image]" : value;
      return `${key}: ${display}`;
    });
    const blob = new Blob([`${form?.name}\n\n${lines.join("\n")}\n`], { type: "text/plain" });
    const url = URL.createObjectURL(blob);
    const anchor = document.createElement("a");
    anchor.href = url;
    anchor.download = result.fileName.replace(/\.(pdf|docx)$/, "") + "-preview.txt";
    anchor.click();
    URL.revokeObjectURL(url);
  }

  if (result) {
    return (
      <Shell title="Your document is ready" body={result.fileName}>
        <ul className="mt-4 space-y-2 text-sm">
          {Object.entries(result.answers).map(([key, value]) => (
            <li key={key} className="flex items-start justify-between gap-4 border-b border-border/60 py-2">
              <span className="font-mono text-xs text-muted-foreground">{key}</span>
              {value.startsWith("data:image/png;base64,") ? (
                // eslint-disable-next-line @next/next/no-img-element
                <img src={value} alt="Signature" className="h-12 w-28 object-contain" />
              ) : (
                <span>{value}</span>
              )}
            </li>
          ))}
        </ul>
        <div className="mt-5 flex flex-col gap-2">
          <Button onClick={downloadPreview}>Download preview</Button>
          <Label htmlFor="email-copy">Email a copy</Label>
          <div className="flex gap-2">
            <Input
              id="email-copy"
              type="email"
              value={emailCopy}
              placeholder="you@company.com"
              onChange={(event) => setEmailCopy(event.target.value)}
            />
            <Button
              variant="outline"
              onClick={() => {
                if (!emailCopy.includes("@")) {
                  toast.error("Enter an email address");
                  return;
                }
                toast.success(`Copy queued for ${emailCopy}`);
              }}
            >
              Send
            </Button>
          </div>
        </div>
      </Shell>
    );
  }

  return (
    <Shell title={form.name} body={form.description}>
      <p className="text-xs text-muted-foreground">
        Step {step + 1} of {form.fields.length}
      </p>
      <div className="mt-2 h-1 overflow-hidden rounded-full bg-muted">
        <div
          className="h-full bg-primary transition-all"
          style={{ width: `${((step + 1) / form.fields.length) * 100}%` }}
        />
      </div>
      <AnimatePresence mode="wait">
        <motion.div
          key={field?.id}
          initial={{ opacity: 0, y: 8 }}
          animate={{ opacity: 1, y: 0 }}
          exit={{ opacity: 0, y: -8 }}
          transition={{ duration: 0.18 }}
          className="mt-6"
        >
          {field ? (
            <FieldControl
              fieldId={field.id}
              label={field.label}
              token={field.key}
              type={field.type}
              placeholder={field.placeholder}
              options={field.options}
              error={methods.formState.errors[field.key]?.message?.toString()}
              control={methods.control}
              register={methods.register}
              setValue={methods.setValue}
            />
          ) : null}
        </motion.div>
      </AnimatePresence>
      <div className="mt-6 flex justify-between">
        <Button variant="ghost" disabled={step === 0} onClick={() => setStep((current) => current - 1)}>
          Back
        </Button>
        <Button onClick={next} disabled={submit.isPending}>
          {isLast ? "Submit" : "Continue"}
        </Button>
      </div>
    </Shell>
  );
}

function FieldControl({
  fieldId,
  label,
  token,
  type,
  placeholder,
  options,
  error,
  control,
  register,
  setValue,
}: {
  fieldId: string;
  label: string;
  token: string;
  type: string;
  placeholder?: string;
  options?: string[];
  error?: string;
  control: ReturnType<typeof useForm<Record<string, string>>>["control"];
  register: ReturnType<typeof useForm<Record<string, string>>>["register"];
  setValue: ReturnType<typeof useForm<Record<string, string>>>["setValue"];
}) {
  return (
    <div className="flex flex-col gap-2">
      <Label htmlFor={fieldId}>{label}</Label>
      <p className="font-mono text-[11px] text-muted-foreground">{`{{ ${token} }}`}</p>
      {type === "signature" ? (
        <Controller
          name={token}
          control={control}
          render={({ field }) => <SignaturePad value={field.value} onChange={field.onChange} />}
        />
      ) : type === "dropdown" ? (
        <Controller
          name={token}
          control={control}
          render={({ field }) => (
            <Select value={field.value || undefined} onValueChange={field.onChange}>
              <SelectTrigger id={fieldId} className="w-full">
                <SelectValue placeholder="Choose one" />
              </SelectTrigger>
              <SelectContent>
                {options?.map((option) => (
                  <SelectItem key={option} value={option}>
                    {option}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          )}
        />
      ) : type === "file" ? (
        <Input
          id={fieldId}
          type="file"
          onChange={(event) => setValue(token, event.target.files?.[0]?.name ?? "", { shouldValidate: true })}
        />
      ) : (
        <Input
          id={fieldId}
          type={type === "number" ? "number" : type === "date" ? "date" : type === "email" ? "email" : "text"}
          placeholder={placeholder}
          {...register(token)}
        />
      )}
      {error ? <p className="text-xs text-destructive">{error}</p> : null}
    </div>
  );
}

function Shell({ title, body, children }: { title: string; body: string; children?: React.ReactNode }) {
  return (
    <main className="mx-auto flex min-h-screen w-full max-w-lg flex-col justify-center px-4 py-10">
      <BrandMark variant="lockup" className="mb-8 self-center" />
      <section className="rounded-2xl border border-border/60 bg-card/80 p-6 shadow-sm backdrop-blur-md">
        <h1 className="text-2xl font-semibold tracking-tight">{title}</h1>
        <p className="mt-1 text-sm text-muted-foreground">{body}</p>
        {children}
      </section>
    </main>
  );
}
