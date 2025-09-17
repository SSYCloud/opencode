import { sleep } from "@/lib/utils";
import type { StudioConfig } from "@/lib/config";
import type {
  GenerationPayload,
  GenerationResult,
  TaskResponse
} from "@/types/api";

async function request<T>(
  input: RequestInfo,
  init: RequestInit,
  apiKey: string
): Promise<T> {
  const headers = new Headers(init.headers);
  if (apiKey) {
    headers.set("Authorization", `Bearer ${apiKey}`);
  }

  const response = await fetch(input, {
    ...init,
    headers
  });

  if (!response.ok) {
    const text = await response.text();
    throw new Error(text || response.statusText);
  }

  return (await response.json()) as T;
}

export async function submitGeneration(
  config: StudioConfig,
  payload: GenerationPayload
): Promise<TaskResponse> {
  const url = `${config.baseUrl.replace(/\/$/, "")}/v1/tasks/generations`;
  return request<TaskResponse>(
    url,
    {
      method: "POST",
      headers: {
        "Content-Type": "application/json"
      },
      body: JSON.stringify(payload)
    },
    config.apiKey
  );
}

export async function pollGeneration(
  config: StudioConfig,
  requestId: string,
  onUpdate?: (result: GenerationResult) => void
): Promise<GenerationResult> {
  const endpoint = `${config.baseUrl.replace(/\/$/, "")}/v1/tasks/generations/${requestId}`;

  await sleep(2000);

  while (true) {
    const response = await request<TaskResponse>(
      endpoint,
      { method: "GET" },
      config.apiKey
    );

    const { data } = response;
    const progress = parseInt(data.progress?.replace("%", "") ?? "0", 10);
    const result: GenerationResult = {
      requestId: data.request_id,
      status: data.status,
      failReason: data.fail_reason,
      progress: Number.isNaN(progress) ? 0 : progress,
      videoUrls: data.data?.video_urls ?? [],
      raw: data
    };

    onUpdate?.(result);

    if (data.status === "COMPLETED" || data.status === "FAILED") {
      return result;
    }

    await sleep(1000);
  }
}
