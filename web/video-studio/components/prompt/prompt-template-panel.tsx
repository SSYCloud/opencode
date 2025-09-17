"use client";

import { useRef } from "react";
import { Download, Library, Upload } from "lucide-react";

import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Textarea } from "@/components/ui/textarea";
import { toast } from "@/components/ui/use-toast";
import type { PromptTemplate } from "@/types/studio";

interface PromptTemplatePanelProps {
  templates: PromptTemplate[];
  onApplyTemplate: (template: PromptTemplate) => void;
  onTemplatesChange: (templates: PromptTemplate[]) => void;
}

export function PromptTemplatePanel({
  templates,
  onApplyTemplate,
  onTemplatesChange
}: PromptTemplatePanelProps) {
  const fileInputRef = useRef<HTMLInputElement | null>(null);

  const handleExport = () => {
    const blob = new Blob([JSON.stringify(templates, null, 2)], {
      type: "application/json"
    });
    const url = URL.createObjectURL(blob);
    const link = document.createElement("a");
    link.href = url;
    link.download = `prompt-templates-${Date.now()}.json`;
    link.click();
    URL.revokeObjectURL(url);
    toast({ title: "模板已导出", variant: "success" });
  };

  const handleImport = async (files: FileList | null) => {
    if (!files || files.length === 0) return;
    const file = files[0];
    try {
      const text = await file.text();
      const data = JSON.parse(text) as PromptTemplate[];
      if (!Array.isArray(data)) {
        throw new Error("模板格式不正确");
      }
      onTemplatesChange([
        ...templates,
        ...data.map((item) => ({
          ...item,
          id: item.id ?? crypto.randomUUID()
        }))
      ]);
      toast({ title: "模板导入成功", description: `新增 ${data.length} 个模板` });
    } catch (error) {
      const message = error instanceof Error ? error.message : "导入失败";
      toast({ title: "模板导入失败", description: message, variant: "destructive" });
    } finally {
      if (fileInputRef.current) {
        fileInputRef.current.value = "";
      }
    }
  };

  return (
    <Card className="border-primary/10 shadow-lg">
      <CardHeader>
        <CardTitle className="flex items-center justify-between text-primary">
          <span className="flex items-center gap-2">
            <Library className="h-4 w-4" /> Prompt 模板
          </span>
          <div className="flex items-center gap-2">
            <Button type="button" variant="ghost" size="icon" onClick={handleExport}>
              <Download className="h-4 w-4" />
            </Button>
            <Button
              type="button"
              variant="ghost"
              size="icon"
              onClick={() => fileInputRef.current?.click()}
            >
              <Upload className="h-4 w-4" />
            </Button>
            <input
              ref={fileInputRef}
              type="file"
              accept="application/json"
              className="hidden"
              onChange={(event) => handleImport(event.target.files)}
            />
          </div>
        </CardTitle>
      </CardHeader>
      <CardContent className="space-y-4">
        {templates.length === 0 ? (
          <div className="rounded-lg border border-dashed border-primary/20 bg-white/60 p-4 text-xs text-muted-foreground">
            保存你的常用 Prompt，或导入 JSON 模板文件快速搭建模板库。
          </div>
        ) : (
          <div className="space-y-3 max-h-[320px] overflow-y-auto pr-2 scrollbar-thin">
            {templates.map((template) => (
              <div
                key={template.id}
                className="rounded-lg border border-primary/10 bg-white/70 p-3 shadow-sm transition hover:border-primary/40 hover:shadow-md"
              >
                <div className="flex items-center justify-between text-sm font-medium text-slate-700">
                  <span>{template.name}</span>
                  <Button type="button" size="sm" variant="outline" onClick={() => onApplyTemplate(template)}>
                    使用
                  </Button>
                </div>
                {template.description && (
                  <p className="mt-1 text-xs text-muted-foreground">{template.description}</p>
                )}
                <Textarea
                  value={template.prompt}
                  readOnly
                  className="mt-2 min-h-[80px] text-xs"
                />
              </div>
            ))}
          </div>
        )}
      </CardContent>
    </Card>
  );
}
