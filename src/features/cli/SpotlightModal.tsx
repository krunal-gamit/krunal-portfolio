import { useEffect, useMemo, useRef, useState } from "react";
import {
  ArrowRight,
  Copy,
  FolderOpen,
  LayoutGrid,
  Search,
  Terminal as TerminalIcon
} from "lucide-react";
import type { Profile } from "../../types/portfolio";
import { useToast } from "../../app/AppProvider";
import { copyTextToClipboard } from "../../utils/clipboard";
import { buildFinderFolders, type FinderFolderId } from "./finderData";

interface SpotlightAction {
  id: string;
  group: "Commands" | "Finder" | "Actions";
  title: string;
  subtitle: string;
  icon: "terminal" | "finder" | "gui" | "copy" | "link";
  run: () => void;
}

interface SpotlightModalProps {
  profile: Profile;
  onClose: () => void;
  onRunCommand: (cmd: string) => void;
  onOpenFinder: (folder: FinderFolderId, selectedId?: string | null) => void;
  onOpenGui: () => void;
  onNewSession: () => void;
}

const SPOTLIGHT_COMMANDS = [
  { cmd: "whoami", desc: "Display professional identity" },
  { cmd: "about", desc: "Read developer bio" },
  { cmd: "experience", desc: "View work history" },
  { cmd: "skills", desc: "Explore technical stack" },
  { cmd: "projects", desc: "Browse projects directory" },
  { cmd: "education", desc: "View academic background" },
  { cmd: "certifications", desc: "View certifications" },
  { cmd: "community", desc: "View community work" },
  { cmd: "contact", desc: "Display contact options" },
  { cmd: "socials", desc: "Open GitHub & Instagram links" },
  { cmd: "ls", desc: "List virtual portfolio files" },
  { cmd: "cat about.md", desc: "Print about.md contents" },
  { cmd: "cat whoami.json", desc: "Print identity JSON" },
  { cmd: "guitar", desc: "Show guitar chord Easter egg" },
  { cmd: "help", desc: "Show full command directory" }
] as const;

