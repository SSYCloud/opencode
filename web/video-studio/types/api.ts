export interface TaskData {
  request_id: string;
  task_id: string;
  action?: string;
  status: TaskStatus;
  fail_reason?: string;
  submit_time?: number;
  start_time?: number;
  finish_time?: number;
  progress?: string;
  data?: {
    video_urls?: string[];
    image_urls?: string[];
    text?: string;
    progress?: number;
  };
}

export interface TaskResponse {
  code: string;
  message: string;
  data: TaskData;
}

export type TaskStatus =
  | "SUBMITTING"
  | "PENDING"
  | "SUBMITTED"
  | "QUEUED"
  | "IN_PROGRESS"
  | "COMPLETED"
  | "FAILED"
  | "CANCELLED"
  | "TIMEOUT"
  | "UNKNOWN";

export interface GenerationResult {
  requestId: string;
  status: TaskStatus;
  progress: number;
  videoUrls: string[];
  failReason?: string;
  raw: TaskData;
}

export interface GenerationPayload {
  model: string;
  prompt: string;
  negative_prompt?: string;
  aspect_ratio?: string;
  duration_seconds?: number;
  resolution?: string;
  enhance_prompt?: boolean;
  generate_audio?: boolean;
  person_generation?: string;
  sample_count?: number;
  seed?: number;
  storage_uri?: string;
  image?: string;
  last_frame?: string;
  image_list?: Array<{ image: string; role?: string }>;
  template_video?: string;
}
