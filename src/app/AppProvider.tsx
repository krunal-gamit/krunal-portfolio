import { createContext, useContext, useCallback, useState, useEffect, useMemo, useRef } from "react";
import type { AppMode, Profile, TerminalRecord } from "../types/portfolio";
import { appConfig } from "../app/appConfig";
import { storage } from "../utils/storage";
import { resolveProfile } from "../utils/publicContent";
import { useReducedMotion } from "../hooks/useReducedMotion";
import { createId } from "../utils/id";
import type { Toast } from "../utils/toast";

function getInitialMode(): AppMode {
  if (!appConfig.persistMode) return appConfig.defaultMode;
  const stored = storage.get<AppMode | null>(appConfig.storageKey, null);
  if (stored === "cli" || stored === "gui") return stored;
  const legacy = storage.get<AppMode | null>(appConfig.legacyStorageKey, null);
  if (legacy === "cli" || legacy === "gui") return legacy;
  return appConfig.defaultMode;
}

interface ToastContextType {
  toasts: Toast[];
  addToast: (message: string, type: Toast["type"]) => void;
  removeToast: (id: string) => void;
}

const ToastContext = createContext<ToastContextType | null>(null);

export function ToastProvider({ children }: { children: React.ReactNode }) {
  const [toasts, setToasts] = useState<Toast[]>([]);

  const addToast = useCallback((message: string, type: Toast["type"] = "info") => {
    const id = createId();
    setToasts((prev) => [...prev, { id, message, type }]);
    setTimeout(() => {
      setToasts((prev) => prev.filter((t) => t.id !== id));
    }, 2500);
  }, []);

  const removeToast = useCallback((id: string) => {
    setToasts((prev) => prev.filter((t) => t.id !== id));
  }, []);

  return (
    <ToastContext.Provider value={{ toasts, addToast, removeToast }}>
      {children}
    </ToastContext.Provider>
  );
}

export function useToast() {
  const ctx = useContext(ToastContext);
  if (!ctx) {
    throw new Error("useToast must be used within ToastProvider");
  }
  return ctx;
}

interface AppContextType {
  mode: AppMode;
  setMode: (next: AppMode) => void;
  toggleMode: () => void;
  transitionTargetMode: AppMode | null;
  transitionPhase: "idle" | "in" | "out";
  profile: Profile;
  bootComplete: boolean;
  markBootComplete: () => void;
  terminalHistory: TerminalRecord[];
  commandHistory: string[];
  addTerminalRecord: (record: Omit<TerminalRecord, "id" | "timestamp">) => string;
  updateTerminalRecord: (id: string, output: TerminalRecord["output"]) => void;
  addCommandToHistory: (command: string) => void;
  clearTerminalHistory: () => void;
  reducedMotion: boolean;
  setReducedMotionOverride: (value: boolean | null) => void;
}

const AppContext = createContext<AppContextType | null>(null);

