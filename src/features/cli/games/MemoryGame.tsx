import { useCallback, useEffect, useRef, useState } from "react";
import {
  Code2,
  Coffee,
  Compass,
  Cpu,
  Gift,
  Guitar,
  RotateCcw,
  Sparkles,
  Terminal as TerminalIcon
} from "lucide-react";
import { storage } from "../../../utils/storage";

interface MemoryCard {
  id: number;
  pairId: string;
  flipped: boolean;
  matched: boolean;
}

const PAIR_IDS = [
  "terminal",
  "code",
  "cpu",
  "guitar",
  "coffee",
  "sparkles",
  "compass",
  "gift"
] as const;

const BEST_KEY = "ikg_os_memory_best";

function PairIcon({ id }: { id: string }) {
  switch (id) {
    case "terminal":
      return <TerminalIcon className="size-6 text-green-bright" strokeWidth={1.85} aria-hidden="true" />;
    case "code":
      return <Code2 className="size-6 text-green" strokeWidth={1.85} aria-hidden="true" />;
    case "cpu":
      return <Cpu className="size-6 text-ink" strokeWidth={1.85} aria-hidden="true" />;
    case "guitar":
      return <Guitar className="size-6 text-warning" strokeWidth={1.85} aria-hidden="true" />;
    case "coffee":
      return <Coffee className="size-6 text-ink-muted" strokeWidth={1.85} aria-hidden="true" />;
    case "sparkles":
      return <Sparkles className="size-6 text-green-bright" strokeWidth={1.85} aria-hidden="true" />;
    case "compass":
      return <Compass className="size-6 text-green" strokeWidth={1.85} aria-hidden="true" />;
    default:
      return <Gift className="size-6 text-warning" strokeWidth={1.85} aria-hidden="true" />;
  }
}

function buildDeck(): MemoryCard[] {
  const raw = [...PAIR_IDS, ...PAIR_IDS].map((pairId, idx) => ({
    id: idx,
    pairId,
    flipped: false,
    matched: false
  }));
  for (let i = raw.length - 1; i > 0; i -= 1) {
    const j = Math.floor(Math.random() * (i + 1));
    [raw[i], raw[j]] = [raw[j], raw[i]];
  }
  return raw;
}

