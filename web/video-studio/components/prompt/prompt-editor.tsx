"use client";

import { useState } from "react";
import { FileText, Save } from "lucide-react";

import { Button } from "@/components/ui/button";
import { Card, CardContent, CardFooter, CardHeader, CardTitle } from "@/components/ui/card";
import { Textarea } from "@/components/ui/textarea";
import { toast } from "@/components/ui/use-toast";
import type { PromptTemplate } from "@/types/studio";

interface PromptEditorProps {
  prompt: string;
  onPromptChange: (value: string) => void;
  onSaveTemplate: (template: PromptTemplate) => void;
}

export function PromptEditor({ prompt, onPromptChange, onSaveTemplate }: PromptEditorProps) {
  const [templateName, setTemplateName] = useState("");
  const [templateDescription, setTemplateDescription] = useState("");

  const handleSaveTemplate = () => {
    if (!templateName.trim()) {
      toast({
        title: "请输入模板名称",
        variant: "destructive"
      });
      return;
    }
    onSaveTemplate({
      id: crypto.randomUUID(),
      name: templateName.trim(),
      description: templateDescription.trim(),
      prompt
    });
    setTemplateName("");
    setTemplateDescription("");
    toast({ title: "模板已保存", description: "可在左侧模板面板中复用" });
  };

  return (
    <Card className="border-primary/10 shadow-lg">
      <CardHeader>
        <CardTitle className="flex items-center gap-2 text-primary">
          <FileText className="h-4 w-4" /> Prompt 编辑器
        </CardTitle>
      </CardHeader>
      <CardContent className="space-y-3">
        <Textarea
          value={prompt}
          onChange={(event) => onPromptChange(event.target.value)}
          placeholder="描述你想要生成的视频，例如场景、角色、镜头、光线、情绪等。"
          className="min-h-[220px] bg-white/60"
        />
        <div className="grid gap-2 rounded-lg bg-white/50 p-3 text-xs text-muted-foreground">
          <div className="font-semibold text-slate-600">系统提示建议：</div>
          <ul className="space-y-1 list-disc pl-4">
            <li>结合标签信息，描述镜头运动、光线、气氛等细节</li>
            <li>如果使用了模板或参考图，请在 Prompt 中说明关联关系</li>
            <li>可加入参数如画面风格、帧率、质感等以提升一致性</li>
          </ul>
        </div>
      </CardContent>
      <CardFooter className="flex flex-col gap-3 border-t border-dashed border-primary/10 bg-primary/5">
        <div className="grid w-full gap-2">
          <input
            value={templateName}
            placeholder="模板名称"
            className="h-9 rounded-md border border-primary/20 bg-white/80 px-3 text-sm shadow-sm focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary"
            onChange={(event) => setTemplateName(event.target.value)}
          />
          <textarea
            value={templateDescription}
            placeholder="模板说明（可选）"
            className="min-h-[60px] rounded-md border border-primary/20 bg-white/80 px-3 py-2 text-xs shadow-sm focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary"
            onChange={(event) => setTemplateDescription(event.target.value)}
          />
        </div>
        <Button type="button" className="w-full" onClick={handleSaveTemplate}>
          <Save className="mr-2 h-4 w-4" /> 保存为模板
        </Button>
      </CardFooter>
    </Card>
  );
}
