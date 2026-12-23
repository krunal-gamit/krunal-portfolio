import { useEffect, useRef, useState, type RefObject } from "react";
import { completableCommands } from "./commandRegistry";

interface TerminalPromptProps {
  ref?: RefObject<HTMLTextAreaElement | null>;
  input: string;
  setInput: (v: string) => void;
  submitCommand: (v: string) => void;
  handleKeyDown: (e: React.KeyboardEvent<HTMLTextAreaElement>) => void;
  ready: boolean;
}

export function TerminalPrompt({
  ref,
  input,
  setInput,
  submitCommand,
  handleKeyDown,
  ready
}: TerminalPromptProps) {
  const internalRef = useRef<HTMLTextAreaElement>(null);
  const inputRef = ref ?? internalRef;
  const [isFocused, setIsFocused] = useState(false);

  useEffect(() => {
    if (!ready) return;
    const finePointer = window.matchMedia("(pointer: fine)").matches;
    const desktop = window.matchMedia("(min-width: 768px)").matches;
    if (finePointer && desktop) {
      inputRef.current?.focus({ preventScroll: true });
    }
  }, [ready, inputRef]);

  const hasLeadingSpace = /^\s/.test(input);
  const query = input.toLowerCase();
  const match =
    !hasLeadingSpace && query.length > 0 && !query.endsWith(" ")
      ? completableCommands.find((cmd) => cmd.startsWith(query) && cmd !== query)
      : undefined;
  const ghostSuffix = match ? match.slice(query.length) : "";

  return (
    <div className="font-mono text-[13px] leading-[1.55] md:text-[13.5px]">
      {/* Authentic 2-line Kali Linux prompt header */}
      <div className="select-none">
        <span className="text-green-muted">┌──(</span>
        <span className="font-semibold text-green">guest@ikg_os</span>
        <span className="text-green-muted">)-[</span>
        <span className="font-semibold text-green-bright">~</span>
        <span className="text-green-muted">]</span>
      </div>

      {/* Prompt input line */}
      <div className="flex items-start gap-2">
        <span className="shrink-0 whitespace-nowrap select-none">
          <span className="text-green-muted">└─</span>
          <span className="font-semibold text-green">$</span>
        </span>
        <div className="relative min-h-[1.55em] min-w-[2ch] flex-1">
          <div
            className="pointer-events-none break-all whitespace-pre-wrap text-ink"
            aria-hidden="true"
          >
            <span>{input}</span>
            <span
              className={
                isFocused
                  ? "ml-px inline-block h-[1.15em] w-[0.58em] translate-y-[0.18em] bg-green align-baseline animate-blink motion-reduce:animate-none"
                  : "ml-px inline-block h-[1.15em] w-[0.58em] translate-y-[0.18em] border border-green/75 bg-transparent align-baseline"
              }
            />
            {ghostSuffix && isFocused ? (
              <span className="text-ink-dim/45">{ghostSuffix}</span>
            ) : null}
          </div>
          <textarea
            ref={inputRef}
            className="absolute inset-0 h-full w-full resize-none overflow-hidden border-none bg-transparent font-mono text-transparent caret-transparent outline-none selection:bg-green/30"
            value={input}
            onChange={(e) => {
              const next = e.target.value;
              if (next.includes("\n")) {
                const command = next.replace(/[\r\n]+/g, " ").trim();
                setInput("");
                if (command) submitCommand(command);
                return;
              }
              setInput(next);
            }}
            onKeyDown={handleKeyDown}
            onFocus={() => setIsFocused(true)}
            onBlur={() => setIsFocused(false)}
            spellCheck={false}
            autoComplete="off"
            autoCorrect="off"
            autoCapitalize="none"
            enterKeyHint="go"
            rows={1}
            aria-label="Terminal command input"
          />
        </div>
      </div>
    </div>
  );
}
