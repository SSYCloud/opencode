export type VideoModel =
  | "google/veo3"
  | "google/veo2"
  | "openai/sora"
  | "bytedance/doubao-seedance-1.0-pro"
  | "bytedance/doubao-seedance-1.0-lite-t2v"
  | "bytedance/doubao-seedance-1.0-lite-i2v"
  | "bytedance/jimeng_ti2v_v30_pro"
  | "bytedance/jimeng_t2v_v30"
  | "bytedance/jimeng_i2v_first_v30"
  | "bytedance/jimeng_i2v_first_tail_v30"
  | "minimax/t2v-01-director"
  | "minimax/i2v-01-director"
  | "minimax/i2v-01-live"
  | "minimax/s2v-01"
  | "vidu/vidu-1.5"
  | "vidu/vidu-2.0"
  | "vidu/vidu-q1";

export interface StudioConfig {
  apiKey: string;
  baseUrl: string;
  model: VideoModel;
  aspectRatio: "16:9" | "9:16" | "1:1" | "4:3" | "3:4" | "21:9";
  duration: number;
  resolution: "480p" | "720p" | "1080p" | "360p";
  enhancePrompt: boolean;
  generateAudio: boolean;
  autoApplyNegativePrompt: boolean;
}

const STORAGE_KEY = "video-studio-config";

const defaultConfig: StudioConfig = {
  apiKey: "",
  baseUrl: "https://router.shengsuanyun.com/api",
  model: "google/veo3",
  aspectRatio: "16:9",
  duration: 8,
  resolution: "1080p",
  enhancePrompt: true,
  generateAudio: false,
  autoApplyNegativePrompt: true
};

export class ConfigService {
  private subscribers = new Set<(config: StudioConfig) => void>();

  load(): StudioConfig {
    if (typeof window === "undefined") {
      return defaultConfig;
    }

    try {
      const raw = window.localStorage.getItem(STORAGE_KEY);
      if (!raw) {
        return defaultConfig;
      }
      const parsed = JSON.parse(raw) as Partial<StudioConfig>;
      return { ...defaultConfig, ...parsed };
    } catch (error) {
      console.error("Failed to parse stored config", error);
      return defaultConfig;
    }
  }

  save(config: StudioConfig) {
    if (typeof window === "undefined") {
      return;
    }
    window.localStorage.setItem(STORAGE_KEY, JSON.stringify(config));
    this.notify(config);
  }

  update(partial: Partial<StudioConfig>) {
    const next = { ...this.load(), ...partial };
    this.save(next);
  }

  subscribe(handler: (config: StudioConfig) => void) {
    this.subscribers.add(handler);
    return () => {
      this.subscribers.delete(handler);
    };
  }

  private notify(config: StudioConfig) {
    for (const subscriber of this.subscribers) {
      subscriber(config);
    }
  }
}

export const configService = new ConfigService();
export { defaultConfig };
