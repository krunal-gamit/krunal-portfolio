import { useCallback, useEffect, useRef, useState } from "react";
import { LayoutGrid, Terminal as TerminalIcon } from "lucide-react";
import { MacDesktop, type DesktopWindowState } from "./MacDesktop";
import { FinderWindow } from "./FinderWindow";
import type { FinderFolderId } from "./finderData";
import { TerminalHeader } from "./TerminalHeader";
import { TerminalIntro } from "./TerminalIntro";
import { CommandSuggestions } from "./CommandSuggestions";
import { TerminalPrompt } from "./TerminalPrompt";
import { TerminalHistory } from "./TerminalHistory";
import { BootSequence } from "./BootSequence";
import { SpotlightModal } from "./SpotlightModal";
import { StillnessPortal } from "./StillnessPortal";
import { GamesPortal, type GameId } from "./games/GamesPortal";
import { MusicPlayer } from "./music/MusicPlayer";
import { useLofiPlayer } from "./music/useLofiPlayer";
import type { SituationId } from "./stillnessBook";
import { useWindowDrag } from "./useWindowDrag";
import { useTerminal } from "./useTerminal";
import { useApp } from "../../app/AppProvider";
import { appConfig } from "../../app/appConfig";
import type { AppMode } from "../../types/portfolio";

type AnimPhase = "idle" | "opening" | "restoring" | "minimizing" | "closing";

function formatLastLogin(): string {
  const now = new Date();
  const weekday = now.toLocaleDateString("en-US", { weekday: "short" });
  const month = now.toLocaleDateString("en-US", { month: "short" });
  const day = String(now.getDate()).padStart(2, " ");
  const time = now.toLocaleTimeString("en-US", {
    hour12: false,
    hour: "2-digit",
    minute: "2-digit",
    second: "2-digit"
  });
  return `${weekday} ${month} ${day} ${time}`;
}