export function SpotlightModal({
  profile,
  onClose,
  onRunCommand,
  onOpenFinder,
  onOpenGui,
  onNewSession
}: SpotlightModalProps) {
  const { addToast } = useToast();
  const [query, setQuery] = useState("");
  const [activeIndex, setActiveIndex] = useState(0);
  const inputRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    const id = window.requestAnimationFrame(() => inputRef.current?.focus());
    return () => window.cancelAnimationFrame(id);
  }, []);

  const allActions = useMemo<SpotlightAction[]>(() => {
    const folders = buildFinderFolders(profile);
    const list: SpotlightAction[] = [
      {
        id: "act-gui",
        group: "Actions",
        title: "Open Graphical Portfolio (GUI)",
        subtitle: "Switch from KRUNAL_OS to the modern web portfolio",
        icon: "gui",
        run: onOpenGui
      },
      {
        id: "act-finder",
        group: "Actions",
        title: "Open Finder",
        subtitle: "Browse portfolio files & Quick Look previews",
        icon: "finder",
        run: () => onOpenFinder("home", null)
      },
      {
        id: "act-new-session",
        group: "Actions",
        title: "New Terminal Session",
        subtitle: "Clear output and start fresh in KRUNAL_OS",
        icon: "terminal",
        run: onNewSession
      },
      {
        id: "act-copy-email",
        group: "Actions",
        title: "Copy Email Address",
        subtitle: profile.email,
        icon: "copy",
        run: () => {
          void copyTextToClipboard(profile.email).then((ok) =>
            addToast(
              ok ? "Email copied to clipboard" : "Could not copy email.",
              ok ? "success" : "error"
            )
          );
        }
      }
    ];

    if (profile.githubUrl) {
      list.push({
        id: "act-github",
        group: "Actions",
        title: "Open GitHub (@krunal-gamit)",
        subtitle: profile.githubUrl,
        icon: "link",
        run: () => window.open(profile.githubUrl, "_blank", "noopener,noreferrer")
      });
    }
    if (profile.instagramUrl) {
      list.push({
        id: "act-instagram",
        group: "Actions",
        title: "Open Instagram (@krunalgamitt)",
        subtitle: profile.instagramUrl,
        icon: "link",
        run: () => window.open(profile.instagramUrl, "_blank", "noopener,noreferrer")
      });
    }

    SPOTLIGHT_COMMANDS.forEach((c) => {
      list.push({
        id: `cmd-${c.cmd}`,
        group: "Commands",
        title: c.cmd,
        subtitle: c.desc,
        icon: "terminal",
        run: () => onRunCommand(c.cmd)
      });
    });

    Object.values(folders)
      .filter((f) => f.id !== "home")
      .forEach((folder) => {
        folder.items.forEach((item) => {
          list.push({
            id: `file-${item.id}`,
            group: "Finder",
            title: item.name,
            subtitle: `${folder.label} · ${item.meta}`,
            icon: "finder",
            run: () => onOpenFinder(folder.id, item.id)
          });
        });
      });

    return list;
  }, [profile, onOpenGui, onOpenFinder, onNewSession, onRunCommand, addToast]);

  const trimmed = query.trim().toLowerCase();
  const filtered = useMemo(() => {
    if (!trimmed) return allActions.slice(0, 10);
    return allActions
      .filter(
        (a) =>
          a.title.toLowerCase().includes(trimmed) ||
          a.subtitle.toLowerCase().includes(trimmed) ||
          a.group.toLowerCase().includes(trimmed)
      )
      .slice(0, 12);
  }, [allActions, trimmed]);

  const clampedIndex = filtered.length > 0 ? Math.min(activeIndex, filtered.length - 1) : 0;

  const execute = (action: SpotlightAction | undefined) => {
    if (!action) return;
    onClose();
    action.run();
  };

  const handleKeyDown = (e: React.KeyboardEvent<HTMLInputElement>) => {
    if (e.key === "Escape") {
      e.preventDefault();
      onClose();
      return;
    }
    if (e.key === "ArrowDown") {
      e.preventDefault();
      setActiveIndex((prev) => (filtered.length > 0 ? (prev + 1) % filtered.length : 0));
      return;
    }
    if (e.key === "ArrowUp") {
      e.preventDefault();
      setActiveIndex((prev) =>
        filtered.length > 0 ? (prev - 1 + filtered.length) % filtered.length : 0
      );
      return;
    }
    if (e.key === "Enter") {
      e.preventDefault();
      execute(filtered[clampedIndex]);
    }
  };

  return (
    <div
      className="fixed inset-0 z-[120] flex items-start justify-center bg-black/45 px-4 pt-[12vh] backdrop-blur-sm"
      onMouseDown={(e) => {
        if (e.target === e.currentTarget) onClose();
      }}
    >
      <div
        role="dialog"
        aria-modal="true"
        aria-label="Spotlight Search"
        className="animate-mac-open w-full max-w-[600px] overflow-hidden rounded-[22px] border border-white/[0.18] bg-[#0b120e]/92 font-sans text-ink shadow-[0_32px_90px_rgba(0,0,0,0.8),inset_0_1px_0_rgba(255,255,255,0.2)] backdrop-blur-2xl backdrop-saturate-150 motion-reduce:animate-none"
      >
        {/* Search input bar */}
        <div className="flex items-center gap-3 border-b border-white/[0.1] px-4 py-3.5">
          <Search className="size-5 shrink-0 text-green/90" strokeWidth={2} aria-hidden="true" />
          <input
            ref={inputRef}
            type="text"
            value={query}
            onChange={(e) => {
              setQuery(e.target.value);
              setActiveIndex(0);
            }}
            onKeyDown={handleKeyDown}
            placeholder="Spotlight Search — commands, files, actions..."
            aria-label="Spotlight Search"
            className="w-full bg-transparent text-[16px] text-ink placeholder:text-ink-dim focus:outline-none"
          />
          <kbd className="hidden shrink-0 rounded-md border border-white/15 bg-white/[0.06] px-1.5 py-0.5 font-mono text-[10.5px] text-ink-dim sm:inline">
            ESC
          </kbd>
        </div>

        {/* Results */}
        <div className="no-scrollbar max-h-[52vh] overflow-y-auto p-2">
          {filtered.length === 0 ? (
            <div className="py-10 text-center text-[13px] text-ink-dim">
              No results for “{query.trim()}”.
            </div>
          ) : (
            <ul role="listbox" aria-label="Spotlight results" className="space-y-0.5">
              {filtered.map((action, idx) => {
                const isActive = idx === clampedIndex;
                return (
                  <li key={action.id} role="option" aria-selected={isActive}>
                    <button
                      type="button"
                      onMouseEnter={() => setActiveIndex(idx)}
                      onClick={() => execute(action)}
                      className={`flex w-full cursor-pointer items-center gap-3 rounded-xl px-3 py-2.5 text-left transition-colors ${
                        isActive
                          ? "bg-green/15 text-ink"
                          : "text-ink/85 hover:bg-white/[0.06]"
                      }`}
                    >
                      <span
                        className={`flex size-8 shrink-0 items-center justify-center rounded-lg border ${
                          isActive
                            ? "border-green/45 bg-green/15 text-green-bright"
                            : "border-white/12 bg-white/[0.05] text-ink-muted"
                        }`}
                      >
                        {action.icon === "terminal" && <TerminalIcon className="size-4" strokeWidth={1.9} />}
                        {action.icon === "finder" && <FolderOpen className="size-4" strokeWidth={1.9} />}
                        {action.icon === "gui" && <LayoutGrid className="size-4" strokeWidth={1.9} />}
                        {action.icon === "copy" && <Copy className="size-4" strokeWidth={1.9} />}
                        {action.icon === "link" && <ArrowRight className="size-4" strokeWidth={1.9} />}
                      </span>
                      <div className="min-w-0 flex-1">
                        <div className="truncate text-[13px] font-medium text-ink">
                          {action.title}
                        </div>
                        <div className="truncate text-[11px] text-ink-dim">
                          {action.subtitle}
                        </div>
                      </div>
                      <span className="shrink-0 rounded-md border border-white/10 bg-white/[0.04] px-1.5 py-0.5 font-mono text-[10px] text-ink-dim">
                        {action.group}
                      </span>
                    </button>
                  </li>
                );
              })}
            </ul>
          )}
        </div>

        {/* Footer hint */}
        <div className="flex items-center justify-between border-t border-white/[0.08] bg-black/25 px-4 py-2 font-mono text-[10.5px] text-ink-dim">
          <span>↑↓ navigate · Enter run</span>
          <span>⌘K / Ctrl+K</span>
        </div>
      </div>
    </div>
  );
}
