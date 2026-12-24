import { useEffect, useState } from "react";
import {
  Bomb,
  ChevronLeft,
  CircleDot,
  Feather,
  Gamepad2,
  Grid2x2,
  Hand,
  Hash,
  Layers,
  Maximize2,
  Minimize2,
  Minus,
  X,
  Zap
} from "lucide-react";
import { SnakeGame } from "./SnakeGame";
import { PacManGame } from "./PacManGame";
import { Game2048 } from "./Game2048";
import { FlappyGame } from "./FlappyGame";
import { MinesweeperGame } from "./MinesweeperGame";
import { TicTacToeGame } from "./TicTacToeGame";
import { MemoryGame } from "./MemoryGame";
import { RpsGame } from "./RpsGame";

export type GameId =
  | "snake"
  | "pacman"
  | "2048"
  | "flappy"
  | "mines"
  | "ttt"
  | "memory"
  | "rps";

interface GamesPortalProps {
  initialGame?: GameId | null;
  isMinimized?: boolean;
  onMinimize: () => void;
  onClose: () => void;
}

const GAME_CARDS: Array<{
  id: GameId;
  title: string;
  hint: string;
}> = [
  { id: "snake", title: "Snake", hint: "Wrap-around arcade" },
  { id: "pacman", title: "Pac-Man", hint: "Maze & ghosts" },
  { id: "2048", title: "2048", hint: "Slide & merge" },
  { id: "flappy", title: "Flappy Pixel", hint: "One-tap flight" },
  { id: "mines", title: "Minesweeper", hint: "8×8 logic grid" },
  { id: "ttt", title: "Tic-Tac-Toe", hint: "vs CPU or 2P" },
  { id: "memory", title: "Memory", hint: "Match 8 pairs" },
  { id: "rps", title: "RPS", hint: "Quick streaks" }
];

function GameGlyph({ id }: { id: GameId }) {
  switch (id) {
    case "snake":
      return <Zap className="size-5 text-green-bright" strokeWidth={1.9} aria-hidden="true" />;
    case "pacman":
      return <CircleDot className="size-5 text-warning" strokeWidth={1.9} aria-hidden="true" />;
    case "2048":
      return <Grid2x2 className="size-5 text-warning" strokeWidth={1.9} aria-hidden="true" />;
    case "flappy":
      return <Feather className="size-5 text-green" strokeWidth={1.9} aria-hidden="true" />;
    case "mines":
      return <Bomb className="size-5 text-error" strokeWidth={1.9} aria-hidden="true" />;
    case "ttt":
      return <Hash className="size-5 text-green" strokeWidth={1.9} aria-hidden="true" />;
    case "memory":
      return <Layers className="size-5 text-ink" strokeWidth={1.9} aria-hidden="true" />;
    case "rps":
      return <Hand className="size-5 text-green-bright" strokeWidth={1.9} aria-hidden="true" />;
  }
}

