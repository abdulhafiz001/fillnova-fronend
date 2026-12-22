"use client";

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
import { useBuilderStore } from "@/store/useBuilderStore";
import type { DeliveryMode, OutputFormat } from "@/types/form";

export function BuilderSettings() {
  const settings = useBuilderStore((state) => state.settings);
  const updateSettings = useBuilderStore((state) => state.updateSettings);
  const isDirty = useBuilderStore((state) => state.isDirty);

  return (
    <div className="flex h-full flex-col gap-5 p-4">
      <div>
        <h2 className="text-sm font-semibold">Export</h2>
        <p className="text-xs text-muted-foreground">
          {isDirty ? "Unsaved builder changes stay in this session." : "Settings match the last loaded draft."}
        </p>
      </div>
      <div className="flex flex-col gap-2">
        <Label>Output format</Label>
        <Select
          value={settings.outputFormat}
          onValueChange={(value) => updateSettings({ outputFormat: value as OutputFormat })}
        >
          <SelectTrigger className="w-full">
            <SelectValue />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value="pdf">PDF download</SelectItem>
            <SelectItem value="docx">DOCX file</SelectItem>
          </SelectContent>
        </Select>
      </div>
      <div className="flex flex-col gap-2">
        <Label>Delivery</Label>
        <Select
          value={settings.delivery}
          onValueChange={(value) => updateSettings({ delivery: value as DeliveryMode })}
        >
          <SelectTrigger className="w-full">
            <SelectValue />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value="download">Download</SelectItem>
            <SelectItem value="email">Email attachment</SelectItem>
          </SelectContent>
        </Select>
      </div>
      <div className="flex items-center justify-between gap-3">
        <Label htmlFor="webhook">Auto-notify webhook</Label>
        <Switch
          id="webhook"
          checked={settings.webhookEnabled}
          onCheckedChange={(checked) => updateSettings({ webhookEnabled: checked })}
        />
      </div>
      <div className="flex flex-col gap-2">
        <Label htmlFor="webhook-url">Webhook URL</Label>
        <Input
          id="webhook-url"
          value={settings.webhookUrl}
          disabled={!settings.webhookEnabled}
          placeholder="https://example.com/hooks/fillnova"
          onChange={(event) => updateSettings({ webhookUrl: event.target.value })}
        />
      </div>
      <div className="flex flex-col gap-2">
        <Label htmlFor="notify-email">Notify email</Label>
        <Input
          id="notify-email"
          type="email"
          value={settings.notifyEmail}
          onChange={(event) => updateSettings({ notifyEmail: event.target.value })}
        />
      </div>
      <div className="rounded-xl border border-dashed border-border/80 p-4">
        <p className="text-sm font-medium">Header logo</p>
        <p className="mt-1 text-xs text-muted-foreground">
          {settings.logoUrl ? settings.logoUrl : "Upload a logo once storage is connected. The Fillnova mark is used until then."}
        </p>
      </div>
    </div>
  );
}