export function AppProvider({ children }: { children: React.ReactNode }) {
  const [mode, setModeState] = useState<AppMode>(getInitialMode);
  const [transitionTargetMode, setTransitionTargetMode] = useState<AppMode | null>(null);
  const [transitionPhase, setTransitionPhase] = useState<"idle" | "in" | "out">("idle");
  const modeRef = useRef<AppMode>(mode);
  const swapTimerRef = useRef<number | null>(null);
  const fadeTimerRef = useRef<number | null>(null);
  const doneTimerRef = useRef<number | null>(null);
  const systemReducedMotion = useReducedMotion();
  const [reducedMotionOverride, setReducedMotionOverride] = useState<boolean | null>(null);
  const reducedMotion = reducedMotionOverride ?? systemReducedMotion;
  const [bootComplete, setBootComplete] = useState<boolean>(
    () => !appConfig.bootSequence || reducedMotion
  );
  const [terminalHistory, setTerminalHistory] = useState<TerminalRecord[]>([]);
  const [commandHistory, setCommandHistory] = useState<string[]>([]);
  const profile = useMemo(() => resolveProfile(), []);

  useEffect(() => {
    modeRef.current = mode;
  }, [mode]);

  const clearTransitionTimers = useCallback(() => {
    if (swapTimerRef.current !== null) {
      window.clearTimeout(swapTimerRef.current);
      swapTimerRef.current = null;
    }
    if (fadeTimerRef.current !== null) {
      window.clearTimeout(fadeTimerRef.current);
      fadeTimerRef.current = null;
    }
    if (doneTimerRef.current !== null) {
      window.clearTimeout(doneTimerRef.current);
      doneTimerRef.current = null;
    }
  }, []);

  useEffect(() => {
    return () => {
      clearTransitionTimers();
    };
  }, [clearTransitionTimers]);

  useEffect(() => {
    if (!appConfig.persistMode) return;
    const legacy = storage.get<AppMode | null>(appConfig.legacyStorageKey, null);
    if (legacy === "cli" || legacy === "gui") {
      const stored = storage.get<AppMode | null>(appConfig.storageKey, null);
      if (stored !== "cli" && stored !== "gui") {
        storage.set(appConfig.storageKey, legacy);
      }
      storage.remove(appConfig.legacyStorageKey);
    }
  }, []);

  const setMode = useCallback(
    (next: AppMode) => {
      if (next === modeRef.current) return;
      clearTransitionTimers();

      if (reducedMotion) {
        modeRef.current = next;
        setModeState(next);
        setTransitionPhase("idle");
        setTransitionTargetMode(null);
        if (appConfig.persistMode) {
          storage.set(appConfig.storageKey, next);
        }
        return;
      }

      const totalMs = Math.max(600, appConfig.modeSwitchDuration);
      const swapAt = Math.floor(totalMs * 0.56);
      const fadeAt = totalMs;
      const doneAt = totalMs + 260;

      setTransitionTargetMode(next);
      setTransitionPhase("in");

      swapTimerRef.current = window.setTimeout(() => {
        modeRef.current = next;
        setModeState(next);
        if (appConfig.persistMode) {
          storage.set(appConfig.storageKey, next);
        }
        swapTimerRef.current = null;
      }, swapAt);

      fadeTimerRef.current = window.setTimeout(() => {
        setTransitionPhase("out");
        fadeTimerRef.current = null;
      }, fadeAt);

      doneTimerRef.current = window.setTimeout(() => {
        setTransitionPhase("idle");
        setTransitionTargetMode(null);
        doneTimerRef.current = null;
      }, doneAt);
    },
    [clearTransitionTimers, reducedMotion]
  );

  const toggleMode = useCallback(() => {
    const next: AppMode = modeRef.current === "cli" ? "gui" : "cli";
    setMode(next);
  }, [setMode]);

  const markBootComplete = useCallback(() => {
    setBootComplete(true);
  }, []);

  const addTerminalRecord = useCallback(
    (record: Omit<TerminalRecord, "id" | "timestamp">) => {
      const id = createId();
      const entry: TerminalRecord = {
        ...record,
        id,
        timestamp: Date.now()
      };
      setTerminalHistory((prev) => [...prev, entry]);
      return id;
    },
    []
  );

  const updateTerminalRecord = useCallback((id: string, output: TerminalRecord["output"]) => {
    setTerminalHistory((prev) =>
      prev.map((record) => (record.id === id ? { ...record, output } : record))
    );
  }, []);

  const addCommandToHistory = useCallback((command: string) => {
    setCommandHistory((prev) => [command, ...prev]);
  }, []);

  const clearTerminalHistory = useCallback(() => {
    setTerminalHistory([]);
  }, []);

  return (
    <AppContext.Provider
      value={{
        mode,
        setMode,
        toggleMode,
        transitionTargetMode,
        transitionPhase,
        profile,
        bootComplete: bootComplete || reducedMotion,
        markBootComplete,
        terminalHistory,
        commandHistory,
        addTerminalRecord,
        updateTerminalRecord,
        addCommandToHistory,
        clearTerminalHistory,
        reducedMotion,
        setReducedMotionOverride
      }}
    >
      {children}
    </AppContext.Provider>
  );
}

export const useApp = () => {
  const ctx = useContext(AppContext);
  if (!ctx) {
    throw new Error("useApp must be used within AppProvider");
  }
  return ctx;
};
