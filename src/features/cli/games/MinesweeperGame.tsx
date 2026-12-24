import { useEffect, useState } from "react";
import { Bomb, Flag, RotateCcw } from "lucide-react";
import { storage } from "../../../utils/storage";

interface CellState {
  mine: boolean;
  revealed: boolean;
  flagged: boolean;
  adjacent: number;
}

const SIZE = 8;
const MINE_COUNT = 10;
const BEST_KEY = "ikg_os_mines_best";

function emptyGrid(): CellState[][] {
  return Array.from({ length: SIZE }, () =>
    Array.from({ length: SIZE }, () => ({
      mine: false,
      revealed: false,
      flagged: false,
      adjacent: 0
    }))
  );
}

function populateMines(safeR: number, safeC: number): CellState[][] {
  const grid = emptyGrid();
  let placed = 0;
  while (placed < MINE_COUNT) {
    const r = Math.floor(Math.random() * SIZE);
    const c = Math.floor(Math.random() * SIZE);
    if (grid[r][c].mine) continue;
    if (Math.abs(r - safeR) <= 1 && Math.abs(c - safeC) <= 1) continue;
    grid[r][c].mine = true;
    placed += 1;
  }

  for (let r = 0; r < SIZE; r += 1) {
    for (let c = 0; c < SIZE; c += 1) {
      if (grid[r][c].mine) continue;
      let count = 0;
      for (let dr = -1; dr <= 1; dr += 1) {
        for (let dc = -1; dc <= 1; dc += 1) {
          const nr = r + dr;
          const nc = c + dc;
          if (nr >= 0 && nr < SIZE && nc >= 0 && nc < SIZE && grid[nr][nc].mine) {
            count += 1;
          }
        }
      }
      grid[r][c].adjacent = count;
    }
  }
  return grid;
}

function revealFlood(grid: CellState[][], startR: number, startC: number): CellState[][] {
  const next = grid.map((row) => row.map((cell) => ({ ...cell })));
  const queue: Array<[number, number]> = [[startR, startC]];
  while (queue.length > 0) {
    const [r, c] = queue.shift()!;
    const cell = next[r]?.[c];
    if (!cell || cell.revealed || cell.flagged) continue;
    cell.revealed = true;
    if (cell.adjacent === 0 && !cell.mine) {
      for (let dr = -1; dr <= 1; dr += 1) {
        for (let dc = -1; dc <= 1; dc += 1) {
          if (dr === 0 && dc === 0) continue;
          const nr = r + dr;
          const nc = c + dc;
          if (nr >= 0 && nr < SIZE && nc >= 0 && nc < SIZE) {
            queue.push([nr, nc]);
          }
        }
      }
    }
  }
  return next;
}

function numberColor(n: number): string {
  if (n === 1) return "text-[#6ee7ff]";
  if (n === 2) return "text-green-bright";
  if (n === 3) return "text-warning";
  return "text-error";
}

