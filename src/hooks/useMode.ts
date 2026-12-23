import { useCallback, useEffect, useState } from "react";
import type { AppMode } from "../types/portfolio";
import { appConfig } from "../app/appConfig";
import { storage } from "../utils/storage";

export function useMode() {
  const [mode, setModeState] = useState<AppMode>(appConfig.defaultMode);
  const [mounted, setMounted] = useState(false);

  useEffect(() => {
    setMounted(true);
    if (appConfig.persistMode) {
      const stored = storage.get<AppMode | null>(appConfig.storageKey, null);
      if (stored === "cli" || stored === "gui") {
        setModeState(stored);
      }
    }
  }, []);

  const setMode = useCallback(
    (next: AppMode) => {
      setModeState(next);
      if (appConfig.persistMode) {
        storage.set(appConfig.storageKey, next);
      }
    },
    []
  );

  const toggle = useCallback(() => {
    setModeState((prev) => {
      const next: AppMode = prev === "cli" ? "gui" : "cli";
      if (appConfig.persistMode) {
        storage.set(appConfig.storageKey, next);
      }
      return next;
    });
  }, []);

  if (!mounted) {
    return { mode: appConfig.defaultMode, setMode, toggle, isHydrating: true };
  }

  return { mode, setMode, toggle, isHydrating: false };
}
