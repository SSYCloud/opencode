"use client";

import { Loader2, Sparkles } from "lucide-react";

import { Button } from "@/components/ui/button";
import { Card, CardContent, CardFooter, CardHeader, CardTitle } from "@/components/ui/card";
import { Progress } from "@/components/ui/progress";
import { toast } from "@/components/ui/use-toast";
import type { GenerationPhase, GenerationState } from "@/hooks/use-video-generation";

interface GenerationStatusProps {
  status: GenerationState;
  label: string;
  onCancel: () => void;
  onReset: () => void;
}

const STATUS_COLORS: Record<GenerationPhase, string> = {
  idle: "bg-slate-100 text-slate-600",
  submitting: "bg-blue-50 text-blue-600",
  pending: "bg-blue-50 text-blue-600",
  running: "bg-blue-100 text-blue-700",
  completed: "bg-emerald-50 text-emerald-600",
  failed: "bg-rose-50 text-rose-600"
};

export function GenerationStatus({ status, label, onCancel, onReset }: GenerationStatusProps) {
  const showProgress = status.phase === "running" || status.phase === "pending" || status.phase === "submitting";
  const showAction = status.phase === "running" || status.phase === "pending" || status.phase === "submitting";

  return (
    <Card className="border-primary/10 shadow-lg">
      <CardHeader>
        <CardTitle className="flex items-center gap-2 text-primary">
          <Sparkles className="h-4 w-4" /> 生成状态
        </CardTitle>
      </CardHeader>
      <CardContent className="space-y-3 text-sm">
        <div className={`rounded-lg px-3 py-2 text-xs font-medium ${STATUS_COLORS[status.phase]}`}>
          {label}
        </div>
        {showProgress && (
          <div className="space-y-2">
            <Progress value={status.progress} />
            <div className="text-xs text-muted-foreground">当前进度：{status.progress}%</div>
          </div>
        )}
        {status.phase === "completed" && status.result?.videoUrls.length ? (
          <div className="space-y-2 rounded-lg border border-emerald-100 bg-emerald-50/70 p-3 text-xs text-emerald-700">
            <div className="font-semibold">视频生成完成</div>
            <ul className="space-y-1">
              {status.result.videoUrls.map((url, index) => (
                <li key={url} className="flex items-center justify-between gap-2">
                  <span>版本 {index + 1}</span>
                  <a
                    href={url}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="text-emerald-600 underline"
                  >
                    查看
                  </a>
                </li>
              ))}
            </ul>
          </div>
        ) : null}
        {status.phase === "failed" && (
          <div className="rounded-lg border border-rose-100 bg-rose-50/80 p-3 text-xs text-rose-600">
            <div className="font-semibold">生成失败</div>
            <p>{status.error ?? "请检查配置或稍后再试"}</p>
          </div>
        )}
      </CardContent>
      <CardFooter className="flex items-center justify-between border-t border-dashed border-primary/10 bg-white/60">
        {showAction ? (
          <Button type="button" variant="outline" onClick={onCancel}>
            <Loader2 className="mr-2 h-4 w-4 animate-spin" /> 取消任务
          </Button>
        ) : (
          <Button type="button" variant="outline" onClick={onReset}>
            重置
          </Button>
        )}
        <Button
          type="button"
          onClick={() => {
            if (!status.result?.requestId) {
              toast({ title: "暂无任务 ID", variant: "destructive" });
              return;
            }
            navigator.clipboard
              .writeText(status.result.requestId)
              .then(() => toast({ title: "任务 ID 已复制" }))
              .catch(() => toast({ title: "复制失败", variant: "destructive" }));
          }}
        >
          复制任务 ID
        </Button>
      </CardFooter>
    </Card>
  );
}