export function Terminal() {
  const {
    profile,
    mode,
    setMode,
    bootComplete,
    markBootComplete,
    reducedMotion,
    setReducedMotionOverride,
    clearTerminalHistory
  } = useApp();
  const showBoot = appConfig.bootSequence && !reducedMotion && !bootComplete;
  const bodyRef = useRef<HTMLDivElement>(null);
  const promptInputRef = useRef<HTMLTextAreaElement>(null);
  const animTimerRef = useRef<number | null>(null);
  const bounceTimerRef = useRef<number | null>(null);
  const finderAnimTimerRef = useRef<number | null>(null);
  const finderBounceTimerRef = useRef<number | null>(null);
  const [dimensions, setDimensions] = useState({ cols: 100, rows: 32 });
  const [lastLogin] = useState<string>(formatLastLogin);
  const [activeApp, setActiveApp] = useState<"terminal" | "finder">("terminal");
  const [windowState, setWindowState] = useState<DesktopWindowState>("closed");
  const [animPhase, setAnimPhase] = useState<AnimPhase>("idle");
  const [dockBouncing, setDockBouncing] = useState(false);

  const [finderState, setFinderState] = useState<DesktopWindowState>("closed");
  const [finderAnimPhase, setFinderAnimPhase] = useState<AnimPhase>("idle");
  const [finderDockBouncing, setFinderDockBouncing] = useState(false);
  const [finderFolder, setFinderFolder] = useState<FinderFolderId>("home");
  const [finderSelectedId, setFinderSelectedId] = useState<string | null>(null);
  const [spotlightOpen, setSpotlightOpen] = useState(false);
  const [stillnessOpen, setStillnessOpen] = useState(false);
  const [stillnessSituation, setStillnessSituation] = useState<SituationId | null>(null);
  const [gamesState, setGamesState] = useState<"closed" | "open" | "minimized">("closed");
  const [initialGame, setInitialGame] = useState<GameId | null>(null);
  const [gamesSessionKey, setGamesSessionKey] = useState(0);
  const [musicState, setMusicState] = useState<"closed" | "open" | "minimized">("closed");
  const [scanlinesEnabled, setScanlinesEnabled] = useState(true);
  const musicPlayer = useLofiPlayer();

  const isMaximized = windowState === "maximized";
  const isFinderMaximized = finderState === "maximized";
  const terminalDrag = useWindowDrag(!isMaximized && animPhase === "idle");
  const finderDrag = useWindowDrag(!isFinderMaximized && finderAnimPhase === "idle");

  useEffect(() => {
    const onShortcut = (e: KeyboardEvent) => {
      if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === "k") {
        e.preventDefault();
        setStillnessOpen(false);
        setGamesState((prev) => (prev === "open" ? "minimized" : prev));
        setMusicState((prev) => (prev === "open" ? "minimized" : prev));
        setSpotlightOpen((prev) => !prev);
      }
    };
    window.addEventListener("keydown", onShortcut);
    return () => window.removeEventListener("keydown", onShortcut);
  }, []);

  const handleOpenStillness = useCallback((situation?: SituationId | null) => {
    setSpotlightOpen(false);
    setGamesState((prev) => (prev === "open" ? "minimized" : prev));
    setMusicState((prev) => (prev === "open" ? "minimized" : prev));
    setStillnessSituation(situation ?? null);
    setStillnessOpen(true);
  }, []);

  const handleOpenGames = useCallback((game?: GameId | null) => {
    setSpotlightOpen(false);
    setStillnessOpen(false);
    setMusicState((prev) => (prev === "open" ? "minimized" : prev));
    if (game) {
      setInitialGame(game);
      setGamesSessionKey((k) => k + 1);
    } else if (gamesState === "closed") {
      setInitialGame(null);
      setGamesSessionKey((k) => k + 1);
    }
    setGamesState("open");
  }, [gamesState]);

  const handleOpenMusic = useCallback(() => {
    setSpotlightOpen(false);
    setStillnessOpen(false);
    setGamesState((prev) => (prev === "open" ? "minimized" : prev));
    setMusicState("open");
  }, []);
  const isWindowVisible =
    windowState === "normal" ||
    windowState === "maximized" ||
    animPhase === "minimizing" ||
    animPhase === "closing";
  const isFinderVisible =
    finderState === "normal" ||
    finderState === "maximized" ||
    finderAnimPhase === "minimizing" ||
    finderAnimPhase === "closing";
  const isTerminalRunning = windowState !== "closed";
  const isFinderRunning = finderState !== "closed";
  const isTerminalInDock = windowState === "minimized" || animPhase === "minimizing";
  const isFinderInDock = finderState === "minimized" || finderAnimPhase === "minimizing";

  const clearAnimTimer = useCallback(() => {
    if (animTimerRef.current !== null) {
      window.clearTimeout(animTimerRef.current);
      animTimerRef.current = null;
    }
  }, []);

  const clearFinderAnimTimer = useCallback(() => {
    if (finderAnimTimerRef.current !== null) {
      window.clearTimeout(finderAnimTimerRef.current);
      finderAnimTimerRef.current = null;
    }
  }, []);

  const triggerDockBounce = useCallback(() => {
    if (reducedMotion) return;
    if (bounceTimerRef.current !== null) {
      window.clearTimeout(bounceTimerRef.current);
    }
    setDockBouncing(true);
    bounceTimerRef.current = window.setTimeout(() => {
      setDockBouncing(false);
      bounceTimerRef.current = null;
    }, 520);
  }, [reducedMotion]);

  const triggerFinderDockBounce = useCallback(() => {
    if (reducedMotion) return;
    if (finderBounceTimerRef.current !== null) {
      window.clearTimeout(finderBounceTimerRef.current);
    }
    setFinderDockBouncing(true);
    finderBounceTimerRef.current = window.setTimeout(() => {
      setFinderDockBouncing(false);
      finderBounceTimerRef.current = null;
    }, 520);
  }, [reducedMotion]);

  const handleOpenFinder = useCallback(
    (folder?: FinderFolderId, selectedId?: string | null) => {
      if (folder) {
        setFinderFolder(folder);
        setFinderSelectedId(selectedId ?? null);
      }
      setActiveApp("finder");
      setWindowState((prev) => (prev === "maximized" ? "normal" : prev));
      clearFinderAnimTimer();
      const wasMinimized = finderState === "minimized";
      const wasClosed = finderState === "closed";

      if (wasMinimized || wasClosed) {
        triggerFinderDockBounce();
        setFinderState("normal");
        if (reducedMotion) {
          setFinderAnimPhase("idle");
          return;
        }
        const nextPhase: AnimPhase = wasMinimized ? "restoring" : "opening";
        const duration = wasMinimized ? 480 : 380;
        setFinderAnimPhase(nextPhase);
        finderAnimTimerRef.current = window.setTimeout(() => {
          setFinderAnimPhase("idle");
          finderAnimTimerRef.current = null;
        }, duration);
      }
    },
    [clearFinderAnimTimer, finderState, reducedMotion, triggerFinderDockBounce]
  );

  const {
    input,
    setInput,
    history,
    submitCommand,
    handleKeyDown,
    isScrolledToBottom,
    setIsScrolledToBottom
  } = useTerminal(setMode, handleOpenFinder, handleOpenStillness, handleOpenGames, handleOpenMusic);

  useEffect(() => {
    return () => {
      clearAnimTimer();
      clearFinderAnimTimer();
      if (bounceTimerRef.current !== null) {
        window.clearTimeout(bounceTimerRef.current);
      }
      if (finderBounceTimerRef.current !== null) {
        window.clearTimeout(finderBounceTimerRef.current);
      }
    };
  }, [clearAnimTimer, clearFinderAnimTimer]);

  useEffect(() => {
    const el = bodyRef.current;
    if (!el || typeof ResizeObserver === "undefined") return;

    const updateDimensions = () => {
      const style = window.getComputedStyle(el);
      const padX = parseFloat(style.paddingLeft) + parseFloat(style.paddingRight);
      const padY = parseFloat(style.paddingTop) + parseFloat(style.paddingBottom);
      const innerWidth = Math.max(0, el.clientWidth - padX);
      const innerHeight = Math.max(0, el.clientHeight - padY);
      const cols = Math.max(36, Math.floor(innerWidth / 8.1));
      const rows = Math.max(12, Math.floor(innerHeight / 21.6));
      setDimensions((prev) => (prev.cols === cols && prev.rows === rows ? prev : { cols, rows }));
    };

    updateDimensions();
    const observer = new ResizeObserver(updateDimensions);
    observer.observe(el);
    return () => observer.disconnect();
  }, [isWindowVisible, isMaximized]);

  useEffect(() => {
    if (isWindowVisible && isScrolledToBottom && bodyRef.current) {
      bodyRef.current.scrollTo({
        top: bodyRef.current.scrollHeight,
        behavior: reducedMotion ? "auto" : "smooth"
      });
    }
  }, [history, isScrolledToBottom, isWindowVisible, reducedMotion]);

  const handleScroll = () => {
    if (bodyRef.current) {
      const nearBottom =
        bodyRef.current.scrollTop + bodyRef.current.clientHeight >=
        bodyRef.current.scrollHeight - 40;
      setIsScrolledToBottom(nearBottom);
    }
  };

  const handleBodyClick = useCallback((e: React.MouseEvent<HTMLDivElement>) => {
    if (window.getSelection()?.toString()) return;
    const target = e.target as HTMLElement | null;
    if (target?.closest("button, a, input, textarea, select")) return;
    const finePointer = window.matchMedia("(pointer: fine)").matches;
    const desktop = window.matchMedia("(min-width: 768px)").matches;
    if (finePointer && desktop) {
      promptInputRef.current?.focus({ preventScroll: true });
    }
  }, []);

  const scrollToBottom = useCallback(
    (smooth = true) => {
      setIsScrolledToBottom(true);
      requestAnimationFrame(() => {
        const el = bodyRef.current;
        if (!el) return;
        el.scrollTo({
          top: el.scrollHeight,
          behavior: smooth && !reducedMotion ? "smooth" : "auto"
        });
      });
    },
    [reducedMotion, setIsScrolledToBottom]
  );

  const onRunCommand = (cmd: string) => {
    submitCommand(cmd);
    scrollToBottom(true);
  };

  const handleSubmitCommand = useCallback(
    (cmd: string) => {
      submitCommand(cmd);
      scrollToBottom(true);
    },
    [submitCommand, scrollToBottom]
  );

  const handlePromptKeyDown = useCallback(
    (e: React.KeyboardEvent<HTMLTextAreaElement>) => {
      handleKeyDown(e);
      if (e.key === "Enter") {
        scrollToBottom(true);
      }
    },
    [handleKeyDown, scrollToBottom]
  );

  const switchMode = (next: AppMode) => {
    setMode(next);
  };

  const handleClose = () => {
    if (animPhase === "closing") return;
    clearAnimTimer();
    if (reducedMotion) {
      setWindowState("closed");
      setAnimPhase("idle");
      if (isFinderVisible) setActiveApp("finder");
      return;
    }
    setAnimPhase("closing");
    animTimerRef.current = window.setTimeout(() => {
      setWindowState("closed");
      setAnimPhase("idle");
      if (isFinderVisible) setActiveApp("finder");
      animTimerRef.current = null;
    }, 220);
  };

  const handleMinimize = () => {
    if (animPhase === "minimizing") return;
    clearAnimTimer();
    if (reducedMotion) {
      setWindowState("minimized");
      setAnimPhase("idle");
      if (isFinderVisible) setActiveApp("finder");
      return;
    }
    setAnimPhase("minimizing");
    animTimerRef.current = window.setTimeout(() => {
      setWindowState("minimized");
      setAnimPhase("idle");
      if (isFinderVisible) setActiveApp("finder");
      animTimerRef.current = null;
    }, 420);
  };

  const handleToggleMaximize = () => {
    setActiveApp("terminal");
    setWindowState((prev) => (prev === "maximized" ? "normal" : "maximized"));
  };

  const handleFinderClose = () => {
    if (finderAnimPhase === "closing") return;
    clearFinderAnimTimer();
    if (reducedMotion) {
      setFinderState("closed");
      setFinderAnimPhase("idle");
      if (isWindowVisible) setActiveApp("terminal");
      return;
    }
    setFinderAnimPhase("closing");
    finderAnimTimerRef.current = window.setTimeout(() => {
      setFinderState("closed");
      setFinderAnimPhase("idle");
      if (isWindowVisible) setActiveApp("terminal");
      finderAnimTimerRef.current = null;
    }, 220);
  };

  const handleFinderMinimize = () => {
    if (finderAnimPhase === "minimizing") return;
    clearFinderAnimTimer();
    if (reducedMotion) {
      setFinderState("minimized");
      setFinderAnimPhase("idle");
      if (isWindowVisible) setActiveApp("terminal");
      return;
    }
    setFinderAnimPhase("minimizing");
    finderAnimTimerRef.current = window.setTimeout(() => {
      setFinderState("minimized");
      setFinderAnimPhase("idle");
      if (isWindowVisible) setActiveApp("terminal");
      finderAnimTimerRef.current = null;
    }, 420);
  };

  const handleFinderToggleMaximize = () => {
    setActiveApp("finder");
    setFinderState((prev) => (prev === "maximized" ? "normal" : "maximized"));
  };

  const openWindowAnimated = (freshSession: boolean) => {
    setActiveApp("terminal");
    setFinderState((prev) => (prev === "maximized" ? "normal" : prev));
    clearAnimTimer();
    const wasMinimized = windowState === "minimized";
    const wasClosed = windowState === "closed";

    if (freshSession || wasClosed) {
      clearTerminalHistory();
    }

    if (wasMinimized || wasClosed) {
      triggerDockBounce();
      setWindowState("normal");
      if (reducedMotion) {
        setAnimPhase("idle");
        return;
      }
      const nextPhase: AnimPhase = wasMinimized ? "restoring" : "opening";
      const duration = wasMinimized ? 480 : 380;
      setAnimPhase(nextPhase);
      animTimerRef.current = window.setTimeout(() => {
        setAnimPhase("idle");
        animTimerRef.current = null;
      }, duration);
    } else if (freshSession) {
      setWindowState("normal");
    } else {
      promptInputRef.current?.focus({ preventScroll: true });
    }
  };

  const handleRestoreTerminal = () => {
    openWindowAnimated(false);
  };

  const handleNewSession = () => {
    markBootComplete();
    openWindowAnimated(true);
  };

  const handleRunInTerminal = (cmd?: string) => {
    const wasClosed = windowState === "closed";
    markBootComplete();
    openWindowAnimated(wasClosed);
    if (cmd) {
      submitCommand(cmd);
      scrollToBottom(true);
    }
  };

  const getWindowAnimClass = (phase: AnimPhase) =>
    phase === "opening"
      ? "animate-mac-open motion-reduce:animate-none origin-center"
      : phase === "restoring"
        ? "animate-mac-restore motion-reduce:animate-none origin-bottom"
        : phase === "minimizing"
          ? "animate-mac-minimize motion-reduce:animate-none origin-bottom"
          : phase === "closing"
            ? "animate-mac-close motion-reduce:animate-none origin-center"
            : "";

  const isTerminalInteractive = animPhase !== "minimizing" && animPhase !== "closing";
  const isFinderInteractive = finderAnimPhase !== "minimizing" && finderAnimPhase !== "closing";

  const windowAnimClass = getWindowAnimClass(animPhase);
  const finderAnimClass = getWindowAnimClass(finderAnimPhase);

  return (
    <>
    <MacDesktop
      profile={profile}
      activeApp={activeApp}
      windowState={windowState}
      finderState={finderState}
      isWindowVisible={isWindowVisible}
      isFinderVisible={isFinderVisible}
      isTerminalRunning={isTerminalRunning}
      isFinderRunning={isFinderRunning}
      isGamesOpen={gamesState === "open"}
      isGamesRunning={gamesState !== "closed"}
      isGamesInDock={gamesState === "minimized"}
      isMusicOpen={musicState === "open"}
      isMusicRunning={musicState !== "closed" || musicPlayer.isPlaying}
      isMusicInDock={musicState === "minimized"}
      isMusicPlaying={musicPlayer.isPlaying}
      musicTitle={musicPlayer.currentTrack.title}
      musicPlayer={musicPlayer}
      isStillnessOpen={stillnessOpen}
      isTerminalInDock={isTerminalInDock}
      isFinderInDock={isFinderInDock}
      dockBouncing={dockBouncing}
      finderDockBouncing={finderDockBouncing}
      onRestoreTerminal={handleRestoreTerminal}
      onOpenFinder={handleOpenFinder}
      onNewSession={handleNewSession}
      onOpenGui={() => switchMode("gui")}
      onRunInTerminal={handleRunInTerminal}
      onOpenSpotlight={() => setSpotlightOpen(true)}
      onOpenStillness={() => handleOpenStillness(null)}
      onOpenGames={() => handleOpenGames(null)}
      onOpenMusic={handleOpenMusic}
      scanlinesEnabled={scanlinesEnabled}
      onToggleScanlines={() => setScanlinesEnabled((prev) => !prev)}
      motionEnabled={!reducedMotion}
      onToggleMotion={() => setReducedMotionOverride(reducedMotion ? false : true)}
      finderNode={
        <FinderWindow
          windowRef={finderDrag.windowRef}
          profile={profile}
          folderId={finderFolder}
          selectedItemId={finderSelectedId}
          isMaximized={isFinderMaximized}
          isFocused={activeApp === "finder"}
          animClass={finderAnimClass}
          isAnimating={finderAnimPhase !== "idle" || finderDrag.isDragging}
          isInteractive={isFinderInteractive}
          dragStyle={
            !isFinderMaximized && (finderDrag.offset.x !== 0 || finderDrag.offset.y !== 0)
              ? { transform: `translate3d(${finderDrag.offset.x}px, ${finderDrag.offset.y}px, 0)` }
              : undefined
          }
          dragHandleProps={finderDrag.dragHandleProps}
          onFocus={() => setActiveApp("finder")}
          onClose={() => {
            finderDrag.resetPosition();
            handleFinderClose();
          }}
          onMinimize={() => {
            finderDrag.resetPosition();
            handleFinderMinimize();
          }}
          onToggleMaximize={() => {
            finderDrag.resetPosition();
            handleFinderToggleMaximize();
          }}
          onNavigate={(nextFolder, nextSelected) => {
            setFinderFolder(nextFolder);
            setFinderSelectedId(nextSelected ?? null);
          }}
          onSelectItem={setFinderSelectedId}
          onOpenGui={() => switchMode("gui")}
          onOpenInTerminal={handleRunInTerminal}
        />
      }
    >
      {/* Floating macOS Liquid Glass Terminal Window */}
      <div
        ref={terminalDrag.windowRef}
        onMouseDown={() => setActiveApp("terminal")}
        style={
          !isMaximized && (terminalDrag.offset.x !== 0 || terminalDrag.offset.y !== 0)
            ? { transform: `translate3d(${terminalDrag.offset.x}px, ${terminalDrag.offset.y}px, 0)` }
            : undefined
        }
        className={`relative z-10 flex w-full flex-col overflow-hidden bg-[#070b08]/88 backdrop-blur-2xl backdrop-saturate-150 ${
          isTerminalInteractive ? "pointer-events-auto" : "pointer-events-none"
        } ${
          terminalDrag.isDragging
            ? "transition-none"
            : "transition-[max-width,height,border-radius,opacity] duration-300 ease-[cubic-bezier(0.22,1,0.36,1)] motion-reduce:transition-none"
        } ${
          animPhase !== "idle" || terminalDrag.isDragging ? "will-change-transform" : ""
        } ${windowAnimClass} ${
          isMaximized
            ? "h-dvh max-w-none rounded-none border-none shadow-none"
            : activeApp === "terminal"
              ? "h-dvh md:h-[min(calc(100dvh-124px),720px)] md:max-w-[920px] md:rounded-[18px] md:border md:border-white/[0.14] md:shadow-[0_32px_90px_-14px_rgba(0,0,0,0.88),0_14px_34px_-10px_rgba(0,0,0,0.65),inset_0_1px_0_rgba(255,255,255,0.16),inset_0_0_0_0.5px_rgba(255,255,255,0.06)]"
              : "h-dvh opacity-90 md:h-[min(calc(100dvh-124px),720px)] md:max-w-[920px] md:rounded-[18px] md:border md:border-white/[0.08] md:shadow-[0_18px_50px_rgba(0,0,0,0.6)]"
        }`}
      >
        <TerminalHeader
          mode={mode}
          cols={dimensions.cols}
          rows={dimensions.rows}
          isMaximized={isMaximized}
          dragHandleProps={terminalDrag.dragHandleProps}
          onClose={() => {
            terminalDrag.resetPosition();
            handleClose();
          }}
          onMinimize={() => {
            terminalDrag.resetPosition();
            handleMinimize();
          }}
          onToggleMaximize={() => {
            terminalDrag.resetPosition();
            handleToggleMaximize();
          }}
          onOpenFinder={() => handleOpenFinder()}
          onToggleMode={switchMode}
        />

        {/* Subtle single-tab bar matching modern macOS Terminal */}
        <div className="hidden shrink-0 items-center justify-between border-b border-white/[0.06] bg-black/25 px-3 py-1.5 select-none md:flex">
          <div className="inline-flex items-center gap-2 rounded-[7px] border border-white/[0.08] bg-white/[0.05] px-3 py-1 font-mono text-[11.5px] text-ink/85 shadow-[inset_0_1px_0_rgba(255,255,255,0.06)]">
            <TerminalIcon className="size-3 text-green/85" strokeWidth={2} aria-hidden="true" />
            <span>guest@ikg_os</span>
            <span className="text-ink-dim">—</span>
            <span className="text-ink-muted">~</span>
          </div>
          <div className="flex items-center gap-1.5 pr-1 font-mono text-[11px] tracking-[0.06em] text-ink-dim">
            <span className="size-1.5 rounded-full bg-green shadow-[0_0_6px_rgba(139,255,0,0.8)]" aria-hidden="true" />
            <span>ONLINE</span>
          </div>
        </div>

        {/* Scrollable Terminal Buffer */}
        <div className="relative flex min-h-0 flex-1 flex-col">
          {/* Ultra-subtle glass scanline overlay pinned to viewport of the buffer */}
          {scanlinesEnabled && (
            <div className="terminal-scanlines pointer-events-none absolute inset-0 z-0 opacity-20" aria-hidden="true" />
          )}
          <div
            className="no-scrollbar relative z-10 flex-1 cursor-text overflow-y-auto px-4 py-3.5 font-mono text-[13px] leading-[1.55] md:px-6 md:py-4 md:text-[13.5px]"
            id="main-content"
            ref={bodyRef}
            onScroll={handleScroll}
            onClick={handleBodyClick}
            tabIndex={-1}
          >
            <div className="mb-2.5 text-[12px] text-ink-dim/90 tabular-nums">
              Last login: {lastLogin} on ttys000
            </div>

            {showBoot ? (
              <BootSequence onSkip={markBootComplete} />
            ) : (
              <>
                <TerminalIntro />

                <CommandSuggestions onRunCommand={onRunCommand} />

                <TerminalHistory history={history} />

                <div className="mt-4 pt-1 pb-2">
                  <TerminalPrompt
                    ref={promptInputRef}
                    input={input}
                    setInput={setInput}
                    submitCommand={handleSubmitCommand}
                    handleKeyDown={handlePromptKeyDown}
                    ready={bootComplete}
                  />
                </div>
              </>
            )}
          </div>
        </div>

        {/* Subtle macOS window status bar */}
        <div className="flex shrink-0 items-center justify-between border-t border-white/[0.06] bg-black/30 px-4 py-2 font-mono text-[11.5px] text-ink-dim select-none md:px-5 md:py-1.5">
          <div className="flex items-center gap-2.5">
            <span className="hidden sm:inline">zsh · utf-8</span>
            <span className="hidden text-white/15 sm:inline">|</span>
            <span>
              Type <span className="text-green/90">help</span> or press <span className="rounded border border-white/12 bg-white/[0.05] px-1 py-0.5 text-[10.5px] text-ink-muted">Tab</span>
            </span>
          </div>
          <button
            type="button"
            className="inline-flex min-h-8 cursor-pointer items-center gap-1.5 text-green/90 transition-colors duration-150 hover:text-green-bright md:min-h-0"
            onClick={() => switchMode(mode === "cli" ? "gui" : "cli")}
          >
            <LayoutGrid className="size-3" strokeWidth={2} aria-hidden="true" />
            <span>Open {mode === "cli" ? "GUI" : "CLI"}</span>
          </button>
        </div>
      </div>
    </MacDesktop>
    {spotlightOpen && (
      <SpotlightModal
        profile={profile}
        onClose={() => setSpotlightOpen(false)}
        onRunCommand={handleRunInTerminal}
        onOpenFinder={handleOpenFinder}
        onOpenGui={() => switchMode("gui")}
        onNewSession={handleNewSession}
        onOpenStillness={() => handleOpenStillness(null)}
        onOpenGames={(game) => handleOpenGames(game ?? null)}
        onOpenMusic={handleOpenMusic}
      />
    )}
    {stillnessOpen && (
      <StillnessPortal
        initialSituation={stillnessSituation}
        onClose={() => {
          setStillnessOpen(false);
          setStillnessSituation(null);
        }}
      />
    )}
    {gamesState !== "closed" && (
      <GamesPortal
        key={gamesSessionKey}
        initialGame={initialGame}
        isMinimized={gamesState === "minimized"}
        onMinimize={() => setGamesState("minimized")}
        onClose={() => {
          setGamesState("closed");
          setInitialGame(null);
        }}
      />
    )}
    {/* Persistent hidden <audio> host for local MP3 files in public/audio/ */}
    <audio ref={musicPlayer.audioRef} {...musicPlayer.audioProps} />
    {musicState !== "closed" && (
      <MusicPlayer
        player={musicPlayer}
        isMinimized={musicState === "minimized"}
        onMinimize={() => setMusicState("minimized")}
        onClose={() => setMusicState("closed")}
      />
    )}
    </>
  );
}
