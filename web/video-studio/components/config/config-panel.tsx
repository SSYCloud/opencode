"use client";

import { useMemo } from "react";
import { Settings } from "lucide-react";

import { Button } from "@/components/ui/button";
import { Card, CardContent, CardFooter, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Switch } from "@/components/ui/switch";
import type { StudioConfig, VideoModel } from "@/lib/config";
import { toast } from "@/components/ui/use-toast";

const MODEL_OPTIONS: Array<{ label: string; value: VideoModel; provider: string }> = [
  { label: "Google Veo 3", value: "google/veo3", provider: "Google" },
  { label: "Google Veo 2", value: "google/veo2", provider: "Google" },
  { label: "OpenAI Sora", value: "openai/sora", provider: "OpenAI" },
  { label: "豆包 Seedance Pro", value: "bytedance/doubao-seedance-1.0-pro", provider: "字节跳动" },
  { label: "豆包 Seedance Lite T2V", value: "bytedance/doubao-seedance-1.0-lite-t2v", provider: "字节跳动" },
  { label: "豆包 Seedance Lite I2V", value: "bytedance/doubao-seedance-1.0-lite-i2v", provider: "字节跳动" },
  { label: "即梦 Ti2V Pro", value: "bytedance/jimeng_ti2v_v30_pro", provider: "即梦" },
  { label: "即梦 T2V 标准", value: "bytedance/jimeng_t2v_v30", provider: "即梦" },
  { label: "即梦 I2V 首帧", value: "bytedance/jimeng_i2v_first_v30", provider: "即梦" },
  { label: "即梦 I2V 首尾", value: "bytedance/jimeng_i2v_first_tail_v30", provider: "即梦" },
  { label: "MiniMax T2V Director", value: "minimax/t2v-01-director", provider: "MiniMax" },
  { label: "MiniMax I2V Director", value: "minimax/i2v-01-director", provider: "MiniMax" },
  { label: "MiniMax I2V Live", value: "minimax/i2v-01-live", provider: "MiniMax" },
  { label: "MiniMax S2V", value: "minimax/s2v-01", provider: "MiniMax" },
  { label: "Vidu 1.5", value: "vidu/vidu-1.5", provider: "Vidu" },
  { label: "Vidu 2.0", value: "vidu/vidu-2.0", provider: "Vidu" },
  { label: "Vidu Q1", value: "vidu/vidu-q1", provider: "Vidu" }
];

interface ConfigPanelProps {
  config: StudioConfig;
  onConfigChange: (config: Partial<StudioConfig>) => void;
}

export function ConfigPanel({ config, onConfigChange }: ConfigPanelProps) {
  const providerHint = useMemo(() => {
    const current = MODEL_OPTIONS.find((option) => option.value === config.model);
    return current ? `${current.provider} · ${current.label}` : "";
  }, [config.model]);

  return (
    <Card className="border-primary/10 shadow-xl">
      <CardHeader>
        <CardTitle className="flex items-center gap-2 text-primary">
          <Settings className="h-4 w-4" /> 配置中心
        </CardTitle>
      </CardHeader>
      <CardContent className="space-y-4 text-sm">
        <div className="space-y-2">
          <Label>API Key</Label>
          <Input
            value={config.apiKey}
            type="password"
            placeholder="胜算云 API Key"
            onChange={(event) => onConfigChange({ apiKey: event.target.value })}
          />
        </div>
        <div className="space-y-2">
          <Label>基础 URL</Label>
          <Input
            value={config.baseUrl}
            onChange={(event) => onConfigChange({ baseUrl: event.target.value })}
          />
        </div>
        <div className="space-y-2">
          <Label>选择模型</Label>
          <Select
            value={config.model}
            onValueChange={(value: VideoModel) => onConfigChange({ model: value })}
          >
            <SelectTrigger>
              <SelectValue placeholder="选择模型" />
            </SelectTrigger>
            <SelectContent>
              {MODEL_OPTIONS.map((option) => (
                <SelectItem key={option.value} value={option.value}>
                  {option.label}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
          {providerHint && <p className="text-xs text-muted-foreground">{providerHint}</p>}
        </div>
        <div className="grid grid-cols-2 gap-3">
          <div className="space-y-2">
            <Label>宽高比</Label>
            <Select
              value={config.aspectRatio}
              onValueChange={(value: StudioConfig["aspectRatio"]) =>
                onConfigChange({ aspectRatio: value })
              }
            >
              <SelectTrigger>
                <SelectValue placeholder="16:9" />
              </SelectTrigger>
              <SelectContent>
                {(["16:9", "9:16", "1:1", "4:3", "3:4", "21:9"] as const).map((ratio) => (
                  <SelectItem key={ratio} value={ratio}>
                    {ratio}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>
          <div className="space-y-2">
            <Label>分辨率</Label>
            <Select
              value={config.resolution}
              onValueChange={(value: StudioConfig["resolution"]) =>
                onConfigChange({ resolution: value })
              }
            >
              <SelectTrigger>
                <SelectValue placeholder="1080p" />
              </SelectTrigger>
              <SelectContent>
                {(["360p", "480p", "720p", "1080p"] as const).map((resolution) => (
                  <SelectItem key={resolution} value={resolution}>
                    {resolution}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>
        </div>
        <div className="space-y-2">
          <Label>时长 (秒)</Label>
          <Input
            type="number"
            min={4}
            max={30}
            value={config.duration}
            onChange={(event) =>
              onConfigChange({ duration: Number(event.target.value) || config.duration })
            }
          />
        </div>
        <div className="space-y-3 rounded-lg border border-primary/10 bg-primary/5 p-3">
          <div className="flex items-center justify-between">
            <div>
              <div className="text-sm font-medium">智能加强 Prompt</div>
              <p className="text-xs text-muted-foreground">
                使用 System Prompt 自动优化用户描述，提高生成质量
              </p>
            </div>
            <Switch
              checked={config.enhancePrompt}
              onCheckedChange={(checked) => onConfigChange({ enhancePrompt: checked })}
            />
          </div>
          <div className="flex items-center justify-between">
            <div>
              <div className="text-sm font-medium">生成音频</div>
              <p className="text-xs text-muted-foreground">部分模型支持同步生成背景音效</p>
            </div>
            <Switch
              checked={config.generateAudio}
              onCheckedChange={(checked) => onConfigChange({ generateAudio: checked })}
            />
          </div>
          <div className="flex items-center justify-between">
            <div>
              <div className="text-sm font-medium">自动负向提示</div>
              <p className="text-xs text-muted-foreground">
                自动附加常用负向词（模糊、低质量等）以避免生成缺陷
              </p>
            </div>
            <Switch
              checked={config.autoApplyNegativePrompt}
              onCheckedChange={(checked) => onConfigChange({ autoApplyNegativePrompt: checked })}
            />
          </div>
        </div>
      </CardContent>
      <CardFooter className="border-t border-dashed border-primary/10 bg-white/60">
        <Button
          type="button"
          className="w-full"
          variant="outline"
          onClick={() => {
            navigator.clipboard
              .writeText(JSON.stringify(config, null, 2))
              .then(() => toast({ title: "配置已复制", variant: "success" }))
              .catch(() =>
                toast({ title: "复制失败", variant: "destructive", description: "请手动选择复制" })
              );
          }}
        >
          复制配置
        </Button>
      </CardFooter>
    </Card>
  );
}
