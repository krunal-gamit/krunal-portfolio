import { useCallback, useEffect, useRef, useState } from "react";
import { RotateCcw } from "lucide-react";
import { storage } from "../../../utils/storage";

type Board = number[][];
type MoveDir = "UP" | "DOWN" | "LEFT" | "RIGHT";

const SIZE = 4;
const BEST_KEY = "ikg_os_2048_best";

function emptyBoard(): Board {
  return Array.from({ length: SIZE }, () => Array(SIZE).fill(0));
}

function addRandomTile(board: Board): Board {
  const next = board.map((row) => [...row]);
  const empty: Array<[number, number]> = [];
  for (let r = 0; r < SIZE; r += 1) {
    for (let c = 0; c < SIZE; c += 1) {
      if (next[r][c] === 0) empty.push([r, c]);
    }
  }
  if (empty.length === 0) return next;
  const [r, c] = empty[Math.floor(Math.random() * empty.length)];
  next[r][c] = Math.random() < 0.9 ? 2 : 4;
  return next;
}

function freshBoard(): Board {
  return addRandomTile(addRandomTile(emptyBoard()));
}

function slideLineLeft(line: number[]): { row: number[]; gain: number; moved: boolean } {
  const nonZero = line.filter((n) => n !== 0);
  const merged: number[] = [];
  let gain = 0;

  for (let i = 0; i < nonZero.length; i += 1) {
    if (i + 1 < nonZero.length && nonZero[i] === nonZero[i + 1]) {
      const value = nonZero[i] * 2;
      merged.push(value);
      gain += value;
      i += 1;
    } else {
      merged.push(nonZero[i]);
    }
  }

  while (merged.length < SIZE) merged.push(0);
  const moved = merged.some((val, idx) => val !== line[idx]);
  return { row: merged, gain, moved };
}

function rotateCW(board: Board): Board {
  const next = emptyBoard();
  for (let r = 0; r < SIZE; r += 1) {
    for (let c = 0; c < SIZE; c += 1) {
      next[c][SIZE - 1 - r] = board[r][c];
    }
  }
  return next;
}

function moveBoard(board: Board, dir: MoveDir): { board: Board; gain: number; moved: boolean } {
  const rotations = dir === "LEFT" ? 0 : dir === "DOWN" ? 1 : dir === "RIGHT" ? 2 : 3;
  let working = board.map((row) => [...row]);
  for (let i = 0; i < rotations; i += 1) working = rotateCW(working);

  let totalGain = 0;
  let anyMoved = false;
  const slid = working.map((row) => {
    const res = slideLineLeft(row);
    totalGain += res.gain;
    if (res.moved) anyMoved = true;
    return res.row;
  });

  let restored = slid;
  for (let i = 0; i < (4 - rotations) % 4; i += 1) restored = rotateCW(restored);
  return { board: restored, gain: totalGain, moved: anyMoved };
}

function hasMoves(board: Board): boolean {
  for (let r = 0; r < SIZE; r += 1) {
    for (let c = 0; c < SIZE; c += 1) {
      if (board[r][c] === 0) return true;
      if (c + 1 < SIZE && board[r][c] === board[r][c + 1]) return true;
      if (r + 1 < SIZE && board[r][c] === board[r + 1][c]) return true;
    }
  }
  return false;
}

function tileStyle(value: number): string {
  switch (value) {
    case 0:
      return "bg-white/[0.03] border-white/[0.04]";
    case 2:
      return "bg-[#111c13] border-white/[0.1] text-ink";
    case 4:
      return "bg-[#162719] border-green/20 text-ink";
    case 8:
      return "bg-[#1b3620] border-green/35 text-green-bright";
    case 16:
      return "bg-[#214526] border-green/45 text-green-bright";
    case 32:
      return "bg-[#2b5a2f] border-green/55 text-[#d7ff99]";
    case 64:
      return "bg-[#3b7a35] border-green/70 text-[#ecffcc]";
    case 128:
      return "bg-[#5ba325] border-green-bright/80 text-bg";
    case 256:
      return "bg-[#71c719] border-green-bright text-bg";
    case 512:
      return "bg-green border-green-bright text-bg shadow-[0_0_16px_rgba(139,255,0,0.4)]";
    case 1024:
      return "bg-green-bright border-white/60 text-bg shadow-[0_0_20px_rgba(178,255,89,0.55)]";
    default:
      return "bg-warning border-white/70 text-bg shadow-[0_0_22px_rgba(244,201,107,0.65)]";
  }
}

