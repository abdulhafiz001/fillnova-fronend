"use client";

import { Badge } from "@/components/ui/badge";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { CheckCircle2, FileText } from "lucide-react";
import { useState } from "react";

export function InteractiveDemo() {
  const [name, setName] = useState("Elena Vance");
  const [company, setCompany] = useState("Vance Architecture Ltd.");
  const [amount, setAmount] = useState("6,500");

  return (
    <div className="grid gap-6 lg:grid-cols-2">
      <div className="rounded-2xl border border-border/70 bg-card p-6 shadow-sm">
        <div className="flex items-center justify-between">
          <div>
            <p className="text-xs font-semibold tracking-wider text-primary uppercase">Step 1 · Respondent input</p>
            <h3 className="mt-1 text-base font-semibold">Try typing below</h3>
          </div>
          <Badge variant="secondary">Live preview</Badge>
        </div>

        <div className="mt-5 space-y-4">
          <div className="space-y-1.5">
            <div className="flex items-center justify-between">
              <Label htmlFor="demo-name">Client Full Name</Label>
              <code className="text-xs text-primary">{"{{ client_full_name }}"}</code>
            </div>
            <Input id="demo-name" value={name} onChange={(e) => setName(e.target.value)} />
          </div>

          <div className="space-y-1.5">
            <div className="flex items-center justify-between">
              <Label htmlFor="demo-company">Company Name</Label>
              <code className="text-xs text-primary">{"{{ company_name }}"}</code>
            </div>
            <Input id="demo-company" value={company} onChange={(e) => setCompany(e.target.value)} />
          </div>

          <div className="space-y-1.5">
            <div className="flex items-center justify-between">
              <Label htmlFor="demo-amount">Monthly Retainer (USD)</Label>
              <code className="text-xs text-primary">{"{{ retainer_fee }}"}</code>
            </div>
            <Input id="demo-amount" value={amount} onChange={(e) => setAmount(e.target.value)} />
          </div>
        </div>
      </div>

      <div className="rounded-2xl border border-border/70 bg-zinc-50 p-6 text-zinc-900 shadow-sm dark:bg-zinc-950/70 dark:text-zinc-100">
        <div className="flex items-center justify-between border-b border-border/60 pb-3">
          <div className="flex items-center gap-2">
            <FileText className="size-4 text-primary" />
            <span className="font-mono text-xs">service-agreement-filled.pdf</span>
          </div>
          <span className="inline-flex items-center gap-1 rounded-full bg-emerald-500/15 px-2.5 py-0.5 text-xs font-medium text-emerald-700 dark:text-emerald-300">
            <CheckCircle2 className="size-3.5" />
            3/3 tokens bound
          </span>
        </div>

        <div className="mt-5 rounded-xl border border-zinc-200 bg-white p-6 text-sm leading-7 text-zinc-800 shadow-sm">
          <div className="mb-4 h-1.5 w-full rounded-full bg-violet-600" />
          <p className="text-base font-semibold text-zinc-950">Master Service Agreement</p>
          <p className="mt-3">
            This Agreement is entered into between <strong>Fillnova Studio</strong> and{" "}
            <mark className="rounded bg-violet-100 px-1.5 py-0.5 font-semibold text-violet-900">
              {name || "{{ client_full_name }}"}
            </mark>{" "}
            representing{" "}
            <mark className="rounded bg-violet-100 px-1.5 py-0.5 font-semibold text-violet-900">
              {company || "{{ company_name }}"}
            </mark>
            .
          </p>
          <p className="mt-3">
            The agreed monthly retainer is{" "}
            <mark className="rounded bg-violet-100 px-1.5 py-0.5 font-semibold text-violet-900">
              ${amount || "{{ retainer_fee }}"}
            </mark>{" "}
            USD, billed on the 1st of each month with electronic delivery enabled.
          </p>
        </div>
      </div>
    </div>
  );
}