export function MemoryGame() {
  const [deck, setDeck] = useState<MemoryCard[]>(buildDeck);
  const [flippedIds, setFlippedIds] = useState<number[]>([]);
  const [moves, setMoves] = useState(0);
  const [bestMoves, setBestMoves] = useState<number | null>(() =>
    storage.get<number | null>(BEST_KEY, null)
  );
  const [locked, setLocked] = useState(false);
  const timerRef = useRef<number | null>(null);

  useEffect(() => {
    return () => {
      if (timerRef.current !== null) window.clearTimeout(timerRef.current);
    };
  }, []);

  const reset = useCallback(() => {
    if (timerRef.current !== null) {
      window.clearTimeout(timerRef.current);
      timerRef.current = null;
    }
    setDeck(buildDeck());
    setFlippedIds([]);
    setMoves(0);
    setLocked(false);
  }, []);

  const allMatched = deck.every((card) => card.matched);

  const handleFlip = (id: number) => {
    if (locked || flippedIds.includes(id)) return;
    const target = deck.find((c) => c.id === id);
    if (!target || target.matched) return;

    const nextFlipped = [...flippedIds, id];
    setDeck((prev) => prev.map((c) => (c.id === id ? { ...c, flipped: true } : c)));
    setFlippedIds(nextFlipped);

    if (nextFlipped.length < 2) return;

    const [firstId, secondId] = nextFlipped;
    const first = deck.find((c) => c.id === firstId);
    const second = deck.find((c) => c.id === secondId);
    const nextMoves = moves + 1;
    setMoves(nextMoves);
    setLocked(true);

    if (first && second && first.pairId === second.pairId) {
      const updated = deck.map((c) =>
        c.id === firstId || c.id === secondId ? { ...c, flipped: true, matched: true } : c
      );
      setDeck(updated);
      setFlippedIds([]);
      setLocked(false);

      if (updated.every((c) => c.matched)) {
        if (bestMoves === null || nextMoves < bestMoves) {
          setBestMoves(nextMoves);
          storage.set(BEST_KEY, nextMoves);
        }
      }
      return;
    }

    timerRef.current = window.setTimeout(() => {
      setDeck((prev) =>
        prev.map((c) =>
          c.id === firstId || c.id === secondId ? { ...c, flipped: false } : c
        )
      );
      setFlippedIds([]);
      setLocked(false);
      timerRef.current = null;
    }, 620);
  };

  return (
    <div className="flex flex-col items-center gap-2.5">
      <div className="flex w-full max-w-[264px] items-center justify-between gap-2">
        <div className="flex items-center gap-2 font-mono text-[12px]">
          <span className="rounded-lg border border-white/[0.1] bg-white/[0.04] px-2.5 py-1 text-ink-muted tabular-nums">
            MOVES <strong className="text-green-bright">{moves}</strong>
          </span>
          <span className="rounded-lg border border-white/[0.1] bg-white/[0.04] px-2.5 py-1 text-ink-muted tabular-nums">
            BEST <strong className="text-ink">{bestMoves ?? "—"}</strong>
          </span>
        </div>

        <button
          type="button"
          onClick={reset}
          aria-label="Restart Memory Match"
          className="inline-flex h-8 cursor-pointer items-center gap-1.5 rounded-lg border border-white/[0.12] bg-white/[0.04] px-2.5 font-mono text-[11px] text-ink-muted transition-colors hover:border-green/50 hover:text-green-bright"
        >
          <RotateCcw className="size-3" strokeWidth={2.2} aria-hidden="true" />
          <span>New</span>
        </button>
      </div>

      <div className="relative aspect-square w-full max-w-[264px] shrink-0 rounded-2xl border border-white/[0.14] bg-[#060b07] p-2">
        <div className="grid h-full w-full grid-cols-4 grid-rows-4 gap-1.5" role="grid" aria-label="Memory Match cards">
          {deck.map((card) => {
            const revealed = card.flipped || card.matched;
            return (
              <button
                key={card.id}
                type="button"
                onClick={() => handleFlip(card.id)}
                disabled={revealed || locked}
                aria-label={revealed ? `Matched ${card.pairId}` : "Hidden card"}
                className={`flex min-h-0 min-w-0 cursor-pointer items-center justify-center overflow-hidden rounded-xl border leading-none transition-all duration-150 disabled:cursor-default ${
                  card.matched
                    ? "border-green/45 bg-green/12"
                    : revealed
                      ? "border-white/[0.22] bg-white/[0.08]"
                      : "border-white/[0.1] bg-gradient-to-br from-white/[0.06] to-white/[0.02] hover:border-green/45 hover:bg-green/[0.08]"
                }`}
              >
                {revealed ? (
                  <PairIcon id={card.pairId} />
                ) : (
                  <span className="font-pixel text-lg text-green/45">iKG</span>
                )}
              </button>
            );
          })}
        </div>

        {allMatched && (
          <div className="absolute inset-0 flex flex-col items-center justify-center gap-3 rounded-2xl bg-[#050906]/82 backdrop-blur-[2px]">
            <div className="font-mono text-sm font-semibold tracking-[0.12em] text-green-bright uppercase">
              Cleared in {moves} moves!
            </div>
            <button
              type="button"
              onClick={reset}
              className="inline-flex h-9 cursor-pointer items-center rounded-full bg-green px-5 font-sans text-[12.5px] font-semibold text-bg hover:bg-green-bright"
            >
              Play Again
            </button>
          </div>
        )}
      </div>

      <div className="font-mono text-[11px] text-ink-dim">
        Match all 8 pairs in the fewest moves
      </div>
    </div>
  );
}
