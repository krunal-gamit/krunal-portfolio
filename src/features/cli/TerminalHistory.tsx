export function TerminalHistory({
  history
}: {
  history: Array<{
    id: string;
    command: string;
    output: React.ReactNode | null;
    timestamp: number;
  }>;
}) {
  return (
    <div
      className="mb-4"
      role="log"
      aria-live="polite"
      aria-relevant="additions text"
      aria-label="Terminal output"
    >
      {history.length === 0 ? (
        <div className="mb-3 font-mono text-[12px] text-ink-dim/75">
          [*] Session ready — no commands executed yet.
        </div>
      ) : (
        history.map((entry) => (
          <div key={entry.id} className="mb-5 font-mono text-[13px] leading-[1.6] text-ink md:text-[13.5px]">
            {entry.command && (
              <div className="mb-1.5">
                <div className="select-none">
                  <span className="text-green-muted">┌──(</span>
                  <span className="font-semibold text-green">guest@krunal_os</span>
                  <span className="text-green-muted">)-[</span>
                  <span className="font-semibold text-green-bright">~</span>
                  <span className="text-green-muted">]</span>
                </div>
                <div className="flex items-baseline gap-2">
                  <span className="shrink-0 whitespace-nowrap select-none">
                    <span className="text-green-muted">└─</span>
                    <span className="font-semibold text-green">$</span>
                  </span>
                  <span className="break-all text-ink">{entry.command}</span>
                </div>
              </div>
            )}
            {entry.output !== null && entry.output !== undefined && (
              <div className="ml-1 border-l border-green-muted/50 pl-3.5 whitespace-pre-wrap text-ink">
                {entry.output}
              </div>
            )}
          </div>
        ))
      )}
    </div>
  );
}