export function MinesweeperGame({ active = true }: { active?: boolean } = {}) {
  const [grid, setGrid] = useState<CellState[][]>(emptyGrid);
  const [status, setStatus] = useState<"ready" | "playing" | "won" | "lost">("ready");
  const [flagMode, setFlagMode] = useState(false);
  const [elapsed, setElapsed] = useState(0);
  const [bestTime, setBestTime] = useState<number | null>(() =>
    storage.get<number | null>(BEST_KEY, null)
  );

  useEffect(() => {
    if (!active || status !== "playing") return;
    const id = window.setInterval(() => setElapsed((prev) => prev + 1), 1000);
    return () => window.clearInterval(id);
  }, [active, status]);

  const reset = () => {
    setGrid(emptyGrid());
    setStatus("ready");
    setElapsed(0);
  };

  const toggleFlag = (r: number, c: number) => {
    if (status === "won" || status === "lost" || grid[r][c].revealed) return;
    setGrid((prev) =>
      prev.map((row, ri) =>
        row.map((cell, ci) =>
          ri === r && ci === c ? { ...cell, flagged: !cell.flagged } : cell
        )
      )
    );
  };

  const handleCellClick = (r: number, c: number) => {
    if (status === "won" || status === "lost") return;
    if (flagMode) {
      toggleFlag(r, c);
      return;
    }

    const activeGrid = status === "ready" ? populateMines(r, c) : grid;
    const target = activeGrid[r][c];
    if (target.flagged || target.revealed) return;

    if (target.mine) {
      const revealed = activeGrid.map((row) =>
        row.map((cell) => (cell.mine ? { ...cell, revealed: true } : cell))
      );
      setGrid(revealed);
      setStatus("lost");
      return;
    }

    const updated = revealFlood(activeGrid, r, c);
    setGrid(updated);
    const safeRemaining = updated.flat().filter((cell) => !cell.mine && !cell.revealed).length;
    if (safeRemaining === 0) {
      setStatus("won");
      if (bestTime === null || elapsed < bestTime) {
        setBestTime(elapsed);
        storage.set(BEST_KEY, elapsed);
      }
    } else if (status === "ready") {
      setStatus("playing");
    }
  };

  const flagsUsed = grid.flat().filter((c) => c.flagged).length;

  return (
    <div className="flex flex-col items-center gap-2.5">
      <div className="flex w-full max-w-[268px] items-center justify-between gap-2">
        <div className="flex items-center gap-1.5 font-mono text-[11.5px]">
          <span className="rounded-lg border border-white/[0.1] bg-white/[0.04] px-2.5 py-1 text-ink-muted tabular-nums">
            <Flag className="mr-1 inline size-3 text-warning" aria-hidden="true" />
            <strong className="text-ink">{Math.max(0, MINE_COUNT - flagsUsed)}</strong>
          </span>
          <span className="rounded-lg border border-white/[0.1] bg-white/[0.04] px-2.5 py-1 text-ink-muted tabular-nums">
            {elapsed}s
          </span>
          {bestTime !== null && (
            <span className="rounded-lg border border-white/[0.1] bg-white/[0.04] px-2 py-1 text-ink-dim tabular-nums">
              BEST {bestTime}s
            </span>
          )}
        </div>

        <div className="flex items-center gap-1.5">
          <button
            type="button"
            onClick={() => setFlagMode((prev) => !prev)}
            aria-pressed={flagMode}
            title="Toggle flag mode for touch screens"
            className={`inline-flex h-8 cursor-pointer items-center gap-1 rounded-lg border px-2.5 font-mono text-[11px] transition-colors ${
              flagMode
                ? "border-warning/60 bg-warning/15 text-warning"
                : "border-white/[0.12] bg-white/[0.04] text-ink-muted hover:text-ink"
            }`}
          >
            <Flag className="size-3" strokeWidth={2.2} aria-hidden="true" />
            <span>Flag</span>
          </button>
          <button
            type="button"
            onClick={reset}
            aria-label="Restart Minesweeper"
            className="inline-flex size-8 cursor-pointer items-center justify-center rounded-lg border border-white/[0.12] bg-white/[0.04] text-ink-muted hover:border-green/50 hover:text-green-bright"
          >
            <RotateCcw className="size-3.5" strokeWidth={2.2} aria-hidden="true" />
          </button>
        </div>
      </div>

      <div className="aspect-square w-full max-w-[268px] shrink-0 rounded-2xl border border-white/[0.14] bg-[#060b07] p-1.5">
        <div className="grid h-full w-full grid-cols-8 grid-rows-8 gap-[3px]" role="grid" aria-label="Minesweeper grid">
          {grid.flatMap((row, r) =>
            row.map((cell, c) => (
              <button
                key={`${r}-${c}`}
                type="button"
                onClick={() => handleCellClick(r, c)}
                onContextMenu={(e) => {
                  e.preventDefault();
                  toggleFlag(r, c);
                }}
                aria-label={`Row ${r + 1}, Column ${c + 1}`}
                className={`flex min-h-0 min-w-0 cursor-pointer items-center justify-center overflow-hidden rounded-md border font-mono text-[11.5px] leading-none font-bold transition-colors ${
                  cell.revealed
                    ? cell.mine
                      ? "border-error/60 bg-error/25 text-error"
                      : "border-white/[0.04] bg-white/[0.025]"
                    : "border-white/[0.1] bg-white/[0.08] hover:border-green/45 hover:bg-green/12"
                } ${cell.revealed && !cell.mine ? numberColor(cell.adjacent) : ""}`}
              >
                {cell.revealed ? (
                  cell.mine ? (
                    <Bomb className="size-3.5" strokeWidth={2.2} aria-hidden="true" />
                  ) : cell.adjacent > 0 ? (
                    cell.adjacent
                  ) : (
                    ""
                  )
                ) : cell.flagged ? (
                  <Flag className="size-3.5 text-warning" strokeWidth={2.2} aria-hidden="true" />
                ) : (
                  ""
                )}
              </button>
            ))
          )}
        </div>
      </div>

      <div className="flex items-center gap-3 font-mono text-[11.5px]">
        <span className={status === "won" ? "text-green-bright" : status === "lost" ? "text-error" : "text-ink-dim"}>
          {status === "won"
            ? `Cleared in ${elapsed}s!`
            : status === "lost"
              ? "Boom! Try again."
              : "First tap is safe · Right-click or Flag to mark mines"}
        </span>
      </div>
    </div>
  );
}
