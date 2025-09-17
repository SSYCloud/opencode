"use client";

import { VideoIcon } from "lucide-react";

import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Skeleton } from "@/components/ui/skeleton";
import type { GenerationState } from "@/hooks/use-video-generation";

interface VideoResultPanelProps {
  status: GenerationState;
}

export function VideoResultPanel({ status }: VideoResultPanelProps) {
  const hasResult = status.result?.videoUrls?.length;

  return (
    <Card className="border-primary/10 shadow-xl">
      <CardHeader>
        <CardTitle className="flex items-center gap-2 text-primary">
          <VideoIcon className="h-4 w-4" /> 生成结果
        </CardTitle>
      </CardHeader>
      <CardContent className="space-y-3">
        {hasResult ? (
          <div className="grid gap-4 md:grid-cols-2">
            {status.result?.videoUrls.map((url, index) => (
              <div key={url} className="rounded-xl border border-primary/10 bg-black/80 p-2 shadow-lg">
                <video
                  src={url}
                  controls
                  className="aspect-video w-full rounded-lg border border-slate-700"
                />
                <div className="mt-2 flex items-center justify-between text-xs text-slate-200">
                  <span>版本 {index + 1}</span>
                  <div className="flex items-center gap-2">
                    <Button size="sm" variant="secondary" asChild>
                      <a href={url} target="_blank" rel="noopener noreferrer">
                        预览
                      </a>
                    </Button>
                    <Button size="sm" variant="outline" asChild>
                      <a href={url} download={`video-${index + 1}.mp4`}>
                        下载
                      </a>
                    </Button>
                  </div>
                </div>
              </div>
            ))}
          </div>
        ) : status.phase === "running" || status.phase === "pending" || status.phase === "submitting" ? (
          <div className="grid gap-3 md:grid-cols-2">
            {Array.from({ length: 2 }).map((_, index) => (
              <div
                key={index}
                className="flex aspect-video w-full items-center justify-center rounded-xl border border-dashed border-primary/20 bg-white/60"
              >
                <Skeleton className="h-12 w-12 rounded-full" />
              </div>
            ))}
          </div>
        ) : (
          <div className="flex aspect-video w-full items-center justify-center rounded-xl border border-dashed border-primary/30 bg-white/70 text-sm text-muted-foreground">
            生成后将在此处展示视频预览
          </div>
        )}
      </CardContent>
    </Card>
  );
}
