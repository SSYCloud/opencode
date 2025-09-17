"use client";

import { useMemo, useState } from "react";
import {
  closestCenter,
  DndContext,
  DragEndEvent,
  KeyboardSensor,
  PointerSensor,
  useSensor,
  useSensors
} from "@dnd-kit/core";
import {
  arrayMove,
  rectSortingStrategy,
  SortableContext,
  sortableKeyboardCoordinates,
  useSortable
} from "@dnd-kit/sortable";
import { X } from "lucide-react";
import { CSS } from "@dnd-kit/utilities";

import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { cn } from "@/lib/utils";
import type { PromptTag } from "@/types/studio";

interface PromptTagManagerProps {
  tags: PromptTag[];
  onTagsChange: (tags: PromptTag[]) => void;
  suggestions?: string[];
}

export function PromptTagManager({ tags, onTagsChange, suggestions = [] }: PromptTagManagerProps) {
  const [inputValue, setInputValue] = useState("");

  const sensors = useSensors(
    useSensor(PointerSensor),
    useSensor(KeyboardSensor, {
      coordinateGetter: sortableKeyboardCoordinates
    })
  );

  const handleDragEnd = (event: DragEndEvent) => {
    const { active, over } = event;
    if (!over || active.id === over.id) {
      return;
    }
    const oldIndex = tags.findIndex((tag) => tag.id === active.id);
    const newIndex = tags.findIndex((tag) => tag.id === over.id);
    onTagsChange(arrayMove(tags, oldIndex, newIndex));
  };

  const addTag = (label: string) => {
    if (!label.trim()) return;
    if (tags.some((tag) => tag.label === label.trim())) return;
    onTagsChange([...tags, { id: crypto.randomUUID(), label: label.trim() }]);
    setInputValue("");
  };

  const removeTag = (id: string) => {
    onTagsChange(tags.filter((tag) => tag.id !== id));
  };

  const filteredSuggestions = useMemo(
    () => suggestions.filter((suggestion) => !tags.some((tag) => tag.label === suggestion)),
    [suggestions, tags]
  );

  return (
    <div className="space-y-3">
      <div className="flex items-center gap-2">
        <Input
          value={inputValue}
          placeholder="添加提示标签，例如：电影级、自然光"
          onChange={(event) => setInputValue(event.target.value)}
          onKeyDown={(event) => {
            if (event.key === "Enter") {
              event.preventDefault();
              addTag(inputValue);
            }
          }}
        />
        <Button type="button" onClick={() => addTag(inputValue)}>
          添加
        </Button>
      </div>

      <DndContext sensors={sensors} collisionDetection={closestCenter} onDragEnd={handleDragEnd}>
        <SortableContext items={tags.map((tag) => tag.id)} strategy={rectSortingStrategy}>
          <div className="flex flex-wrap gap-2">
            {tags.map((tag) => (
              <SortableTag key={tag.id} id={tag.id} label={tag.label} onRemove={() => removeTag(tag.id)} />
            ))}
            {tags.length === 0 && (
              <span className="text-xs text-muted-foreground">可通过拖拽调整标签优先级</span>
            )}
          </div>
        </SortableContext>
      </DndContext>

      {filteredSuggestions.length > 0 && (
        <div className="space-y-2">
          <div className="text-xs font-medium text-muted-foreground">推荐标签</div>
          <div className="flex flex-wrap gap-2">
            {filteredSuggestions.map((suggestion) => (
              <Badge
                key={suggestion}
                variant="secondary"
                className="cursor-pointer border border-dashed border-primary/30 bg-white/70 text-primary hover:border-primary hover:bg-primary/10"
                onClick={() => addTag(suggestion)}
              >
                {suggestion}
              </Badge>
            ))}
          </div>
        </div>
      )}
    </div>
  );
}

interface SortableTagProps {
  id: string;
  label: string;
  onRemove: () => void;
}

function SortableTag({ id, label, onRemove }: SortableTagProps) {
  const { attributes, listeners, setNodeRef, transform, transition, isDragging } = useSortable({ id });

  return (
    <Badge
      ref={setNodeRef}
      variant="default"
      className={cn(
        "group flex cursor-grab items-center gap-1 bg-primary/20 text-primary ring-1 ring-primary/20 transition hover:bg-primary/30",
        isDragging && "cursor-grabbing opacity-80"
      )}
      style={{ transform: CSS.Transform.toString(transform), transition }}
      {...attributes}
      {...listeners}
    >
      <span className="text-xs font-medium">{label}</span>
      <button
        type="button"
        onClick={onRemove}
        className="ml-1 rounded-full p-0.5 text-primary hover:bg-primary/20"
      >
        <X className="h-3 w-3" />
      </button>
    </Badge>
  );
}
