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
import { aiImproveField } from "@/lib/api";
import { slugifyFieldKey } from "@/lib/field-key";
import { fieldTypeLabels } from "@/lib/submission-schema";
import { useBuilderStore } from "@/store/useBuilderStore";
import type { FieldType, FormField } from "@/types/form";
import {
  DndContext,
  PointerSensor,
  closestCenter,
  useSensor,
  useSensors,
  type DragEndEvent,
} from "@dnd-kit/core";
import { SortableContext, useSortable, verticalListSortingStrategy } from "@dnd-kit/sortable";
import { CSS } from "@dnd-kit/utilities";
import { GripVertical, Loader2, Sparkles, Trash2 } from "lucide-react";
import { useState } from "react";
import { toast } from "sonner";

const fieldTypes = Object.keys(fieldTypeLabels) as FieldType[];

export function FieldList() {
  const formName = useBuilderStore((state) => state.name);
  const fields = useBuilderStore((state) => state.fields);
  const selectedFieldId = useBuilderStore((state) => state.selectedFieldId);
  const addField = useBuilderStore((state) => state.addField);
  const updateField = useBuilderStore((state) => state.updateField);
  const removeField = useBuilderStore((state) => state.removeField);
  const reorderFields = useBuilderStore((state) => state.reorderFields);
  const selectField = useBuilderStore((state) => state.selectField);

  const [label, setLabel] = useState("Client Full Name");
  const [type, setType] = useState<FieldType>("text");
  const [aiLoadingId, setAiLoadingId] = useState<string | null>(null);
  const sensors = useSensors(useSensor(PointerSensor, { activationConstraint: { distance: 6 } }));
  const previewKey = slugifyFieldKey(label);

  const selected = fields.find((f) => f.id === selectedFieldId) ?? null;

  function onDragEnd(event: DragEndEvent) {
    if (event.over && event.active.id !== event.over.id) {
      reorderFields(String(event.active.id), String(event.over.id));
    }
  }

  async function handleAiImprove(field: FormField) {
    setAiLoadingId(field.id);
    try {
      const res = await aiImproveField({
        label: field.label,
        type: field.type,
        formContext: formName,
      });
      updateField(field.id, {
        label: res.label,
        placeholder: res.placeholder || undefined,
        ...(field.type === "dropdown" && res.options ? { options: res.options } : {}),
      });
      toast.success("Field improved with Gemini AI");
    } catch (err) {
      toast.error(err instanceof Error ? err.message : "Could not refine field");
    } finally {
      setAiLoadingId(null);
    }
  }

  return (
    <div className="relative flex h-full min-h-0 flex-col overflow-hidden">
      <div className="shrink-0 border-b border-border/60 p-4">
        <h2 className="text-sm font-semibold">Form fields</h2>
        <p className="mt-1 text-xs text-muted-foreground">
          {label.trim()
            ? `Maps to {{ ${previewKey} }} in your template.`
            : "Each label becomes a snake_case token for your document."}
        </p>
        <div className="mt-3 flex flex-col gap-2">
          <Label htmlFor="field-label">Label</Label>
          <Input
            id="field-label"
            placeholder="e.g., Client Full Name"
            value={label}
            onChange={(event) => setLabel(event.target.value)}
          />
          <Select value={type} onValueChange={(value) => setType(value as FieldType)}>
            <SelectTrigger className="w-full">
              <SelectValue />
            </SelectTrigger>
            <SelectContent>
              {fieldTypes.map((item) => (
                <SelectItem key={item} value={item}>
                  {fieldTypeLabels[item]}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
          <Button
            size="sm"
            onClick={() => {
              addField({ label, type });
              setLabel("");
            }}
          >
            Add field
          </Button>
        </div>
      </div>

      <div className="min-h-0 flex-1 overflow-y-auto">
        <div className="p-3">
          {fields.length ? (
            <DndContext sensors={sensors} collisionDetection={closestCenter} onDragEnd={onDragEnd}>
              <SortableContext items={fields.map((field) => field.id)} strategy={verticalListSortingStrategy}>
                <ul className="flex flex-col gap-2">
                  {fields.map((field) => (
                    <SortableFieldItem
                      key={field.id}
                      field={field}
                      selected={field.id === selectedFieldId}
                      onSelect={() => selectField(field.id)}
                      onToggleRequired={(checked) => updateField(field.id, { required: checked })}
                      onRemove={() => removeField(field.id)}
                    />
                  ))}
                </ul>
              </SortableContext>
            </DndContext>
          ) : (
            <p className="py-10 text-center text-xs text-muted-foreground">
              Add your first field above or upload a template to auto-generate fields with AI.
            </p>
          )}
        </div>
      </div>

      {selected ? (
        <div className="shrink-0 space-y-2.5 border-t border-border/60 bg-muted/25 p-3.5">
          <div className="flex items-center justify-between gap-2">
            <p className="text-xs font-semibold">Edit selected field</p>
            <Button
              type="button"
              variant="ghost"
              size="sm"
              className="h-7 gap-1 px-2 text-xs text-primary"
              disabled={aiLoadingId === selected.id}
              onClick={() => void handleAiImprove(selected)}
            >
              {aiLoadingId === selected.id ? (
                <Loader2 className="size-3 animate-spin" />
              ) : (
                <Sparkles className="size-3" />
              )}
              AI Polish
            </Button>
          </div>
          <div className="space-y-1">
            <Label className="text-xs">Label</Label>
            <Input
              className="h-8 text-xs"
              value={selected.label}
              onChange={(e) => updateField(selected.id, { label: e.target.value })}
            />
          </div>
          <div className="space-y-1">
            <Label className="text-xs">Placeholder</Label>
            <Input
              className="h-8 text-xs"
              placeholder="Helpful hint for respondent"
              value={selected.placeholder ?? ""}
              onChange={(e) => updateField(selected.id, { placeholder: e.target.value })}
            />
          </div>
          {selected.type === "dropdown" ? (
            <div className="space-y-1">
              <Label className="text-xs">Dropdown options (comma-separated)</Label>
              <Input
                className="h-8 text-xs"
                value={(selected.options ?? []).join(", ")}
                onChange={(e) =>
                  updateField(selected.id, {
                    options: e.target.value
                      .split(",")
                      .map((opt) => opt.trim())
                      .filter(Boolean),
                  })
                }
              />
            </div>
          ) : null}
        </div>
      ) : null}
    </div>
  );
}

function SortableFieldItem({
  field,
  selected,
  onSelect,
  onToggleRequired,
  onRemove,
}: {
  field: FormField;
  selected: boolean;
  onSelect: () => void;
  onToggleRequired: (checked: boolean) => void;
  onRemove: () => void;
}) {
  const { attributes, listeners, setNodeRef, transform, transition } = useSortable({ id: field.id });

  return (
    <li
      ref={setNodeRef}
      style={{ transform: CSS.Transform.toString(transform), transition }}
      className={
        selected
          ? "rounded-xl border border-primary bg-primary/5 p-2.5"
          : "rounded-xl border border-border/60 bg-card p-2.5"
      }
    >
      <div className="flex items-start gap-2">
        <button
          type="button"
          className="mt-0.5 cursor-grab text-muted-foreground"
          aria-label={`Reorder ${field.label}`}
          {...attributes}
          {...listeners}
        >
          <GripVertical className="size-4" />
        </button>
        <button type="button" onClick={onSelect} className="min-w-0 flex-1 text-left">
          <p className="truncate text-sm font-medium">{field.label}</p>
          <p className="truncate font-mono text-[11px] text-primary">{`{{ ${field.key} }}`}</p>
          <p className="text-[11px] text-muted-foreground">{fieldTypeLabels[field.type] ?? field.type}</p>
        </button>
        <Button
          variant="ghost"
          size="icon"
          className="size-7 text-muted-foreground hover:text-destructive"
          aria-label={`Remove ${field.label}`}
          onClick={onRemove}
        >
          <Trash2 className="size-3.5" />
        </Button>
      </div>
      <div className="mt-2 flex items-center justify-between border-t border-border/50 pt-2">
        <span className="text-[11px] text-muted-foreground">Required</span>
        <Switch checked={field.required} onCheckedChange={onToggleRequired} />
      </div>
    </li>
  );
}
