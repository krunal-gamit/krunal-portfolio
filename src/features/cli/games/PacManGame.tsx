import { useCallback, useEffect, useRef, useState } from "react";
import { ArrowDown, ArrowLeft, ArrowRight, ArrowUp, Pause, Play, RotateCcw } from "lucide-react";
import { storage } from "../../../utils/storage";

type Dir = "UP" | "DOWN" | "LEFT" | "RIGHT";

interface Point {
  x: number;
  y: number;
}

interface Ghost {
  id: number;
  x: number;
  y: number;
  dir: Dir;
  color: string;
  homeX: number;
  homeY: number;
}

const COLS = 21;
const ROWS = 11;
const BEST_KEY = "ikg_os_pacman_best";

// 21x11 wide horizontally symmetric maze; row 5 wraps left <-> right.
// '#' = wall, '.' = dot, 'o' = power pellet, ' ' = open path / ghost box
const MAZE_TEMPLATE: string[] = [
  "#####################",
  "#o........#........o#",
  "#.##.###..#..###.##.#",
  "#...................#",
  "#.##.#.### ###.#.##.#",
  "   ....#     #....   ",
  "#.##.#.#######.#.##.#",
  "#...................#",
  "#.##.###.. ..###.##.#",
  "#o........#........o#",
  "#####################"
];

const START_PLAYER: Point = { x: 10, y: 7 };

const START_GHOSTS: Ghost[] = [
  { id: 0, x: 9, y: 5, dir: "UP", color: "#ff6b6b", homeX: 9, homeY: 5 },
  { id: 1, x: 10, y: 5, dir: "UP", color: "#6ee7ff", homeX: 10, homeY: 5 },
  { id: 2, x: 11, y: 5, dir: "UP", color: "#ff9ff3", homeX: 11, homeY: 5 }
];

const DIRS: Dir[] = ["UP", "DOWN", "LEFT", "RIGHT"];

function delta(dir: Dir): Point {
  switch (dir) {
    case "UP":
      return { x: 0, y: -1 };
    case "DOWN":
      return { x: 0, y: 1 };
    case "LEFT":
      return { x: -1, y: 0 };
    case "RIGHT":
      return { x: 1, y: 0 };
  }
}

function opposite(dir: Dir): Dir {
  switch (dir) {
    case "UP":
      return "DOWN";
    case "DOWN":
      return "UP";
    case "LEFT":
      return "RIGHT";
    case "RIGHT":
      return "LEFT";
  }
}

function isWall(x: number, y: number): boolean {
  if (y < 0 || y >= ROWS) return true;
  const wrappedX = ((x % COLS) + COLS) % COLS;
  return MAZE_TEMPLATE[y][wrappedX] === "#";
}

function stepPos(p: Point, dir: Dir): Point {
  const d = delta(dir);
  return {
    x: (p.x + d.x + COLS) % COLS,
    y: p.y + d.y
  };
}

function buildDots(): Set<string> {
  const dots = new Set<string>();
  for (let y = 0; y < ROWS; y += 1) {
    for (let x = 0; x < COLS; x += 1) {
      const ch = MAZE_TEMPLATE[y][x];
      if ((ch === "." || ch === "o") && !(x === START_PLAYER.x && y === START_PLAYER.y)) {
        dots.add(`${x},${y}`);
      }
    }
  }
  return dots;
}

function isPowerPellet(x: number, y: number): boolean {
  return MAZE_TEMPLATE[y]?.[x] === "o";
}

function playerAngle(dir: Dir): number {
  switch (dir) {
    case "RIGHT":
      return 0;
    case "DOWN":
      return 90;
    case "LEFT":
      return 180;
    case "UP":
      return 270;
  }
}

