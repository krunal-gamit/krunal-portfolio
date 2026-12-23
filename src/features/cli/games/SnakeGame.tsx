import { useCallback, useEffect, useRef, useState } from "react";
import { ArrowDown, ArrowLeft, ArrowRight, ArrowUp, Pause, Play, RotateCcw } from "lucide-react";
import { storage } from "../../../utils/storage";

interface Point {
  x: number;
  y: number;
}

type Direction = "UP" | "DOWN" | "LEFT" | "RIGHT";

const GRID_SIZE = 16;
const BEST_KEY = "ikg_os_snake_best";

const INITIAL_SNAKE: Point[] = [
  { x: 8, y: 8 },
  { x: 7, y: 8 },
  { x: 6, y: 8 }
];

function isOpposite(a: Direction, b: Direction): boolean {
  return (
    (a === "UP" && b === "DOWN") ||
    (a === "DOWN" && b === "UP") ||
    (a === "LEFT" && b === "RIGHT") ||
    (a === "RIGHT" && b === "LEFT")
  );
}

function spawnFood(snake: Point[]): Point {
  const occupied = new Set(snake.map((p) => `${p.x},${p.y}`));
  const free: Point[] = [];
  for (let y = 0; y < GRID_SIZE; y += 1) {
    for (let x = 0; x < GRID_SIZE; x += 1) {
      if (!occupied.has(`${x},${y}`)) {
        free.push({ x, y });
      }
    }
  }
  if (free.length === 0) return { x: 0, y: 0 };
  return free[Math.floor(Math.random() * free.length)];
}

