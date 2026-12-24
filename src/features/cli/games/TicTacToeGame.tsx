import { useEffect, useState } from "react";
import { RotateCcw } from "lucide-react";

type Cell = "X" | "O" | null;
type GameMode = "cpu" | "local";

const WIN_LINES = [
  [0, 1, 2],
  [3, 4, 5],
  [6, 7, 8],
  [0, 3, 6],
  [1, 4, 7],
  [2, 5, 8],
  [0, 4, 8],
  [2, 4, 6]
] as const;

function checkWinner(board: Cell[]): { winner: Cell; line: number[] | null } {
  for (const line of WIN_LINES) {
    const [a, b, c] = line;
    if (board[a] && board[a] === board[b] && board[a] === board[c]) {
      return { winner: board[a], line: [...line] };
    }
  }
  return { winner: null, line: null };
}

function pickCpuMove(board: Cell[]): number {
  const empty = board
    .map((val, idx) => (val === null ? idx : -1))
    .filter((idx) => idx !== -1);
  if (empty.length === 0) return -1;

  // 1. Take winning move if available
  for (const idx of empty) {
    const test = [...board];
    test[idx] = "O";
    if (checkWinner(test).winner === "O") return idx;
  }
  // 2. Block player win
  for (const idx of empty) {
    const test = [...board];
    test[idx] = "X";
    if (checkWinner(test).winner === "X") return idx;
  }
  // 3. Center, then corners, then random
  if (empty.includes(4)) return 4;
  const corners = [0, 2, 6, 8].filter((idx) => empty.includes(idx));
  if (corners.length > 0 && Math.random() < 0.75) {
    return corners[Math.floor(Math.random() * corners.length)];
  }
  return empty[Math.floor(Math.random() * empty.length)];
}

export function TicTacToeGame() {
  const [mode, setMode] = useState<GameMode>("cpu");
  const [board, setBoard] = useState<Cell[]>(Array(9).fill(null));
  const [turn, setTurn] = useState<"X" | "O">("X");
  const [scores, setScores] = useState({ x: 0, o: 0, draw: 0 });

  const { winner, line } = checkWinner(board);
  const isDraw = !winner && board.every((cell) => cell !== null);
  const roundDone = Boolean(winner) || isDraw;

  const recordOutcome = (nextBoard: Cell[]) => {
    const res = checkWinner(nextBoard);
    if (res.winner === "X") {
      setScores((prev) => ({ ...prev, x: prev.x + 1 }));
    } else if (res.winner === "O") {
      setScores((prev) => ({ ...prev, o: prev.o + 1 }));
    } else if (nextBoard.every((cell) => cell !== null)) {
      setScores((prev) => ({ ...prev, draw: prev.draw + 1 }));
    }
  };

  useEffect(() => {
    if (mode !== "cpu" || turn !== "O" || roundDone) return;
    const id = window.setTimeout(() => {
      const move = pickCpuMove(board);
      if (move < 0) return;
      const next = [...board];
      next[move] = "O";
      setBoard(next);
      recordOutcome(next);
      setTurn("X");
    }, 320);
    return () => window.clearTimeout(id);
  }, [board, mode, roundDone, turn]);

  const handleCellClick = (index: number) => {
    if (roundDone || board[index] !== null) return;
    if (mode === "cpu" && turn === "O") return;
    const next = [...board];
    next[index] = turn;
    setBoard(next);
    recordOutcome(next);
    setTurn((prev) => (prev === "X" ? "O" : "X"));
  };

  const resetRound = () => {
    setBoard(Array(9).fill(null));
    setTurn("X");
  };

  const switchMode = (nextMode: GameMode) => {
    setMode(nextMode);
    setScores({ x: 0, o: 0, draw: 0 });
    resetRound();
  };

  return (
    <div className="flex flex-col items-center gap-3">
      {/* Mode switch */}
      <div className="flex items-center rounded-full border border-white/[0.12] bg-white/[0.04] p-0.5 text-[11.5px]">
        <button
          type="button"
          onClick={() => switchMode("cpu")}
          className={`cursor-pointer rounded-full px-3.5 py-1 font-medium transition-colors ${
            mode === "cpu" ? "bg-green text-bg" : "text-ink-muted hover:text-ink"
          }`}
        >
          vs CPU
        </button>
        <button
          type="button"
          onClick={() => switchMode("local")}
          className={`cursor-pointer rounded-full px-3.5 py-1 font-medium transition-colors ${
            mode === "local" ? "bg-green text-bg" : "text-ink-muted hover:text-ink"
          }`}
        >
          2 Players
        </button>
      </div>

      {/* Tally */}
      <div className="grid w-full max-w-[240px] grid-cols-3 gap-1.5 text-center font-mono text-[10.5px]">
        <div className="rounded-xl border border-white/[0.09] bg-white/[0.03] py-1.5">
          <div className="text-green-bright">X {mode === "cpu" ? "(You)" : ""}</div>
          <div className="mt-0.5 text-sm font-semibold text-ink tabular-nums">{scores.x}</div>
        </div>
        <div className="rounded-xl border border-white/[0.09] bg-white/[0.03] py-1.5">
          <div className="text-ink-dim">Draws</div>
          <div className="mt-0.5 text-sm font-semibold text-ink tabular-nums">{scores.draw}</div>
        </div>
        <div className="rounded-xl border border-white/[0.09] bg-white/[0.03] py-1.5">
          <div className="text-warning">O {mode === "cpu" ? "(CPU)" : ""}</div>
          <div className="mt-0.5 text-sm font-semibold text-ink tabular-nums">{scores.o}</div>
        </div>
      </div>

      {/* Board */}
      <div className="grid aspect-square w-full max-w-[240px] shrink-0 grid-cols-3 grid-rows-3 gap-1.5 rounded-2xl border border-white/[0.14] bg-[#060b07] p-2">
        {board.map((cell, idx) => {
          const isWinCell = line?.includes(idx) ?? false;
          return (
            <button
              key={idx}
              type="button"
              onClick={() => handleCellClick(idx)}
              disabled={roundDone || cell !== null || (mode === "cpu" && turn === "O")}
              aria-label={`Cell ${idx + 1}${cell ? `, ${cell}` : ", empty"}`}
              className={`flex min-h-0 min-w-0 cursor-pointer items-center justify-center overflow-hidden rounded-xl border font-display text-3xl leading-none font-bold transition-all duration-150 disabled:cursor-default ${
                isWinCell
                  ? "border-green bg-green/20 shadow-[0_0_20px_rgba(139,255,0,0.3)]"
                  : "border-white/[0.08] bg-white/[0.03] hover:border-green/40 hover:bg-white/[0.06]"
              } ${cell === "X" ? "text-green-bright" : "text-warning"}`}
            >
              {cell}
            </button>
          );
        })}
      </div>

      <div className="flex items-center gap-3">
        <span className="font-mono text-[12px] text-ink-muted">
          {winner
            ? `${winner} wins!`
            : isDraw
              ? "It's a draw."
              : mode === "cpu" && turn === "O"
                ? "CPU thinking..."
                : `Turn: ${turn}`}
        </span>
        <button
          type="button"
          onClick={resetRound}
          className="inline-flex h-8 cursor-pointer items-center gap-1.5 rounded-full border border-white/[0.14] bg-white/[0.04] px-3.5 font-mono text-[11px] text-ink transition-colors hover:border-green/50 hover:text-green-bright"
        >
          <RotateCcw className="size-3" strokeWidth={2.2} aria-hidden="true" />
          <span>{roundDone ? "New Round" : "Reset"}</span>
        </button>
      </div>
    </div>
  );
}
