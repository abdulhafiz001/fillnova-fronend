"use client";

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
import { Switch } from "@/components/ui/switch";
import { Textarea } from "@/components/ui/textarea";
import { testFormWebhook, uploadFormLogo } from "@/lib/api";
import { useBuilderStore } from "@/store/useBuilderStore";
import type { DeliveryMode, LayoutMode, OutputFormat } from "@/types/form";
import { Loader2, Send, Upload } from "lucide-react";
import { useRef, useState } from "react";
import { toast } from "sonner";

const swatches = ["#7C3AED", "#2563EB", "#059669", "#E11D48", "#D97706", "#18181B"];

export function BuilderSettings({ formId }: { formId: string }) {
  const slug = useBuilderStore((state) => state.slug);
  const description = useBuilderStore((state) => state.description);
  const settings = useBuilderStore((state) => state.settings);
  const updateMeta = useBuilderStore((state) => state.updateMeta);
  const updateSettings = useBuilderStore((state) => state.updateSettings);
  const isDirty = useBuilderStore((state) => state.isDirty);

  const logoRef = useRef<HTMLInputElement>(null);
  const [logoUploading, setLogoUploading] = useState(false);
  const [testingHook, setTestingHook] = useState(false);

  async function handleLogoUpload(file: File) {
    setLogoUploading(true);
    try {
      const res = await uploadFormLogo(formId, file);
      updateSettings({ logoUrl: res.logoUrl });
      toast.success("Header logo uploaded");
    } catch (err) {
      toast.error(err instanceof Error ? err.message : "Logo upload failed");
    } finally {
      setLogoUploading(false);
    }
  }

  async function handleTestWebhook() {
    if (!settings.webhookUrl.trim()) {
      toast.error("Enter a webhook URL first.");
      return;
    }
    setTestingHook(true);
    try {
      const delivery = await testFormWebhook(formId, settings.webhookUrl.trim());
      if (delivery.success) {
        toast.success(`Test webhook delivered (HTTP ${delivery.statusCode})`);
      } else {
        toast.error(delivery.responseExcerpt || "Webhook delivery failed");
      }
    } catch (err) {
      toast.error(err instanceof Error ? err.message : "Webhook test failed");
    } finally {
      setTestingHook(false);
    }
  }

  return (
    <div className="relative h-full overflow-y-auto">
      <div className="flex flex-col gap-5 p-4 pb-8">
        <div>
          <h2 className="text-sm font-semibold">Form &amp; Export Settings</h2>
          <p className="text-xs text-muted-foreground">
            {isDirty ? "Click Save or Publish to persist changes." : "All settings match the saved draft."}
          </p>
        </div>

        <div className="space-y-1.5">
          <Label htmlFor="form-slug">Public URL slug</Label>
          <Input
            id="form-slug"
            className="font-mono text-xs"
            value={slug}
            onChange={(e) =>
              updateMeta({
                slug: e.target.value
                  .toLowerCase()
                  .replace(/[^a-z0-9-]+/g, "-")
                  .replace(/^-+|-+$/g, ""),
              })
            }
          />
          <p className="font-mono text-[11px] text-muted-foreground">/f/{slug || "my-form"}</p>
        </div>

        <div className="space-y-1.5">
          <Label htmlFor="form-desc">Description</Label>
          <Textarea
            id="form-desc"
            rows={2}
            value={description}
            onChange={(e) => updateMeta({ description: e.target.value })}
          />
        </div>

        <div className="grid grid-cols-2 gap-2.5">
          <div className="space-y-1.5">
            <Label>Output</Label>
            <Select
              value={settings.outputFormat}
              onValueChange={(value) => updateSettings({ outputFormat: value as OutputFormat })}
            >
              <SelectTrigger className="w-full">
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="pdf">PDF (A4)</SelectItem>
                <SelectItem value="docx">DOCX</SelectItem>
              </SelectContent>
            </Select>
          </div>
          <div className="space-y-1.5">
            <Label>Layout</Label>
            <Select
              value={settings.layoutMode ?? "steps"}
              onValueChange={(value) => updateSettings({ layoutMode: value as LayoutMode })}
            >
              <SelectTrigger className="w-full">
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="steps">Step-by-step</SelectItem>
                <SelectItem value="single">Single page</SelectItem>
              </SelectContent>
            </Select>
          </div>
        </div>

        <div className="space-y-1.5">
          <Label>Delivery mode</Label>
          <Select
            value={settings.delivery}
            onValueChange={(value) => updateSettings({ delivery: value as DeliveryMode })}
          >
            <SelectTrigger className="w-full">
              <SelectValue />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="download">Instant download</SelectItem>
              <SelectItem value="email">Email attachment + download</SelectItem>
            </SelectContent>
          </Select>
        </div>

        <div className="space-y-1.5">
          <Label>Accent color</Label>
          <div className="flex flex-wrap gap-2">
            {swatches.map((hex) => (
              <button
                key={hex}
                type="button"
                aria-label={`Set accent color ${hex}`}
                onClick={() => updateSettings({ accentColor: hex })}
                className={`size-7 rounded-full border-2 transition-transform ${
                  (settings.accentColor ?? "#7C3AED") === hex ? "scale-110 border-foreground" : "border-transparent"
                }`}
                style={{ backgroundColor: hex }}
              />
            ))}
          </div>
        </div>

        <div className="space-y-1.5">
          <Label htmlFor="thank-you">Thank-you message</Label>
          <Textarea
            id="thank-you"
            rows={2}
            value={settings.customThankYou ?? ""}
            placeholder="Your document has been generated and is ready to download."
            onChange={(e) => updateSettings({ customThankYou: e.target.value })}
          />
        </div>

        <div className="space-y-2 rounded-xl border border-border/70 p-3">
          <div className="flex items-center justify-between gap-2">
            <Label htmlFor="webhook" className="text-xs font-semibold">Signed Webhook</Label>
            <Switch
              id="webhook"
              checked={settings.webhookEnabled}
              onCheckedChange={(checked) => updateSettings({ webhookEnabled: checked })}
            />
          </div>
          <Input
            id="webhook-url"
            value={settings.webhookUrl}
            disabled={!settings.webhookEnabled}
            placeholder="https://api.example.com/hooks/fillnova"
            onChange={(event) => updateSettings({ webhookUrl: event.target.value })}
          />
          {settings.webhookEnabled ? (
            <Button
              type="button"
              variant="outline"
              size="sm"
              className="w-full"
              disabled={testingHook}
              onClick={() => void handleTestWebhook()}
            >
              {testingHook ? <Loader2 className="size-3.5 animate-spin" /> : <Send className="size-3.5" />}
              Send signed test event
            </Button>
          ) : null}
        </div>

        <div className="space-y-1.5">
          <Label htmlFor="notify-email">Owner notification email</Label>
          <Input
            id="notify-email"
            type="email"
            placeholder="ops@company.com"
            value={settings.notifyEmail}
            onChange={(event) => updateSettings({ notifyEmail: event.target.value })}
          />
        </div>

        <div className="rounded-xl border border-dashed border-border/80 p-3.5">
          <input
            ref={logoRef}
            type="file"
            accept="image/png,image/jpeg,image/webp"
            className="hidden"
            onChange={(e) => {
              const file = e.target.files?.[0];
              e.target.value = "";
              if (file) void handleLogoUpload(file);
            }}
          />
          <p className="text-xs font-semibold">Header logo</p>
          {settings.logoUrl ? (
            <div className="mt-2 flex items-center justify-between gap-2">
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img src={settings.logoUrl} alt="Form logo" className="h-9 max-w-[140px] object-contain" />
              <Button variant="ghost" size="sm" onClick={() => updateSettings({ logoUrl: null })}>
                Remove
              </Button>
            </div>
          ) : (
            <p className="mt-1 text-xs text-muted-foreground">
              PNG/JPG/WebP up to 2 MB. Shown on your public form and PDF header.
            </p>
          )}
          <Button
            type="button"
            variant="outline"
            size="sm"
            className="mt-2.5 w-full"
            disabled={logoUploading}
            onClick={() => logoRef.current?.click()}
          >
            {logoUploading ? <Loader2 className="size-3.5 animate-spin" /> : <Upload className="size-3.5" />}
            Upload logo
          </Button>
        </div>
      </div>
    </div>
  );
}