export function GamesPortal({
  initialGame = null,
  isMinimized = false,
  onMinimize,
  onClose
}: GamesPortalProps) {
  const [activeGame, setActiveGame] = useState<GameId | null>(initialGame);
  const [isMaximized, setIsMaximized] = useState(false);

  useEffect(() => {
    if (isMinimized) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") {
        e.preventDefault();
        onClose();
      }
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [isMinimized, onClose]);

  const activeMeta = GAME_CARDS.find((g) => g.id === activeGame);
  const gameActive = !isMinimized;

  return (
    <div
      className={
        isMinimized
          ? "hidden"
          : `fixed inset-0 z-[125] flex items-center justify-center bg-black/58 backdrop-blur-md ${
              isMaximized ? "p-0" : "p-3 sm:p-5"
            }`
      }
      onMouseDown={(e) => {
        if (!isMaximized && e.target === e.currentTarget) onClose();
      }}
    >
      <div
        role="dialog"
        aria-modal="true"
        aria-label={activeMeta ? `Games — ${activeMeta.title}` : "iKG OS Games"}
        className={`animate-mac-open relative flex w-full flex-col overflow-hidden bg-[#0a100c]/95 font-sans text-ink backdrop-blur-2xl backdrop-saturate-150 transition-[max-width,height,border-radius] duration-250 ease-out motion-reduce:animate-none motion-reduce:transition-none ${
          isMaximized
            ? "h-dvh max-w-none rounded-none border-none shadow-none"
            : activeGame === "pacman"
              ? "max-h-[calc(100dvh-24px)] max-w-[600px] rounded-[20px] border border-white/[0.14] shadow-[0_32px_90px_rgba(0,0,0,0.82),inset_0_1px_0_rgba(255,255,255,0.16)]"
              : "max-h-[calc(100dvh-24px)] max-w-[440px] rounded-[20px] border border-white/[0.14] shadow-[0_32px_90px_rgba(0,0,0,0.82),inset_0_1px_0_rgba(255,255,255,0.16)]"
        }`}
      >
        <header
          onDoubleClick={(e) => {
            if ((e.target as HTMLElement).closest("button")) return;
            setIsMaximized((prev) => !prev);
          }}
          className="flex h-11 shrink-0 items-center justify-between gap-2 border-b border-white/[0.07] bg-white/[0.025] px-3.5 select-none sm:px-4"
        >
          <div className="group flex min-w-0 items-center gap-1.5">
            <button
              type="button"
              onClick={onClose}
              aria-label="Close Games"
              title="Close"
              className="flex size-5 shrink-0 items-center justify-center rounded-full focus-visible:outline-2 focus-visible:outline-offset-0 focus-visible:outline-green-bright"
            >
              <span className="flex size-3 items-center justify-center rounded-full border border-[#e0443e]/80 bg-gradient-to-b from-[#ff7168] to-[#ff5f57]">
                <X
                  className="traffic-light-glyph size-2 text-[#4c0002] opacity-0 transition-opacity duration-150 group-hover:opacity-100 group-focus-within:opacity-100"
                  strokeWidth={3}
                  aria-hidden="true"
                />
              </span>
            </button>
            <button
              type="button"
              onClick={onMinimize}
              aria-label="Minimize Games to Dock"
              title="Minimize to Dock"
              className="flex size-5 shrink-0 items-center justify-center rounded-full focus-visible:outline-2 focus-visible:outline-offset-0 focus-visible:outline-green-bright"
            >
              <span className="flex size-3 items-center justify-center rounded-full border border-[#d89e24]/80 bg-gradient-to-b from-[#ffcc4d] to-[#febc2e]">
                <Minus
                  className="traffic-light-glyph size-2 text-[#6b4100] opacity-0 transition-opacity duration-150 group-hover:opacity-100 group-focus-within:opacity-100"
                  strokeWidth={3}
                  aria-hidden="true"
                />
              </span>
            </button>
            <button
              type="button"
              onClick={() => setIsMaximized((prev) => !prev)}
              aria-label={isMaximized ? "Restore Games window size" : "Maximize Games window"}
              aria-pressed={isMaximized}
              title={isMaximized ? "Restore window" : "Maximize"}
              className="flex size-5 shrink-0 items-center justify-center rounded-full focus-visible:outline-2 focus-visible:outline-offset-0 focus-visible:outline-green-bright"
            >
              <span className="flex size-3 items-center justify-center rounded-full border border-[#1aab29]/80 bg-gradient-to-b from-[#3ad951] to-[#28c840]">
                {isMaximized ? (
                  <Minimize2
                    className="traffic-light-glyph size-[7px] text-[#004d0c] opacity-0 transition-opacity duration-150 group-hover:opacity-100 group-focus-within:opacity-100"
                    strokeWidth={3}
                    aria-hidden="true"
                  />
                ) : (
                  <Maximize2
                    className="traffic-light-glyph size-[7px] text-[#004d0c] opacity-0 transition-opacity duration-150 group-hover:opacity-100 group-focus-within:opacity-100"
                    strokeWidth={3}
                    aria-hidden="true"
                  />
                )}
              </span>
            </button>
            <span className="ml-1.5 flex min-w-0 items-center gap-1.5 text-[12px] font-medium text-ink/85">
              <Gamepad2 className="size-3.5 shrink-0 text-green" strokeWidth={2} aria-hidden="true" />
              <span className="truncate">
                {activeMeta ? activeMeta.title : "Arcade"}
              </span>
            </span>
          </div>

          {activeGame && (
            <button
              type="button"
              onClick={() => setActiveGame(null)}
              className="inline-flex h-6 cursor-pointer items-center gap-0.5 rounded-full px-2 font-mono text-[11px] text-ink-muted transition-colors hover:bg-white/[0.06] hover:text-green-bright"
            >
              <ChevronLeft className="size-3.5" strokeWidth={2} aria-hidden="true" />
              <span>Games</span>
            </button>
          )}
        </header>

        <div
          className={`no-scrollbar flex flex-1 flex-col overflow-y-auto p-3 sm:p-4 ${
            isMaximized ? "items-center justify-center" : ""
          }`}
        >
          {!activeGame ? (
            <div className={`w-full ${isMaximized ? "max-w-[720px]" : ""}`}>
              <div className="mb-2.5 flex items-baseline justify-between px-0.5">
                <span className="font-mono text-[10px] tracking-[0.14em] text-green uppercase">
                  Games
                </span>
                <span className="font-mono text-[10px] text-ink-dim">
                  8 mini-games · local scores
                </span>
              </div>

              <div
                className={`grid grid-cols-1 gap-1.5 sm:grid-cols-2 ${
                  isMaximized ? "lg:grid-cols-4" : ""
                }`}
              >
                {GAME_CARDS.map((game) => (
                  <button
                    key={game.id}
                    type="button"
                    onClick={() => setActiveGame(game.id)}
                    className="group flex cursor-pointer items-center gap-2.5 rounded-xl border border-white/[0.08] bg-white/[0.025] px-3 py-2.5 text-left transition-colors duration-150 hover:border-green/40 hover:bg-white/[0.055]"
                  >
                    <span className="flex size-8 shrink-0 items-center justify-center rounded-lg bg-white/[0.05] transition-colors group-hover:bg-green/[0.1]">
                      <GameGlyph id={game.id} />
                    </span>
                    <div className="min-w-0">
                      <div className="truncate font-display text-[13px] font-medium text-ink group-hover:text-green-bright">
                        {game.title}
                      </div>
                      <div className="truncate font-mono text-[10px] text-ink-dim">
                        {game.hint}
                      </div>
                    </div>
                  </button>
                ))}
              </div>
            </div>
          ) : activeGame === "snake" ? (
            <SnakeGame active={gameActive} />
          ) : activeGame === "pacman" ? (
            <PacManGame active={gameActive} />
          ) : activeGame === "2048" ? (
            <Game2048 active={gameActive} />
          ) : activeGame === "flappy" ? (
            <FlappyGame active={gameActive} />
          ) : activeGame === "mines" ? (
            <MinesweeperGame active={gameActive} />
          ) : activeGame === "ttt" ? (
            <TicTacToeGame />
          ) : activeGame === "memory" ? (
            <MemoryGame />
          ) : (
            <RpsGame />
          )}
        </div>
      </div>
    </div>
  );
}
