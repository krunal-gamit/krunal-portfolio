import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import type { AppMode } from "../../types/portfolio";
import type { FinderFolderId } from "./finderData";
import { buildCommandRegistry, completableCommands, resolveCommand } from "./commandRegistry";
import { parseCommand } from "./commandParser";
import { CommandLoader } from "./CommandLoader";
import { useApp, useToast } from "../../app/AppProvider";

const COMMAND_LOAD_DELAY_MS = 420;

const FINDER_FOLDER_ALIASES: Record<string, FinderFolderId> = {
  home: "home",
  profile: "profile",
  about: "profile",
  experience: "experience",
  work: "experience",
  skills: "skills",
  stack: "skills",
  projects: "projects",
  education: "education",
  edu: "education",
  certifications: "certifications",
  certs: "certifications",
  community: "community"
};

export function useTerminal(
  onSwitch: (mode: AppMode) => void,
  onOpenFinder?: (folder?: FinderFolderId, selectedId?: string | null) => void
) {
  const [input, setInput] = useState("");
  const [historyIndex, setHistoryIndex] = useState(-1);
  const [isScrolledToBottom, setIsScrolledToBottom] = useState(true);
  const completionIndexRef = useRef(0);
  const pendingTimersRef = useRef<Set<number>>(new Set());
  const {
    profile,
    terminalHistory,
    commandHistory,
    reducedMotion,
    addTerminalRecord,
    updateTerminalRecord,
    addCommandToHistory,
    clearTerminalHistory
  } = useApp();
  const { addToast } = useToast();

  const registry = useMemo(() => buildCommandRegistry(profile), [profile]);

  const clearPendingTimers = useCallback(() => {
    pendingTimersRef.current.forEach((timerId) => window.clearTimeout(timerId));
    pendingTimersRef.current.clear();
  }, []);

  useEffect(() => {
    return () => {
      clearPendingTimers();
    };
  }, [clearPendingTimers]);

  const submitCommand = useCallback(
    (value: string) => {
      const trimmed = value.trim();
      if (!trimmed) return;

      const { command, args } = parseCommand(trimmed);
      addCommandToHistory(trimmed);
      setHistoryIndex(-1);
      setInput("");

      const resolved = resolveCommand(command, args, registry);

      if (resolved?.name === "clear") {
        clearPendingTimers();
        clearTerminalHistory();
        return;
      }

      if (
        resolved?.name === "gui" ||
        (resolved?.name === "open" && args[0]?.toLowerCase() === "gui")
      ) {
        addTerminalRecord({ command: trimmed, output: <div>Switching to GUI mode...</div> });
        onSwitch("gui");
        return;
      }

      if (
        onOpenFinder &&
        (resolved?.name === "finder" ||
          (resolved?.name === "open" &&
            (args[0]?.toLowerCase() === "finder" || args[0]?.toLowerCase() === "projects")))
      ) {
        const isOpenProjects =
          resolved.name === "open" && args[0]?.toLowerCase() === "projects";
        const folderArg = isOpenProjects
          ? "projects"
          : (resolved.name === "finder" ? args[0] : args[1])?.toLowerCase();
        if (folderArg && !(folderArg in FINDER_FOLDER_ALIASES)) {
          addTerminalRecord({
            command: trimmed,
            output: (
              <div className="mt-1 text-warning">
                Unknown Finder folder: {folderArg}. Try home, profile, experience, skills, projects, education, certifications, or community.
              </div>
            )
          });
          return;
        }
        const targetFolder = folderArg ? FINDER_FOLDER_ALIASES[folderArg] : undefined;
        addTerminalRecord({
          command: trimmed,
          output: (
            <div>
              Opening Finder{targetFolder ? ` (${targetFolder})` : ""}...
            </div>
          )
        });
        onOpenFinder(targetFolder, null);
        return;
      }

      if (reducedMotion) {
        if (!resolved) {
          addTerminalRecord({
            command: trimmed,
            output: (
              <div className="mt-1 text-error">
                COMMAND NOT RECOGNIZED: {command}
                <div>Type `help` to view available commands.</div>
              </div>
            )
          });
          return;
        }
        if (resolved.name === "cli") {
          addTerminalRecord({ command: trimmed, output: <div>Already in KRUNAL_OS.</div> });
          return;
        }
        addTerminalRecord({ command: trimmed, output: resolved.handler(addToast, args) });
        return;
      }

      const recordId = addTerminalRecord({
        command: trimmed,
        output: <CommandLoader command={trimmed} />
      });

      const timerId = window.setTimeout(() => {
        pendingTimersRef.current.delete(timerId);

        if (!resolved) {
          updateTerminalRecord(
            recordId,
            <div className="mt-1 text-error">
              COMMAND NOT RECOGNIZED: {command}
              <div>Type `help` to view available commands.</div>
            </div>
          );
          return;
        }

        if (resolved.name === "cli") {
          updateTerminalRecord(recordId, <div>Already in KRUNAL_OS.</div>);
          return;
        }

        updateTerminalRecord(recordId, resolved.handler(addToast, args));
      }, COMMAND_LOAD_DELAY_MS);

      pendingTimersRef.current.add(timerId);
    },
    [
      registry,
      onSwitch,
      onOpenFinder,
      addToast,
      reducedMotion,
      addCommandToHistory,
      addTerminalRecord,
      updateTerminalRecord,
      clearTerminalHistory,
      clearPendingTimers
    ]
  );

  const handleKeyDown = useCallback(
    (e: React.KeyboardEvent<HTMLTextAreaElement>) => {
      if (e.key === "Enter") {
        e.preventDefault();
        submitCommand(input);
        return;
      }

      if (e.key === "ArrowUp") {
        e.preventDefault();
        if (commandHistory.length === 0) return;
        const next = Math.min(historyIndex + 1, commandHistory.length - 1);
        setHistoryIndex(next);
        setInput(commandHistory[next] ?? "");
        return;
      }

      if (e.key === "ArrowDown") {
        e.preventDefault();
        if (historyIndex <= 0) {
          setHistoryIndex(-1);
          setInput("");
          return;
        }
        const next = historyIndex - 1;
        setHistoryIndex(next);
        setInput(next >= 0 ? commandHistory[next] ?? "" : "");
        return;
      }

      if (e.key === "Escape") {
        e.preventDefault();
        setInput("");
        setHistoryIndex(-1);
        completionIndexRef.current = 0;
        return;
      }

      if (e.key === "Tab") {
        e.preventDefault();
        const query = input.trim().toLowerCase();
        if (!query) return;
        const matches = completableCommands.filter((name) => name.startsWith(query));
        if (matches.length === 0) return;
        const next = matches[completionIndexRef.current % matches.length];
        completionIndexRef.current = (completionIndexRef.current + 1) % matches.length;
        setInput(next);
      }
    },
    [input, historyIndex, commandHistory, submitCommand]
  );

  const updateInput = useCallback((value: string) => {
    completionIndexRef.current = 0;
    setInput(value);
  }, []);

  return {
    input,
    setInput: updateInput,
    history: terminalHistory,
    isScrolledToBottom,
    setIsScrolledToBottom,
    submitCommand,
    handleKeyDown
  };
}
