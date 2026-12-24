import { useState } from "react";
import { RotateCcw } from "lucide-react";
import { storage } from "../../../utils/storage";

type Choice = "rock" | "paper" | "scissors";
type Outcome = "win" | "lose" | "draw";

const OPTIONS: Array<{ id: Choice; label: string; symbol: string }> = [
  { id: "rock", label: "Rock", symbol: "✊" },
  { id: "paper", label: "Paper", symbol: "✋" },
  { id: "scissors", label: "Scissors", symbol: "✌️" }
];

const BEST_KEY = "ikg_os_rps_best_streak";

function decide(player: Choice, cpu: Choice): Outcome {
  if (player === cpu) return "draw";
  if (
    (player === "rock" && cpu === "scissors") ||
    (player === "paper" && cpu === "rock") ||
    (player === "scissors" && cpu === "paper")
  ) {
    return "win";
  }
  return "lose";
}

export function RpsGame() {
  const [playerChoice, setPlayerChoice] = useState<Choice | null>(null);
  const [cpuChoice, setCpuChoice] = useState<Choice | null>(null);
  const [outcome, setOutcome] = useState<Outcome | null>(null);
  const [score, setScore] = useState({ win: 0, lose: 0, draw: 0 });
  const [streak, setStreak] = useState(0);
  const [bestStreak, setBestStreak] = useState<number>(() => storage.get<number>(BEST_KEY, 0));

  const play = (choice: Choice) => {
    const cpu = OPTIONS[Math.floor(Math.random() * OPTIONS.length)].id;
    const result = decide(choice, cpu);
    setPlayerChoice(choice);
    setCpuChoice(cpu);
    setOutcome(result);
    setScore((prev) => ({ ...prev, [result]: prev[result] + 1 }));

    if (result === "win") {
      const nextStreak = streak + 1;
      setStreak(nextStreak);
      if (nextStreak > bestStreak) {
        setBestStreak(nextStreak);
        storage.set(BEST_KEY, nextStreak);
      }
    } else if (result === "lose") {
      setStreak(0);
    }
  };

  const reset = () => {
    setPlayerChoice(null);
    setCpuChoice(null);
    setOutcome(null);
    setScore({ win: 0, lose: 0, draw: 0 });
    setStreak(0);
  };

  const findOption = (id: Choice | null) => OPTIONS.find((o) => o.id === id);

  return (
    <div className="flex flex-col items-center gap-3.5 py-1">
      <div className="grid w-full max-w-[272px] grid-cols-3 gap-1.5 text-center font-mono text-[10.5px]">
        <div className="rounded-xl border border-white/[0.09] bg-white/[0.03] py-1.5">
          <div className="text-green-bright">Wins</div>
          <div className="mt-0.5 text-base font-semibold text-ink tabular-nums">{score.win}</div>
        </div>
        <div className="rounded-xl border border-white/[0.09] bg-white/[0.03] py-1.5">
          <div className="text-ink-dim">Streak</div>
          <div className="mt-0.5 text-base font-semibold text-warning tabular-nums">
            {streak}
            <span className="ml-1 text-[9.5px] text-ink-dim">/ {bestStreak}</span>
          </div>
        </div>
        <div className="rounded-xl border border-white/[0.09] bg-white/[0.03] py-1.5">
          <div className="text-error">Losses</div>
          <div className="mt-0.5 text-base font-semibold text-ink tabular-nums">{score.lose}</div>
        </div>
      </div>

      <div className="flex w-full max-w-[272px] items-center justify-around rounded-2xl border border-white/[0.12] bg-[#060b07] px-3 py-4">
        <div className="flex flex-col items-center gap-1">
          <span className="text-3xl">{findOption(playerChoice)?.symbol ?? "❔"}</span>
          <span className="font-mono text-[10px] text-ink-dim uppercase">You</span>
        </div>
        <span className="font-mono text-xs text-ink-dim">VS</span>
        <div className="flex flex-col items-center gap-1">
          <span className="text-3xl">{findOption(cpuChoice)?.symbol ?? "❔"}</span>
          <span className="font-mono text-[10px] text-ink-dim uppercase">CPU</span>
        </div>
      </div>

      <div className="h-5 font-mono text-xs font-semibold">
        {outcome === "win" && <span className="text-green-bright">You win this round!</span>}
        {outcome === "lose" && <span className="text-error">CPU takes this round.</span>}
        {outcome === "draw" && <span className="text-warning">Draw — go again!</span>}
        {!outcome && <span className="text-[11px] font-normal text-ink-dim">Pick your move</span>}
      </div>

      <div className="grid w-full max-w-[272px] grid-cols-3 gap-2">
        {OPTIONS.map((opt) => (
          <button
            key={opt.id}
            type="button"
            onClick={() => play(opt.id)}
            className="flex cursor-pointer flex-col items-center gap-1 rounded-xl border border-white/[0.12] bg-white/[0.04] py-3 transition-all duration-150 hover:border-green/50 hover:bg-green/10 active:scale-95"
          >
            <span className="text-2xl">{opt.symbol}</span>
            <span className="font-mono text-[10.5px] text-ink">{opt.label}</span>
          </button>
        ))}
      </div>

      <button
        type="button"
        onClick={reset}
        className="inline-flex h-8 cursor-pointer items-center gap-1.5 rounded-full border border-white/[0.12] bg-white/[0.04] px-3.5 font-mono text-[11px] text-ink-muted hover:border-green/50 hover:text-green-bright"
      >
        <RotateCcw className="size-3" strokeWidth={2.2} aria-hidden="true" />
        <span>Reset score</span>
      </button>
    </div>
  );
}
