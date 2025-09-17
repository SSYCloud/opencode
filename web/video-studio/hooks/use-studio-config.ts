"use client";

import { useEffect, useState } from "react";
import { configService, type StudioConfig, defaultConfig } from "@/lib/config";

export function useStudioConfig() {
  const [config, setConfig] = useState<StudioConfig>(defaultConfig);
  const [isReady, setIsReady] = useState(false);

  useEffect(() => {
    const initial = configService.load();
    setConfig(initial);
    setIsReady(true);
    const unsubscribe = configService.subscribe(setConfig);
    return () => unsubscribe();
  }, []);

  const update = (partial: Partial<StudioConfig>) => {
    setConfig((prev) => {
      const next = { ...prev, ...partial };
      configService.save(next);
      return next;
    });
  };

  return { config, setConfig: update, isReady };
}