export function PacManGame({ active = true }: { active?: boolean } = {}) {
  const [dots, setDots] = useState<Set<string>>(buildDots);
  const [player, setPlayer] = useState<Point>(START_PLAYER);
  const [playerDir, setPlayerDir] = useState<Dir>("LEFT");
  const [ghosts, setGhosts] = useState<Ghost[]>(() => START_GHOSTS.map((g) => ({ ...g })));
  const [frightenedTicks, setFrightenedTicks] = useState(0);
  const [score, setScore] = useState(0);
  const [best, setBest] = useState<number>(() => storage.get<number>(BEST_KEY, 0));
  const [lives, setLives] = useState(3);
  const [level, setLevel] = useState(1);
  const [mouthOpen, setMouthOpen] = useState(true);
  const [status, setStatus] = useState<"ready" | "playing" | "paused" | "over">("ready");

  const playerRef = useRef(player);
  const playerDirRef = useRef<Dir>(playerDir);
  const queuedDirRef = useRef<Dir>(playerDir);
  const ghostsRef = useRef(ghosts);
  const dotsRef = useRef(dots);
  const frightenedRef = useRef(0);
  const scoreRef = useRef(0);
  const bestRef = useRef(best);
  const livesRef = useRef(3);
  const levelRef = useRef(1);
  const tickCountRef = useRef(0);
  const touchStartRef = useRef<Point | null>(null);

  const addScore = useCallback((points: number) => {
    const next = scoreRef.current + points;
    scoreRef.current = next;
    setScore(next);
    if (next > bestRef.current) {
      bestRef.current = next;
      setBest(next);
      storage.set(BEST_KEY, next);
    }
  }, []);

  const queueDir = useCallback((dir: Dir) => {
    queuedDirRef.current = dir;
    setStatus((prev) => (prev === "ready" ? "playing" : prev));
  }, []);

  const resetPositions = useCallback(() => {
    const p = { ...START_PLAYER };
    const gs = START_GHOSTS.map((g) => ({ ...g }));
    playerRef.current = p;
    playerDirRef.current = "LEFT";
    queuedDirRef.current = "LEFT";
    ghostsRef.current = gs;
    frightenedRef.current = 0;
    setPlayer(p);
    setPlayerDir("LEFT");
    setGhosts(gs);
    setFrightenedTicks(0);
  }, []);

  const resetGame = useCallback(() => {
    const nextDots = buildDots();
    dotsRef.current = nextDots;
    scoreRef.current = 0;
    livesRef.current = 3;
    levelRef.current = 1;
    tickCountRef.current = 0;
    setDots(nextDots);
    setScore(0);
    setLives(3);
    setLevel(1);
    resetPositions();
    setStatus("playing");
  }, [resetPositions]);

  const togglePause = useCallback(() => {
    setStatus((prev) => {
      if (prev === "playing") return "paused";
      if (prev === "paused" || prev === "ready") return "playing";
      return prev;
    });
  }, []);

  useEffect(() => {
    if (!active || status !== "playing") return;

    const tickMs = Math.max(220, 320 - (level - 1) * 16);
    const id = window.setInterval(() => {
      tickCountRef.current += 1;
      setMouthOpen((prev) => !prev);

      // 1. Move player
      const currentP = playerRef.current;
      let moveDir = playerDirRef.current;
      const queuedCandidate = stepPos(currentP, queuedDirRef.current);
      if (!isWall(queuedCandidate.x, queuedCandidate.y)) {
        moveDir = queuedDirRef.current;
      }
      const nextPCandidate = stepPos(currentP, moveDir);
      const nextP = isWall(nextPCandidate.x, nextPCandidate.y) ? currentP : nextPCandidate;

      playerRef.current = nextP;
      playerDirRef.current = moveDir;
      setPlayer(nextP);
      setPlayerDir(moveDir);

      // 2. Eat dot / power pellet
      const key = `${nextP.x},${nextP.y}`;
      if (dotsRef.current.has(key)) {
        const nextDots = new Set(dotsRef.current);
        nextDots.delete(key);
        dotsRef.current = nextDots;
        setDots(nextDots);

        if (isPowerPellet(nextP.x, nextP.y)) {
          addScore(50);
          frightenedRef.current = 24;
          setFrightenedTicks(24);
        } else {
          addScore(10);
        }

        if (nextDots.size === 0) {
          addScore(200);
          levelRef.current += 1;
          setLevel(levelRef.current);
          const freshDots = buildDots();
          dotsRef.current = freshDots;
          setDots(freshDots);
          resetPositions();
          return;
        }
      }

      // 3. Move ghosts (slightly slower when frightened)
      const isFrightened = frightenedRef.current > 0;
      const shouldMoveGhosts = !isFrightened || tickCountRef.current % 2 === 0;
      let nextGhosts = ghostsRef.current;

      if (shouldMoveGhosts) {
        nextGhosts = ghostsRef.current.map((ghost) => {
          const possible = DIRS.filter((d) => {
            const np = stepPos(ghost, d);
            return !isWall(np.x, np.y);
          });
          if (possible.length === 0) return ghost;

          const nonReverse = possible.filter((d) => d !== opposite(ghost.dir));
          const choices = nonReverse.length > 0 ? nonReverse : possible;

          // Choose toward player (or away when frightened) with playful randomness
          let chosenDir = choices[Math.floor(Math.random() * choices.length)];
          if (Math.random() < (isFrightened ? 0.55 : 0.65)) {
            chosenDir = choices.reduce((bestD, d) => {
              const bestPos = stepPos(ghost, bestD);
              const candPos = stepPos(ghost, d);
              const bestDist =
                Math.abs(bestPos.x - nextP.x) + Math.abs(bestPos.y - nextP.y);
              const candDist =
                Math.abs(candPos.x - nextP.x) + Math.abs(candPos.y - nextP.y);
              return isFrightened
                ? candDist > bestDist
                  ? d
                  : bestD
                : candDist < bestDist
                  ? d
                  : bestD;
            }, choices[0]);
          }

          const moved = stepPos(ghost, chosenDir);
          return { ...ghost, x: moved.x, y: moved.y, dir: chosenDir };
        });
      }

      // 4. Collisions
      let playerHit = false;
      const resolvedGhosts = nextGhosts.map((ghost) => {
        const hit =
          (ghost.x === nextP.x && ghost.y === nextP.y) ||
          (ghost.x === currentP.x && ghost.y === currentP.y);
        if (!hit) return ghost;
        if (frightenedRef.current > 0) {
          addScore(100);
          return { ...ghost, x: ghost.homeX, y: ghost.homeY, dir: "UP" as Dir };
        }
        playerHit = true;
        return ghost;
      });

      if (frightenedRef.current > 0) {
        frightenedRef.current -= 1;
        setFrightenedTicks(frightenedRef.current);
      }

      if (playerHit) {
        const nextLives = livesRef.current - 1;
        livesRef.current = nextLives;
        setLives(nextLives);
        if (nextLives <= 0) {
          setGhosts(resolvedGhosts);
          setStatus("over");
          return;
        }
        resetPositions();
        return;
      }

      ghostsRef.current = resolvedGhosts;
      setGhosts(resolvedGhosts);
    }, tickMs);

    return () => window.clearInterval(id);
  }, [active, addScore, level, resetPositions, status]);

  useEffect(() => {
    if (!active) return;
    const onKeyDown = (e: KeyboardEvent) => {
      const key = e.key.toLowerCase();
      if (key === "arrowup" || key === "w") {
        e.preventDefault();
        queueDir("UP");
      } else if (key === "arrowdown" || key === "s") {
        e.preventDefault();
        queueDir("DOWN");
      } else if (key === "arrowleft" || key === "a") {
        e.preventDefault();
        queueDir("LEFT");
      } else if (key === "arrowright" || key === "d") {
        e.preventDefault();
        queueDir("RIGHT");
      } else if (key === " ") {
        e.preventDefault();
        if (status === "over") resetGame();
        else togglePause();
      }
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [active, queueDir, resetGame, status, togglePause]);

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
    if (Math.abs(dx) > Math.abs(dy)) queueDir(dx > 0 ? "RIGHT" : "LEFT");
    else queueDir(dy > 0 ? "DOWN" : "UP");
  };

  const ghostMap = new Map<string, Ghost>();
  ghosts.forEach((g) => ghostMap.set(`${g.x},${g.y}`, g));
  const isFrightened = frightenedTicks > 0;
  const flashWhite = isFrightened && frightenedTicks <= 6 && frightenedTicks % 2 === 0;

  return (
    <div className="flex w-full flex-col items-center gap-3">
      <div className="flex w-full max-w-[920px] flex-wrap items-center justify-between gap-2">
        <div className="flex items-center gap-1.5 font-mono text-[11.5px]">
          <span className="rounded-lg border border-white/[0.1] bg-white/[0.04] px-2 py-1 text-ink-muted tabular-nums">
            <strong className="text-warning">{score}</strong>
          </span>
          <span className="rounded-lg border border-white/[0.1] bg-white/[0.04] px-2 py-1 text-ink-muted tabular-nums">
            BEST <strong className="text-ink">{best}</strong>
          </span>
          <span className="rounded-lg border border-white/[0.1] bg-white/[0.04] px-2 py-1 text-ink-muted tabular-nums">
            LV <strong className="text-green-bright">{level}</strong>
          </span>
          <span className="px-1 text-warning" aria-label={`${lives} lives left`}>
            {"●".repeat(Math.max(0, lives))}
          </span>
        </div>

        <div className="flex items-center gap-1.5">
          {status !== "over" && (
            <button
              type="button"
              onClick={togglePause}
              aria-label={status === "playing" ? "Pause Pac-Man" : "Play Pac-Man"}
              className="inline-flex size-8 cursor-pointer items-center justify-center rounded-lg border border-white/[0.12] bg-white/[0.04] text-ink-muted hover:border-green/50 hover:text-green-bright"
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
            aria-label="Restart Pac-Man"
            className="inline-flex size-8 cursor-pointer items-center justify-center rounded-lg border border-white/[0.12] bg-white/[0.04] text-ink-muted hover:border-green/50 hover:text-green-bright"
          >
            <RotateCcw className="size-3.5" strokeWidth={2.2} aria-hidden="true" />
          </button>
        </div>
      </div>

      <div
        onTouchStart={handleTouchStart}
        onTouchEnd={handleTouchEnd}
        className="relative aspect-[21/11] w-full max-w-[920px] shrink-0 touch-none overflow-hidden rounded-2xl border border-white/[0.14] bg-[#040806] p-1.5 shadow-[inset_0_0_32px_rgba(0,0,0,0.85)]"
      >
        <div
          className="grid h-full w-full"
          style={{
            gridTemplateColumns: `repeat(${COLS}, minmax(0, 1fr))`,
            gridTemplateRows: `repeat(${ROWS}, minmax(0, 1fr))`
          }}
          role="grid"
          aria-label="Pac-Man maze"
        >
          {Array.from({ length: COLS * ROWS }).map((_, idx) => {
            const x = idx % COLS;
            const y = Math.floor(idx / COLS);
            const cell = MAZE_TEMPLATE[y][x];
            const key = `${x},${y}`;
            const isPlayer = player.x === x && player.y === y;
            const ghost = ghostMap.get(key);
            const hasDot = dots.has(key);
            const isPower = isPowerPellet(x, y);

            return (
              <div
                key={key}
                className={`relative flex min-h-0 min-w-0 items-center justify-center overflow-hidden ${
                  cell === "#"
                    ? "m-[1px] rounded-[3px] border border-green/35 bg-green/[0.14]"
                    : ""
                }`}
              >
                {hasDot && !isPlayer && !ghost && (
                  <span
                    className={
                      isPower
                        ? "size-[58%] animate-pulse rounded-full bg-warning shadow-[0_0_8px_rgba(244,201,107,0.9)]"
                        : "size-[22%] rounded-full bg-ink/80"
                    }
                  />
                )}

                {isPlayer && (
                  <span
                    className="size-[84%] rounded-full bg-warning shadow-[0_0_8px_rgba(244,201,107,0.75)] transition-transform duration-75"
                    style={{
                      transform: `rotate(${playerAngle(playerDir)}deg)`,
                      clipPath: mouthOpen
                        ? "polygon(50% 50%, 100% 18%, 100% 0%, 0% 0%, 0% 100%, 100% 100%, 100% 82%)"
                        : "none"
                    }}
                  />
                )}

                {ghost && !isPlayer && (
                  <span
                    className="flex h-[82%] w-[78%] items-start justify-center gap-[18%] rounded-t-full pt-[22%] shadow-md"
                    style={{
                      backgroundColor: isFrightened
                        ? flashWhite
                          ? "#e7f0e2"
                          : "#2d68ff"
                        : ghost.color
                    }}
                  >
                    <span className="size-[22%] rounded-full bg-bg" />
                    <span className="size-[22%] rounded-full bg-bg" />
                  </span>
                )}
              </div>
            );
          })}
        </div>

        {(status === "ready" || status === "paused" || status === "over") && (
          <div className="absolute inset-0 flex flex-col items-center justify-center gap-3 bg-[#050906]/80 backdrop-blur-[2px]">
            <div className="font-mono text-sm font-semibold tracking-[0.12em] text-warning uppercase">
              {status === "ready"
                ? "Pac-Man"
                : status === "paused"
                  ? "Paused"
                  : `Game Over · ${score}`}
            </div>
            <button
              type="button"
              onClick={status === "paused" ? togglePause : resetGame}
              className="inline-flex h-9 cursor-pointer items-center gap-1.5 rounded-full bg-warning px-5 font-sans text-[12.5px] font-semibold text-bg hover:brightness-110"
            >
              <Play className="size-3.5" strokeWidth={2.4} aria-hidden="true" />
              <span>
                {status === "ready" ? "Start" : status === "paused" ? "Resume" : "Play Again"}
              </span>
            </button>
            <div className="font-mono text-[10.5px] text-ink-dim">
              Middle tunnel wraps · Arrow / WASD / Swipe
            </div>
          </div>
        )}
      </div>

      {/* Touch D-pad */}
      <div className="grid grid-cols-3 gap-1.5 md:hidden" role="group" aria-label="Pac-Man controls">
        <div />
        <button
          type="button"
          onClick={() => queueDir("UP")}
          aria-label="Move up"
          className="flex size-11 cursor-pointer items-center justify-center rounded-xl border border-white/[0.14] bg-white/[0.05] text-ink active:border-warning active:bg-warning/20"
        >
          <ArrowUp className="size-4" strokeWidth={2.2} aria-hidden="true" />
        </button>
        <div />
        <button
          type="button"
          onClick={() => queueDir("LEFT")}
          aria-label="Move left"
          className="flex size-11 cursor-pointer items-center justify-center rounded-xl border border-white/[0.14] bg-white/[0.05] text-ink active:border-warning active:bg-warning/20"
        >
          <ArrowLeft className="size-4" strokeWidth={2.2} aria-hidden="true" />
        </button>
        <button
          type="button"
          onClick={() => queueDir("DOWN")}
          aria-label="Move down"
          className="flex size-11 cursor-pointer items-center justify-center rounded-xl border border-white/[0.14] bg-white/[0.05] text-ink active:border-warning active:bg-warning/20"
        >
          <ArrowDown className="size-4" strokeWidth={2.2} aria-hidden="true" />
        </button>
        <button
          type="button"
          onClick={() => queueDir("RIGHT")}
          aria-label="Move right"
          className="flex size-11 cursor-pointer items-center justify-center rounded-xl border border-white/[0.14] bg-white/[0.05] text-ink active:border-warning active:bg-warning/20"
        >
          <ArrowRight className="size-4" strokeWidth={2.2} aria-hidden="true" />
        </button>
      </div>
    </div>
  );
}