export function SnakeGame({ active = true }: { active?: boolean } = {}) {
  const [snake, setSnake] = useState<Point[]>(INITIAL_SNAKE);
  const [food, setFood] = useState<Point>(() => spawnFood(INITIAL_SNAKE));
  const [score, setScore] = useState(0);
  const [best, setBest] = useState<number>(() => storage.get<number>(BEST_KEY, 0));
  const [status, setStatus] = useState<"ready" | "playing" | "paused" | "over">("ready");

  const dirRef = useRef<Direction>("RIGHT");
  const nextDirRef = useRef<Direction>("RIGHT");
  const snakeRef = useRef<Point[]>(INITIAL_SNAKE);
  const foodRef = useRef<Point>(food);
  const scoreRef = useRef(0);
  const bestRef = useRef(best);
  const touchStartRef = useRef<{ x: number; y: number } | null>(null);

  useEffect(() => {
    snakeRef.current = snake;
  }, [snake]);

  useEffect(() => {
    foodRef.current = food;
  }, [food]);

  useEffect(() => {
    bestRef.current = best;
  }, [best]);

  const queueDirection = useCallback((next: Direction) => {
    if (isOpposite(dirRef.current, next)) return;
    nextDirRef.current = next;
    setStatus((prev) => (prev === "ready" ? "playing" : prev));
  }, []);

  const resetGame = useCallback(() => {
    const start = INITIAL_SNAKE.map((p) => ({ ...p }));
    const nextFood = spawnFood(start);
    dirRef.current = "RIGHT";
    nextDirRef.current = "RIGHT";
    snakeRef.current = start;
    foodRef.current = nextFood;
    scoreRef.current = 0;
    setSnake(start);
    setFood(nextFood);
    setScore(0);
    setStatus("playing");
  }, []);

  const togglePause = useCallback(() => {
    setStatus((prev) => {
      if (prev === "playing") return "paused";
      if (prev === "paused") return "playing";
      if (prev === "ready") return "playing";
      return prev;
    });
  }, []);

  useEffect(() => {
    if (!active || status !== "playing") return;

    const tickMs = Math.max(85, 165 - Math.min(8, Math.floor(score / 3)) * 9);
    const id = window.setInterval(() => {
      const dir = nextDirRef.current;
      dirRef.current = dir;
      const current = snakeRef.current;
      const head = current[0];
      const nextHead: Point = {
        x: (head.x + (dir === "RIGHT" ? 1 : dir === "LEFT" ? -1 : 0) + GRID_SIZE) % GRID_SIZE,
        y: (head.y + (dir === "DOWN" ? 1 : dir === "UP" ? -1 : 0) + GRID_SIZE) % GRID_SIZE
      };

      const eatsFood = nextHead.x === foodRef.current.x && nextHead.y === foodRef.current.y;
      const bodyToCheck = eatsFood ? current : current.slice(0, -1);
      const hitSelf = bodyToCheck.some((p) => p.x === nextHead.x && p.y === nextHead.y);

      if (hitSelf) {
        setStatus("over");
        return;
      }

      const nextSnake = eatsFood
        ? [nextHead, ...current]
        : [nextHead, ...current.slice(0, -1)];

      snakeRef.current = nextSnake;
      setSnake(nextSnake);

      if (eatsFood) {
        const nextScore = scoreRef.current + 1;
        scoreRef.current = nextScore;
        setScore(nextScore);
        if (nextScore > bestRef.current) {
          bestRef.current = nextScore;
          setBest(nextScore);
          storage.set(BEST_KEY, nextScore);
        }
        const nextFood = spawnFood(nextSnake);
        foodRef.current = nextFood;
        setFood(nextFood);
      }
    }, tickMs);

    return () => window.clearInterval(id);
  }, [active, status, score]);

  useEffect(() => {
    if (!active) return;
    const onKeyDown = (e: KeyboardEvent) => {
      const key = e.key.toLowerCase();
      if (key === "arrowup" || key === "w") {
        e.preventDefault();
        queueDirection("UP");
      } else if (key === "arrowdown" || key === "s") {
        e.preventDefault();
        queueDirection("DOWN");
      } else if (key === "arrowleft" || key === "a") {
        e.preventDefault();
        queueDirection("LEFT");
      } else if (key === "arrowright" || key === "d") {
        e.preventDefault();
        queueDirection("RIGHT");
      } else if (key === " ") {
        e.preventDefault();
        if (status === "over") resetGame();
        else togglePause();
      }
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [active, queueDirection, resetGame, status, togglePause]);

  const handleTouchStart = (e: React.TouchEvent) => {
    const touch = e.touches[0];
    if (!touch) return;
    touchStartRef.current = { x: touch.clientX, y: touch.clientY };
  };

  const handleTouchEnd = (e: React.TouchEvent) => {
    const start = touchStartRef.current;
    touchStartRef.current = null;
    const touch = e.changedTouches[0];
    if (!start || !touch) return;
    const dx = touch.clientX - start.x;
    const dy = touch.clientY - start.y;
    if (Math.max(Math.abs(dx), Math.abs(dy)) < 24) return;
    if (Math.abs(dx) > Math.abs(dy)) {
      queueDirection(dx > 0 ? "RIGHT" : "LEFT");
    } else {
      queueDirection(dy > 0 ? "DOWN" : "UP");
    }
  };

  const snakeMap = new Map<string, number>();
  snake.forEach((p, idx) => snakeMap.set(`${p.x},${p.y}`, idx));

  return (
    <div className="flex flex-col items-center gap-3.5">
      {/* Score bar */}
      <div className="flex w-full max-w-[360px] items-center justify-between gap-2">
        <div className="flex items-center gap-2 font-mono text-[12px]">
          <span className="rounded-lg border border-white/[0.1] bg-white/[0.04] px-2.5 py-1 text-ink-muted tabular-nums">
            SCORE <strong className="text-green-bright">{score}</strong>
          </span>
          <span className="rounded-lg border border-white/[0.1] bg-white/[0.04] px-2.5 py-1 text-ink-muted tabular-nums">
            BEST <strong className="text-ink">{best}</strong>
          </span>
        </div>

        <div className="flex items-center gap-1.5">
          {status !== "over" && (
            <button
              type="button"
              onClick={togglePause}
              aria-label={status === "playing" ? "Pause game" : "Play game"}
              className="inline-flex size-8 cursor-pointer items-center justify-center rounded-lg border border-white/[0.12] bg-white/[0.04] text-ink-muted transition-colors hover:border-green/50 hover:text-green-bright"
            >
              {status === "playing" ? (
                <Pause className="size-3.5" strokeWidth={2.2} aria-hidden="true" />
              ) : (
                <Play className="size-3.5" strokeWidth={2.2} aria-hidden="true" />
              )}
            </button>
          )}
          <button
            type="button"
            onClick={resetGame}
            aria-label="Restart Snake"
            className="inline-flex size-8 cursor-pointer items-center justify-center rounded-lg border border-white/[0.12] bg-white/[0.04] text-ink-muted transition-colors hover:border-green/50 hover:text-green-bright"
          >
            <RotateCcw className="size-3.5" strokeWidth={2.2} aria-hidden="true" />
          </button>
        </div>
      </div>

      {/* Board */}
      <div
        onTouchStart={handleTouchStart}
        onTouchEnd={handleTouchEnd}
        className="relative aspect-square w-full max-w-[340px] shrink-0 touch-none overflow-hidden rounded-2xl border border-dashed border-green/35 bg-[#060b07] p-1.5 shadow-[inset_0_0_32px_rgba(0,0,0,0.75)]"
      >
        <div
          className="grid h-full w-full gap-[2px]"
          style={{
            gridTemplateColumns: `repeat(${GRID_SIZE}, minmax(0, 1fr))`,
            gridTemplateRows: `repeat(${GRID_SIZE}, minmax(0, 1fr))`
          }}
          role="grid"
          aria-label="Snake game board"
        >
          {Array.from({ length: GRID_SIZE * GRID_SIZE }).map((_, index) => {
            const x = index % GRID_SIZE;
            const y = Math.floor(index / GRID_SIZE);
            const key = `${x},${y}`;
            const segIdx = snakeMap.get(key);
            const isFood = food.x === x && food.y === y;
            return (
              <div
                key={key}
                className={`rounded-[3px] transition-colors duration-75 ${
                  segIdx === 0
                    ? "bg-green-bright shadow-[0_0_8px_rgba(139,255,0,0.85)]"
                    : segIdx !== undefined
                      ? "bg-green/75"
                      : isFood
                        ? "animate-pulse rounded-full bg-warning shadow-[0_0_8px_rgba(244,201,107,0.8)]"
                        : "bg-white/[0.025]"
                }`}
              />
            );
          })}
        </div>

        {(status === "ready" || status === "paused" || status === "over") && (
          <div className="absolute inset-0 flex flex-col items-center justify-center gap-3 bg-[#050906]/78 backdrop-blur-[2px]">
            <div className="font-mono text-sm font-semibold tracking-[0.12em] text-green-bright uppercase">
              {status === "ready"
                ? "Snake"
                : status === "paused"
                  ? "Paused"
                  : `Game Over · ${score}`}
            </div>
            <button
              type="button"
              onClick={status === "paused" ? togglePause : resetGame}
              className="inline-flex h-9 cursor-pointer items-center gap-1.5 rounded-full bg-green px-5 font-sans text-[12.5px] font-semibold text-bg transition-colors hover:bg-green-bright"
            >
              <Play className="size-3.5" strokeWidth={2.4} aria-hidden="true" />
              <span>
                {status === "ready" ? "Start" : status === "paused" ? "Resume" : "Play Again"}
              </span>
            </button>
            <div className="font-mono text-[10.5px] text-ink-dim">
              Walls wrap around · Arrow / WASD / Swipe
            </div>
          </div>
        )}
      </div>

      {/* Touch D-pad */}
      <div className="grid grid-cols-3 gap-1.5 md:hidden" role="group" aria-label="Snake controls">
        <div />
        <button
          type="button"
          onClick={() => queueDirection("UP")}
          aria-label="Move up"
          className="flex size-11 cursor-pointer items-center justify-center rounded-xl border border-white/[0.14] bg-white/[0.05] text-ink active:border-green active:bg-green/20"
        >
          <ArrowUp className="size-4" strokeWidth={2.2} aria-hidden="true" />
        </button>
        <div />
        <button
          type="button"
          onClick={() => queueDirection("LEFT")}
          aria-label="Move left"
          className="flex size-11 cursor-pointer items-center justify-center rounded-xl border border-white/[0.14] bg-white/[0.05] text-ink active:border-green active:bg-green/20"
        >
          <ArrowLeft className="size-4" strokeWidth={2.2} aria-hidden="true" />
        </button>
        <button
          type="button"
          onClick={() => queueDirection("DOWN")}
          aria-label="Move down"
          className="flex size-11 cursor-pointer items-center justify-center rounded-xl border border-white/[0.14] bg-white/[0.05] text-ink active:border-green active:bg-green/20"
        >
          <ArrowDown className="size-4" strokeWidth={2.2} aria-hidden="true" />
        </button>
        <button
          type="button"
          onClick={() => queueDirection("RIGHT")}
          aria-label="Move right"
          className="flex size-11 cursor-pointer items-center justify-center rounded-xl border border-white/[0.14] bg-white/[0.05] text-ink active:border-green active:bg-green/20"
        >
          <ArrowRight className="size-4" strokeWidth={2.2} aria-hidden="true" />
        </button>
      </div>
    </div>
  );
}
