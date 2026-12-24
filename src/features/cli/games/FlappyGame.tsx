import { useCallback, useEffect, useRef, useState } from "react";
import { Play, RotateCcw } from "lucide-react";
import { storage } from "../../../utils/storage";

interface Pipe {
  x: number;
  gapY: number;
  passed: boolean;
}

const WIDTH = 264;
const HEIGHT = 288;
const BIRD_X = 62;
const BIRD_SIZE = 16;
const PIPE_WIDTH = 36;
const GAP_HEIGHT = 92;
const GRAVITY = 780;
const JUMP_VELOCITY = -260;
const PIPE_SPEED = 108;
const BEST_KEY = "ikg_os_flappy_best";

export function FlappyGame({ active = true }: { active?: boolean } = {}) {
  const [birdY, setBirdY] = useState(HEIGHT / 2);
  const [pipes, setPipes] = useState<Pipe[]>([]);
  const [score, setScore] = useState(0);
  const [best, setBest] = useState<number>(() => storage.get<number>(BEST_KEY, 0));
  const [status, setStatus] = useState<"ready" | "playing" | "over">("ready");

  const birdYRef = useRef(HEIGHT / 2);
  const velRef = useRef(0);
  const pipesRef = useRef<Pipe[]>([]);
  const scoreRef = useRef(0);
  const bestRef = useRef(best);
  const statusRef = useRef<"ready" | "playing" | "over">("ready");

  useEffect(() => {
    statusRef.current = status;
  }, [status]);

  const startOrFlap = useCallback(() => {
    if (statusRef.current === "over") {
      birdYRef.current = HEIGHT / 2;
      velRef.current = JUMP_VELOCITY;
      pipesRef.current = [{ x: WIDTH + 48, gapY: 88 + Math.random() * (HEIGHT - 176), passed: false }];
      scoreRef.current = 0;
      setBirdY(birdYRef.current);
      setPipes([...pipesRef.current]);
      setScore(0);
      setStatus("playing");
      statusRef.current = "playing";
      return;
    }

    if (statusRef.current === "ready") {
      birdYRef.current = HEIGHT / 2;
      velRef.current = JUMP_VELOCITY;
      pipesRef.current = [{ x: WIDTH + 48, gapY: 88 + Math.random() * (HEIGHT - 176), passed: false }];
      scoreRef.current = 0;
      setScore(0);
      setStatus("playing");
      statusRef.current = "playing";
      return;
    }

    velRef.current = JUMP_VELOCITY;
  }, []);

  const reset = useCallback(() => {
    birdYRef.current = HEIGHT / 2;
    velRef.current = 0;
    pipesRef.current = [];
    scoreRef.current = 0;
    setBirdY(HEIGHT / 2);
    setPipes([]);
    setScore(0);
    setStatus("ready");
    statusRef.current = "ready";
  }, []);

  useEffect(() => {
    if (!active || status !== "playing") return;

    let rafId = 0;
    let lastTime = performance.now();

    const step = (now: number) => {
      const dt = Math.min(0.04, (now - lastTime) / 1000);
      lastTime = now;

      velRef.current += GRAVITY * dt;
      birdYRef.current += velRef.current * dt;

      let nextPipes = pipesRef.current
        .map((p) => ({ ...p, x: p.x - PIPE_SPEED * dt }))
        .filter((p) => p.x + PIPE_WIDTH > -10);

      const lastPipe = nextPipes[nextPipes.length - 1];
      if (!lastPipe || lastPipe.x < WIDTH - 130) {
        nextPipes = [
          ...nextPipes,
          { x: WIDTH + 18, gapY: 74 + Math.random() * (HEIGHT - 148), passed: false }
        ];
      }

      const birdTop = birdYRef.current - BIRD_SIZE / 2;
      const birdBottom = birdYRef.current + BIRD_SIZE / 2;
      const birdLeft = BIRD_X - BIRD_SIZE / 2;
      const birdRight = BIRD_X + BIRD_SIZE / 2;

      let hit = birdTop < 0 || birdBottom > HEIGHT;

      for (const p of nextPipes) {
        if (!p.passed && p.x + PIPE_WIDTH < BIRD_X) {
          p.passed = true;
          scoreRef.current += 1;
          setScore(scoreRef.current);
          if (scoreRef.current > bestRef.current) {
            bestRef.current = scoreRef.current;
            setBest(bestRef.current);
            storage.set(BEST_KEY, bestRef.current);
          }
        }
        const overlapsX = birdRight > p.x + 2 && birdLeft < p.x + PIPE_WIDTH - 2;
        if (overlapsX) {
          const gapTop = p.gapY - GAP_HEIGHT / 2;
          const gapBottom = p.gapY + GAP_HEIGHT / 2;
          if (birdTop < gapTop || birdBottom > gapBottom) {
            hit = true;
          }
        }
      }

      pipesRef.current = nextPipes;
      setBirdY(birdYRef.current);
      setPipes(nextPipes);

      if (hit) {
        setStatus("over");
        statusRef.current = "over";
        return;
      }

      rafId = window.requestAnimationFrame(step);
    };

    rafId = window.requestAnimationFrame(step);
    return () => window.cancelAnimationFrame(rafId);
  }, [active, status]);

  useEffect(() => {
    if (!active) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === " " || e.key === "ArrowUp" || e.key.toLowerCase() === "w") {
        e.preventDefault();
        startOrFlap();
      }
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [active, startOrFlap]);

  return (
    <div className="flex flex-col items-center gap-2.5">
      <div className="flex w-full max-w-[264px] items-center justify-between gap-2">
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
          aria-label="Reset Flappy"
          className="inline-flex size-8 cursor-pointer items-center justify-center rounded-lg border border-white/[0.12] bg-white/[0.04] text-ink-muted hover:border-green/50 hover:text-green-bright"
        >
          <RotateCcw className="size-3.5" strokeWidth={2.2} aria-hidden="true" />
        </button>
      </div>

      <div
        role="button"
        tabIndex={0}
        aria-label="Flappy game area — tap or press Space to jump"
        onPointerDown={(e) => {
          e.preventDefault();
          startOrFlap();
        }}
        className="relative w-full max-w-[264px] cursor-pointer touch-none overflow-hidden rounded-2xl border border-white/[0.14] bg-gradient-to-b from-[#07130d] via-[#050a08] to-[#08150c] shadow-[inset_0_0_32px_rgba(0,0,0,0.8)] select-none"
        style={{ height: HEIGHT }}
      >
        {/* Pipes */}
        {pipes.map((p, idx) => {
          const topH = Math.max(0, p.gapY - GAP_HEIGHT / 2);
          const bottomTop = p.gapY + GAP_HEIGHT / 2;
          return (
            <div key={idx}>
              <div
                className="absolute rounded-b-lg border border-green/45 bg-gradient-to-b from-green/25 to-green/45"
                style={{ left: p.x, top: 0, width: PIPE_WIDTH, height: topH }}
              />
              <div
                className="absolute rounded-t-lg border border-green/45 bg-gradient-to-t from-green/25 to-green/45"
                style={{
                  left: p.x,
                  top: bottomTop,
                  width: PIPE_WIDTH,
                  height: Math.max(0, HEIGHT - bottomTop)
                }}
              />
            </div>
          );
        })}

        {/* Bird */}
        <div
          className="absolute flex items-center justify-center rounded-md border border-white/40 bg-warning shadow-[0_0_12px_rgba(244,201,107,0.7)]"
          style={{
            left: BIRD_X - BIRD_SIZE / 2,
            top: birdY - BIRD_SIZE / 2,
            width: BIRD_SIZE,
            height: BIRD_SIZE
          }}
        >
          <span className="ml-1.5 size-1.5 rounded-full bg-bg" />
        </div>

        {(status === "ready" || status === "over") && (
          <div className="pointer-events-none absolute inset-0 flex flex-col items-center justify-center gap-2.5 bg-[#050906]/70 backdrop-blur-[2px]">
            <div className="font-mono text-sm font-semibold tracking-[0.12em] text-green-bright uppercase">
              {status === "ready" ? "Flappy Pixel" : `Score · ${score}`}
            </div>
            <div className="inline-flex h-9 items-center gap-1.5 rounded-full bg-green px-5 font-sans text-[12.5px] font-semibold text-bg">
              <Play className="size-3.5" strokeWidth={2.4} aria-hidden="true" />
              <span>{status === "ready" ? "Tap to fly" : "Tap to retry"}</span>
            </div>
            <div className="font-mono text-[10.5px] text-ink-dim">
              Tap, click, or press Space / Up
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
