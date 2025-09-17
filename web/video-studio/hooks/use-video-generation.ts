"use client";

import { useCallback, useMemo, useRef, useState } from "react";
import type { GenerationPayload, GenerationResult } from "@/types/api";
import type { StudioConfig } from "@/lib/config";
import { pollGeneration, submitGeneration } from "@/lib/api";

export type GenerationPhase =
  | "idle"
  | "submitting"
  | "pending"
  | "running"
  | "completed"
  | "failed";

export interface GenerationState {
  phase: GenerationPhase;
  progress: number;
  requestId?: string;
  result?: GenerationResult;
  error?: string;
}

export function useVideoGeneration(config: StudioConfig) {
  const [state, setState] = useState<GenerationState>({
    phase: "idle",
    progress: 0
  });
  const abortRef = useRef(false);

  const reset = useCallback(() => {
    abortRef.current = false;
    setState({ phase: "idle", progress: 0 });
  }, []);

  const generate = useCallback(
    async (payload: GenerationPayload) => {
      abortRef.current = false;
      try {
        setState({ phase: "submitting", progress: 0 });
        const response = await submitGeneration(config, payload);
        if (response.code !== "success") {
          throw new Error(response.message || "提交任务失败");
        }
        const requestId = response.data.request_id;
        setState({ phase: "pending", progress: 0, requestId });

        const result = await pollGeneration(config, requestId, (update) => {
          if (abortRef.current) {
            return;
          }
          setState((prev) => ({
            ...prev,
            phase: update.status === "IN_PROGRESS" ? "running" : prev.phase,
            progress: update.progress,
            result: update
          }));
        });

        if (abortRef.current) {
          return;
        }

        setState({
          phase: result.status === "COMPLETED" ? "completed" : "failed",
          progress: result.progress,
          requestId,
          result,
          error: result.status === "FAILED" ? result.failReason : undefined
        });
      } catch (error) {
        if (abortRef.current) {
          return;
        }
        const message = error instanceof Error ? error.message : String(error);
        setState({
          phase: "failed",
          progress: 0,
          error: message
        });
      }
    },
    [config]
  );

  const cancel = useCallback(() => {
    abortRef.current = true;
    setState((prev) => ({ ...prev, phase: "idle" }));
  }, []);

  const statusLabel = useMemo(() => {
    switch (state.phase) {
      case "submitting":
        return "提交任务中...";
      case "pending":
        return "任务排队中";
      case "running":
        return `生成中 ${state.progress}%`;
      case "completed":
        return "生成完成";
      case "failed":
        return state.error ? `生成失败：${state.error}` : "生成失败";
      default:
        return "等待生成";
    }
  }, [state]);

  return {
    state,
    generate,
    reset,
    cancel,
    statusLabel
  };
}
