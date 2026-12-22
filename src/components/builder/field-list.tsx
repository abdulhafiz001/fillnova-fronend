"use client";

import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { ScrollArea } from "@/components/ui/scroll-area";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Switch } from "@/components/ui/switch";
import { slugifyFieldKey } from "@/lib/field-key";
import { fieldTypeLabels } from "@/lib/submission-schema";
import { useBuilderStore } from "@/store/useBuilderStore";
import type { FieldType } from "@/types/form";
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
import { GripVertical, Trash2 } from "lucide-react";
import { useState } from "react";

const fieldTypes = Object.keys(fieldTypeLabels) as FieldType[];

export function FieldList() {
  const fields = useBuilderStore((state) => state.fields);
  const selectedFieldId = useBuilderStore((state) => state.selectedFieldId);
  const addField = useBuilderStore((state) => state.addField);
  const updateField = useBuilderStore((state) => state.updateField);
  const removeField = useBuilderStore((state) => state.removeField);
  const reorderFields = useBuilderStore((state) => state.reorderFields);
  const selectField = useBuilderStore((state) => state.selectField);
  const [label, setLabel] = useState("Client Full Name");
  const [type, setType] = useState<FieldType>("text");
  const sensors = useSensors(useSensor(PointerSensor, { activationConstraint: { distance: 6 } }));
  const previewKey = slugifyFieldKey(label);

  function onDragEnd(event: DragEndEvent) {
    if (event.over && event.active.id !== event.over.id) {
      reorderFields(String(event.active.id), String(event.over.id));
    }
  }

  return (
    <div className="flex h-full min-h-0 flex-col">
      <div className="border-b border-border/60 p-4">
        <h2 className="text-sm font-semibold">Form fields</h2>
        <p className="mt-1 text-xs text-muted-foreground">
          {label.trim()
            ? `A label like this becomes {{ ${previewKey} }} for the document.`
            : "Each label is stored as a snake_case token for the document."}
        </p>
        <div className="mt-3 flex flex-col gap-2">
          <Label htmlFor="field-label">Label</Label>
          <Input id="field-label" value={label} onChange={(event) => setLabel(event.target.value)} />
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
            onClick={() => {
              addField({ label, type });
              setLabel("");
            }}
          >
            Add field
          </Button>
        </div>
      </div>
      <ScrollArea className="min-h-0 flex-1">
        <DndContext sensors={sensors} collisionDetection={closestCenter} onDragEnd={onDragEnd}>
          <SortableContext items={fields.map((field) => field.id)} strategy={verticalListSortingStrategy}>
            <ul className="flex flex-col gap-2 p-3">
              {fields.map((field) => (
                <SortableField
                  key={field.id}
                  id={field.id}
                  label={field.label}
                  token={field.key}
                  type={fieldTypeLabels[field.type]}
                  required={field.required}
                  selected={field.id === selectedFieldId}
                  onSelect={() => selectField(field.id)}
                  onRequired={(required) => updateField(field.id, { required })}
                  onRemove={() => removeField(field.id)}
                />
              ))}
            </ul>
          </SortableContext>
        </DndContext>
      </ScrollArea>
    </div>
  );
}

function SortableField({
  id,
  label,
  token,
  type,
  required,
  selected,
  onSelect,
  onRequired,
  onRemove,
}: {
  id: string;
  label: string;
  token: string;
  type: string;
  required: boolean;
  selected: boolean;
  onSelect: () => void;
  onRequired: (required: boolean) => void;
  onRemove: () => void;
}) {
  const { attributes, listeners, setNodeRef, transform, transition } = useSortable({ id });

  return (
    <li
      ref={setNodeRef}
      style={{ transform: CSS.Transform.toString(transform), transition }}
      className={`rounded-xl border px-2 py-2 ${selected ? "border-primary/50 bg-primary/5" : "border-border/60"}`}
    >
      <div className="flex items-start gap-2">
        <button type="button" className="mt-1 cursor-grab text-muted-foreground" {...attributes} {...listeners}>
          <GripVertical className="size-4" />
        </button>
        <button type="button" onClick={onSelect} className="min-w-0 flex-1 text-left">
          <p className="truncate text-sm font-medium">{label}</p>
          <p className="truncate font-mono text-[11px] text-muted-foreground">{`{{ ${token} }}`}</p>
          <p className="text-[11px] text-muted-foreground">{type}</p>
        </button>
        <Button variant="ghost" size="icon-sm" onClick={onRemove} aria-label={`Remove ${label}`}>
          <Trash2 />
        </Button>
      </div>
      <div className="mt-2 flex items-center justify-between pl-6">
        <Label htmlFor={`${id}-required`} className="text-xs text-muted-foreground">
          Required
        </Label>
        <Switch id={`${id}-required`} checked={required} onCheckedChange={onRequired} />
      </div>
    </li>
  );
}
