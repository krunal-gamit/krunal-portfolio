import { useEffect, useState } from "react";

const SPINNER_FRAMES = ["⠋", "⠙", "⠹", "⠸", "⠼", "⠴", "⠦", "⠧", "⠇", "⠏"] as const;

export function CommandLoader({ command }: { command: string }) {
  const [frameIndex, setFrameIndex] = useState(0);

  useEffect(() => {
    const id = window.setInterval(() => {
      setFrameIndex((prev) => (prev + 1) % SPINNER_FRAMES.length);
    }, 65);
    return () => window.clearInterval(id);
  }, []);

  return (
    <div
      className="flex items-center gap-2 font-mono text-[12.5px] text-green-bright"
      role="status"
      aria-live="polite"
    >
      <span className="inline-block w-[1.2ch] text-green" aria-hidden="true">
        {SPINNER_FRAMES[frameIndex]}
      </span>
      <span className="text-ink-muted">
        <span className="text-warning">[*]</span> Executing{" "}
        <span className="text-green-bright">{command}</span>...
      </span>
    </div>
  );
}
