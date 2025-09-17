"use client";

import { useState } from "react";
import { Upload, Video } from "lucide-react";

import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Label } from "@/components/ui/label";
import { formatBytes } from "@/lib/utils";
import type { TemplateVideo } from "@/types/studio";

interface VideoTemplateUploaderProps {
  templateVideo?: TemplateVideo;
  onTemplateChange: (video?: TemplateVideo) => void;
  onInsertPrompt: (details: { name: string; size: number }) => void;
}

export function VideoTemplateUploader({
  templateVideo,
  onTemplateChange,
  onInsertPrompt
}: VideoTemplateUploaderProps) {
  const [isHovering, setIsHovering] = useState(false);

  const handleFile = (file: File) => {
    const url = URL.createObjectURL(file);
    const template: TemplateVideo = {
      id: crypto.randomUUID(),
      file,
      url,
      name: file.name,
      size: file.size
    };
    onTemplateChange(template);
  };

  return (
    <Card className="card-gradient border-primary/10 shadow-lg">
      <CardHeader>
        <CardTitle className="flex items-center gap-2 text-primary">
          <Video className="h-4 w-4" /> 视频模板上传
        </CardTitle>
      </CardHeader>
      <CardContent className="space-y-4">
        <div
          className="flex flex-col items-center justify-center rounded-xl border-2 border-dashed border-primary/30 bg-primary/5 px-4 py-10 text-center transition hover:border-primary/60"
          onDragEnter={() => setIsHovering(true)}
          onDragLeave={() => setIsHovering(false)}
          onDragOver={(event) => {
            event.preventDefault();
            setIsHovering(true);
          }}
          onDrop={(event) => {
            event.preventDefault();
            const file = event.dataTransfer.files?.[0];
            if (file) {
              handleFile(file);
            }
            setIsHovering(false);
          }}
        >
          <Upload className="mb-3 h-10 w-10 text-primary" />
          <p className="text-sm text-muted-foreground">
            拖拽或点击上传视频模板 (MP4, MOV)
          </p>
          <Label className="mt-3">
            <span className="sr-only">上传模板</span>
            <input
              type="file"
              accept="video/mp4,video/quicktime"
              className="hidden"
              onChange={(event) => {
                const file = event.target.files?.[0];
                if (file) {
                  handleFile(file);
                }
              }}
            />
            <Button type="button" variant="secondary" size="sm">
              选择文件
            </Button>
          </Label>
        </div>

        {templateVideo ? (
          <div className="space-y-3 rounded-lg border border-primary/10 bg-white/40 p-3 text-sm shadow-sm">
            <div className="flex items-center justify-between">
              <div>
                <div className="font-medium text-slate-800">{templateVideo.name}</div>
                <div className="text-xs text-muted-foreground">
                  {formatBytes(templateVideo.size)}
                </div>
              </div>
              <Button
                type="button"
                variant="ghost"
                size="sm"
                onClick={() => onTemplateChange(undefined)}
              >
                移除
              </Button>
            </div>
            <video
              className="h-48 w-full rounded-lg border border-primary/10 object-cover"
              src={templateVideo.url}
              controls
            />
            <Button
              type="button"
              className="w-full"
              onClick={() =>
                onInsertPrompt({
                  name: templateVideo.name,
                  size: templateVideo.size
                })
              }
            >
              将模板信息写入 Prompt
            </Button>
          </div>
        ) : (
          <p className="text-xs text-muted-foreground">
            上传模板后可预览并将模板描述写入到 Prompt 中，提高生成一致性。
          </p>
        )}
      </CardContent>
    </Card>
  );
}
