"use client";

import { useMemo } from "react";
import { ImageIcon, Upload } from "lucide-react";

import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Label } from "@/components/ui/label";
import { formatBytes } from "@/lib/utils";
import type { ReferenceImage } from "@/types/studio";

interface ReferenceImageUploaderProps {
  images: ReferenceImage[];
  onImagesChange: (images: ReferenceImage[]) => void;
}

export function ReferenceImageUploader({
  images,
  onImagesChange
}: ReferenceImageUploaderProps) {
  const totalSize = useMemo(
    () => images.reduce((acc, curr) => acc + curr.size, 0),
    [images]
  );

  const handleFiles = (files: FileList | null) => {
    if (!files) return;
    const next = Array.from(files).slice(0, 4 - images.length).map((file) => ({
      id: crypto.randomUUID(),
      file,
      size: file.size,
      previewUrl: URL.createObjectURL(file)
    }));
    onImagesChange([...images, ...next]);
  };

  const removeImage = (id: string) => {
    onImagesChange(images.filter((image) => image.id !== id));
  };

  return (
    <Card className="border-primary/10 shadow-lg">
      <CardHeader>
        <CardTitle className="flex items-center gap-2 text-primary">
          <ImageIcon className="h-4 w-4" /> 参考图片
        </CardTitle>
      </CardHeader>
      <CardContent className="space-y-4">
        <div className="rounded-xl border-2 border-dashed border-primary/20 bg-primary/5 p-6 text-center">
          <Upload className="mx-auto mb-2 h-8 w-8 text-primary" />
          <p className="text-sm text-muted-foreground">
            最多上传 4 张参考图片，支持 PNG/JPG
          </p>
          <Label className="mt-3 inline-flex justify-center">
            <span className="sr-only">上传图片</span>
            <input
              type="file"
              accept="image/png,image/jpeg"
              multiple
              className="hidden"
              onChange={(event) => handleFiles(event.target.files)}
            />
            <Button type="button" variant="secondary" size="sm">
              选择图片
            </Button>
          </Label>
        </div>

        {images.length > 0 && (
          <div className="space-y-3">
            <div className="flex items-center justify-between text-xs text-muted-foreground">
              <span>已上传 {images.length} 张</span>
              <span>总大小：{formatBytes(totalSize)}</span>
            </div>
            <div className="grid grid-cols-2 gap-3">
              {images.map((image) => (
                <div
                  key={image.id}
                  className="group relative overflow-hidden rounded-lg border border-primary/10 bg-white/60 shadow"
                >
                  <img
                    src={image.previewUrl}
                    alt={image.file.name}
                    className="h-28 w-full object-cover transition group-hover:scale-105"
                  />
                  <div className="absolute inset-x-0 bottom-0 flex items-center justify-between bg-gradient-to-t from-black/60 to-transparent px-2 py-1 text-[11px] text-white">
                    <span className="truncate pr-2">{image.file.name}</span>
                    <span>{formatBytes(image.size)}</span>
                  </div>
                  <button
                    className="absolute right-2 top-2 rounded-full bg-black/30 px-2 py-1 text-[10px] text-white backdrop-blur"
                    onClick={() => removeImage(image.id)}
                  >
                    删除
                  </button>
                </div>
              ))}
            </div>
          </div>
        )}
      </CardContent>
    </Card>
  );
}