export function Game2048({ active = true }: { active?: boolean } = {}) {
  const [board, setBoard] = useState<Board>(freshBoard);
  const [score, setScore] = useState(0);
  const [best, setBest] = useState<number>(() => storage.get<number>(BEST_KEY, 0));
  const [won, setWon] = useState(false);
  const [keepPlaying, setKeepPlaying] = useState(false);
  const [gameOver, setGameOver] = useState(false);
  const touchStartRef = useRef<{ x: number; y: number } | null>(null);

  const reset = useCallback(() => {
    setBoard(freshBoard());
    setScore(0);
    setWon(false);
    setKeepPlaying(false);
    setGameOver(false);
  }, []);

  const performMove = useCallback(
    (dir: MoveDir) => {
      if (gameOver || (won && !keepPlaying)) return;
      setBoard((prev) => {
        const res = moveBoard(prev, dir);
        if (!res.moved) return prev;
        const nextBoard = addRandomTile(res.board);
        setScore((s) => {
          const updated = s + res.gain;
          setBest((b) => {
            if (updated > b) {
              storage.set(BEST_KEY, updated);
              return updated;
            }
            return b;
          });
          return updated;
        });
        if (!won && nextBoard.some((row) => row.some((v) => v >= 2048))) {
          setWon(true);
        }
        if (!hasMoves(nextBoard)) {
          setGameOver(true);
        }
        return nextBoard;
      });
    },
    [gameOver, keepPlaying, won]
  );

  useEffect(() => {
    if (!active) return;
    const onKeyDown = (e: KeyboardEvent) => {
      const key = e.key.toLowerCase();
      if (key === "arrowleft" || key === "a") {
        e.preventDefault();
        performMove("LEFT");
      } else if (key === "arrowright" || key === "d") {
        e.preventDefault();
        performMove("RIGHT");
      } else if (key === "arrowup" || key === "w") {
        e.preventDefault();
        performMove("UP");
      } else if (key === "arrowdown" || key === "s") {
        e.preventDefault();
        performMove("DOWN");
      }
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [active, performMove]);

  const handleTouchStart = (e: React.TouchEvent) => {
    const t = e.touches[0];
    if (t) touchStartRef.current = { x: t.clientX, y: t.clientY };
  };

  const handleTouchEnd = (e: React.TouchEvent) => {
    const start = touchStartRef.current;
    touchStartRef.current = null;
    const t = e.changedTouches[0];
    if (!start || !t) return;
    const dx = t.clientX - start.x;
    const dy = t.clientY - start.y;
    if (Math.max(Math.abs(dx), Math.abs(dy)) < 24) return;
    if (Math.abs(dx) > Math.abs(dy)) performMove(dx > 0 ? "RIGHT" : "LEFT");
    else performMove(dy > 0 ? "DOWN" : "UP");
  };

  return (
    <div className="flex flex-col items-center gap-3.5">
      <div className="flex w-full max-w-[340px] items-center justify-between gap-2">
        <div className="flex items-center gap-2 font-mono text-[12px]">
          <span className="rounded-lg border border-white/[0.1] bg-white/[0.04] px-2.5 py-1 text-ink-muted tabular-nums">
            SCORE <strong className="text-green-bright">{score}</strong>
          </span>
          <span className="rounded-lg border border-white/[0.1] bg-white/[0.04] px-2.5 py-1 text-ink-muted tabular-nums">
            BEST <strong className="text-ink">{best}</strong>
          </span>
        </div>

        <button
          type="button"
          onClick={reset}
          aria-label="New 2048 game"
          className="inline-flex h-8 cursor-pointer items-center gap-1.5 rounded-lg border border-white/[0.12] bg-white/[0.04] px-2.5 font-mono text-[11px] text-ink-muted transition-colors hover:border-green/50 hover:text-green-bright"
        >
          <RotateCcw className="size-3" strokeWidth={2.2} aria-hidden="true" />
          <span>New</span>
        </button>
      </div>

      <div
        onTouchStart={handleTouchStart}
        onTouchEnd={handleTouchEnd}
        className="relative aspect-square w-full max-w-[340px] shrink-0 touch-none rounded-2xl border border-white/[0.14] bg-[#060b07] p-2.5 shadow-[inset_0_0_32px_rgba(0,0,0,0.75)]"
      >
        <div className="grid h-full w-full grid-cols-4 grid-rows-4 gap-2" role="grid" aria-label="2048 board">
          {board.flatMap((row, r) =>
            row.map((val, c) => (
              <div
                key={`${r}-${c}`}
                className={`flex min-h-0 min-w-0 items-center justify-center overflow-hidden rounded-xl border font-display leading-none font-bold tabular-nums transition-colors duration-100 ${tileStyle(
                  val
                )} ${val >= 1024 ? "text-lg sm:text-xl" : val >= 128 ? "text-xl sm:text-2xl" : "text-2xl"}`}
              >
                {val > 0 ? val : ""}
              </div>
            ))
          )}
        </div>

        {(gameOver || (won && !keepPlaying)) && (
          <div className="absolute inset-0 flex flex-col items-center justify-center gap-3 rounded-2xl bg-[#050906]/82 backdrop-blur-[2px]">
            <div className="font-mono text-sm font-semibold tracking-[0.12em] text-green-bright uppercase">
              {gameOver ? `No moves left · ${score}` : "You reached 2048!"}
            </div>
            <div className="flex items-center gap-2">
              {won && !keepPlaying && !gameOver && (
                <button
                  type="button"
                  onClick={() => setKeepPlaying(true)}
                  className="inline-flex h-9 cursor-pointer items-center rounded-full border border-white/[0.18] bg-white/[0.06] px-4 font-sans text-[12px] font-medium text-ink hover:border-green/50"
                >
                  Keep playing
                </button>
              )}
              <button
                type="button"
                onClick={reset}
                className="inline-flex h-9 cursor-pointer items-center rounded-full bg-green px-5 font-sans text-[12.5px] font-semibold text-bg hover:bg-green-bright"
              >
                Play Again
              </button>
            </div>
          </div>
        )}
      </div>

      <div className="font-mono text-[11px] text-ink-dim">
        Use Arrow keys / WASD or swipe to merge tiles to 2048
      </div>
    </div>
  );
}
