import { useApp } from "../../app/AppProvider";

const suggestions = [
  { id: "01", cmd: "whoami", label: "About me" },
  { id: "02", cmd: "experience", label: "Work history" },
  { id: "03", cmd: "skills", label: "Tech stack" },
  { id: "04", cmd: "projects", label: "Selected work" },
  { id: "05", cmd: "contact", label: "Get in touch" },
  { id: "06", cmd: "help", label: "All commands" }
];

export function CommandSuggestions({
  onRunCommand
}: {
  onRunCommand: (cmd: string) => void;
}) {
  const { setMode } = useApp();

  const itemClass =
    "group flex min-h-11 w-full cursor-pointer items-center gap-2 rounded-md border border-white/[0.08] bg-white/[0.025] px-3 py-1.5 text-left font-mono text-[12px] transition-all duration-150 hover:border-green/50 hover:bg-green/10 md:min-h-8";

  return (
    <div className="mb-4 w-full">
      <div className="mb-2 flex items-center gap-1.5 font-mono text-[12px] text-green-muted select-none">
        <span className="shrink-0 whitespace-nowrap">
          ┌──[ <span className="text-green-bright">MODULES</span> ]
        </span>
        <span className="h-px flex-1 bg-green-muted/45" aria-hidden="true" />
      </div>
      <div className="grid grid-cols-1 gap-1.5 border-l border-green-muted/60 pl-3 xs:grid-cols-2 desktop:grid-cols-3">
        {suggestions.map((s) => (
          <button
            key={s.cmd}
            type="button"
            className={itemClass}
            onClick={() => onRunCommand(s.cmd)}
            aria-label={`Run ${s.cmd} command`}
          >
            <span className="shrink-0 text-green/70 tabular-nums">[{s.id}]</span>
            <span className="shrink-0 font-semibold text-green group-hover:text-green-bright">
              {s.cmd}
            </span>
            <span className="truncate text-ink-dim">:: {s.label}</span>
          </button>
        ))}
        <button
          type="button"
          className={`${itemClass} xs:col-span-2 desktop:col-span-3`}
          onClick={() => setMode("gui")}
          aria-label="Switch to GUI portfolio"
        >
          <span className="shrink-0 text-warning/80 tabular-nums">[00]</span>
          <span className="shrink-0 font-semibold text-warning group-hover:text-green-bright">
            gui
          </span>
          <span className="truncate text-ink-dim">:: Launch GUI view</span>
        </button>
      </div>
      <div className="mt-2 font-mono text-[12px] text-green-muted select-none">
        └─<span className="ml-1 text-ink-dim">Select a module or type a command below</span>
      </div>
    </div>
  );
}
