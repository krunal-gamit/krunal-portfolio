import { useEffect, useMemo, useState } from "react";
import {
  Award,
  Briefcase,
  ChevronLeft,
  ChevronRight,
  Code2,
  Copy,
  ExternalLink,
  FileCode2,
  FileText,
  Folder,
  FolderGit2,
  GraduationCap,
  HeartHandshake,
  Home,
  LayoutGrid,
  List,
  Mail,
  Maximize2,
  Minimize2,
  Minus,
  Search,
  Terminal as TerminalIcon,
  User,
  X
} from "lucide-react";
import type { Profile } from "../../types/portfolio";
import { useToast } from "../../app/AppProvider";
import { copyTextToClipboard } from "../../utils/clipboard";
import {
  buildFinderFolders,
  SIDEBAR_FOLDERS,
  type FinderFolderId,
  type FinderItem,
  type FinderItemKind
} from "./finderData";

interface FinderWindowProps {
  windowRef?: React.RefObject<HTMLDivElement | null>;
  profile: Profile;
  folderId: FinderFolderId;
  selectedItemId: string | null;
  isMaximized: boolean;
  isFocused: boolean;
  animClass: string;
  isAnimating: boolean;
  isInteractive: boolean;
  dragStyle?: React.CSSProperties;
  dragHandleProps?: { onPointerDown: (e: React.PointerEvent<HTMLElement>) => void };
  onFocus: () => void;
  onClose: () => void;
  onMinimize: () => void;
  onToggleMaximize: () => void;
  onNavigate: (folderId: FinderFolderId, selectedId?: string | null) => void;
  onSelectItem: (itemId: string | null) => void;
  onOpenGui: () => void;
  onOpenInTerminal: (cmd?: string) => void;
}

function FolderGlyph({ id, className }: { id: FinderFolderId; className?: string }) {
  switch (id) {
    case "home":
      return <Home className={className} strokeWidth={1.85} aria-hidden="true" />;
    case "profile":
      return <User className={className} strokeWidth={1.85} aria-hidden="true" />;
    case "experience":
      return <Briefcase className={className} strokeWidth={1.85} aria-hidden="true" />;
    case "skills":
      return <Code2 className={className} strokeWidth={1.85} aria-hidden="true" />;
    case "projects":
      return <FolderGit2 className={className} strokeWidth={1.85} aria-hidden="true" />;
    case "education":
      return <GraduationCap className={className} strokeWidth={1.85} aria-hidden="true" />;
    case "certifications":
      return <Award className={className} strokeWidth={1.85} aria-hidden="true" />;
    case "community":
      return <HeartHandshake className={className} strokeWidth={1.85} aria-hidden="true" />;
  }
}

function ItemGlyph({ kind, size = "md" }: { kind: FinderItemKind; size?: "sm" | "md" | "lg" }) {
  const iconSize = size === "sm" ? "size-4" : size === "lg" ? "size-8" : "size-6";
  const boxSize =
    size === "sm" ? "size-6 rounded-md" : size === "lg" ? "size-14 rounded-2xl" : "size-12 rounded-xl";

  if (kind === "folder") {
    return (
      <span
        className={`flex shrink-0 items-center justify-center border border-green/35 bg-gradient-to-b from-[#2f6e50]/90 to-[#183d2e]/95 text-green-bright shadow-[inset_0_1px_0_rgba(255,255,255,0.22)] ${boxSize}`}
      >
        <Folder className={`${iconSize} fill-green-bright/20`} strokeWidth={1.7} aria-hidden="true" />
      </span>
    );
  }
  if (kind === "json" || kind === "skills") {
    return (
      <span
        className={`flex shrink-0 items-center justify-center border border-white/18 bg-white/[0.08] text-green-bright shadow-[inset_0_1px_0_rgba(255,255,255,0.18)] ${boxSize}`}
      >
        <FileCode2 className={iconSize} strokeWidth={1.7} aria-hidden="true" />
      </span>
    );
  }
  if (kind === "contact") {
    return (
      <span
        className={`flex shrink-0 items-center justify-center border border-green/40 bg-green/12 text-green shadow-[inset_0_1px_0_rgba(255,255,255,0.16)] ${boxSize}`}
      >
        <Mail className={iconSize} strokeWidth={1.7} aria-hidden="true" />
      </span>
    );
  }
  if (kind === "cert") {
    return (
      <span
        className={`flex shrink-0 items-center justify-center border border-warning/35 bg-warning/10 text-warning shadow-[inset_0_1px_0_rgba(255,255,255,0.16)] ${boxSize}`}
      >
        <Award className={iconSize} strokeWidth={1.7} aria-hidden="true" />
      </span>
    );
  }
  if (kind === "project") {
    return (
      <span
        className={`flex shrink-0 items-center justify-center border border-green/35 bg-gradient-to-br from-[#1d5438]/90 to-[#0e2a2c]/90 text-green-bright shadow-[inset_0_1px_0_rgba(255,255,255,0.2)] ${boxSize}`}
      >
        <FolderGit2 className={iconSize} strokeWidth={1.7} aria-hidden="true" />
      </span>
    );
  }
  return (
    <span
      className={`flex shrink-0 items-center justify-center border border-white/18 bg-white/[0.08] text-ink/90 shadow-[inset_0_1px_0_rgba(255,255,255,0.18)] ${boxSize}`}
    >
      <FileText className={iconSize} strokeWidth={1.7} aria-hidden="true" />
    </span>
  );
}

export function FinderWindow({
  windowRef,
  profile,
  folderId,
  selectedItemId,
  isMaximized,
  isFocused,
  animClass,
  isAnimating,
  isInteractive,
  dragStyle,
  dragHandleProps,
  onFocus,
  onClose,
  onMinimize,
  onToggleMaximize,
  onNavigate,
  onSelectItem,
  onOpenGui,
  onOpenInTerminal
}: FinderWindowProps) {
  const { addToast } = useToast();
  const [viewMode, setViewMode] = useState<"grid" | "list">("grid");
  const [query, setQuery] = useState("");
  const [showHidden, setShowHidden] = useState(false);
  const [navStack, setNavStack] = useState<FinderFolderId[]>([folderId]);
  const [navIndex, setNavIndex] = useState(0);

  useEffect(() => {
    if (!isFocused) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if ((e.metaKey || e.ctrlKey) && e.shiftKey && (e.key === "." || e.key === ">")) {
        e.preventDefault();
        setShowHidden((prev) => !prev);
      }
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [isFocused]);

  const folders = useMemo(() => buildFinderFolders(profile), [profile]);
  const activeFolder = folders[folderId];

  const allFiles = useMemo(
    () =>
      Object.values(folders)
        .filter((f) => f.id !== "home")
        .flatMap((f) => f.items),
    [folders]
  );

  const trimmedQuery = query.trim().toLowerCase();
  const displayedItems: FinderItem[] = useMemo(() => {
    if (!trimmedQuery) {
      return activeFolder.items.filter(
        (item) => showHidden || !item.hidden || item.id === selectedItemId
      );
    }
    return allFiles.filter(
      (item) =>
        item.name.toLowerCase().includes(trimmedQuery) ||
        item.title.toLowerCase().includes(trimmedQuery) ||
        item.meta.toLowerCase().includes(trimmedQuery) ||
        item.subtitle?.toLowerCase().includes(trimmedQuery) ||
        item.body?.toLowerCase().includes(trimmedQuery) ||
        item.bullets?.some((b) => b.toLowerCase().includes(trimmedQuery)) ||
        item.tags?.some((t) => t.toLowerCase().includes(trimmedQuery)) ||
        item.searchKeywords?.some((k) => k.toLowerCase().includes(trimmedQuery))
    );
  }, [activeFolder.items, allFiles, trimmedQuery, showHidden, selectedItemId]);

  const selectedItem =
    displayedItems.find((item) => item.id === selectedItemId) ??
    (!trimmedQuery && displayedItems.length > 0 ? displayedItems[0] : null);

  const navigateTo = (nextFolder: FinderFolderId, nextSelected?: string | null) => {
    setQuery("");
    if (nextFolder !== folderId) {
      const sliced = navStack.slice(0, navIndex + 1);
      sliced.push(nextFolder);
      setNavStack(sliced);
      setNavIndex(sliced.length - 1);
    }
    onNavigate(nextFolder, nextSelected ?? null);
  };

  const canGoBack = navIndex > 0;
  const canGoForward = navIndex < navStack.length - 1;

  const goBack = () => {
    if (!canGoBack) return;
    const nextIdx = navIndex - 1;
    setQuery("");
    setNavIndex(nextIdx);
    onNavigate(navStack[nextIdx], null);
  };

  const goForward = () => {
    if (!canGoForward) return;
    const nextIdx = navIndex + 1;
    setQuery("");
    setNavIndex(nextIdx);
    onNavigate(navStack[nextIdx], null);
  };

  const handleItemActivate = (item: FinderItem) => {
    if (item.targetFolder) {
      navigateTo(item.targetFolder, null);
    } else if (item.terminalCommand) {
      onOpenInTerminal(item.terminalCommand);
    }
  };

  const handleCopyEmail = async (email: string) => {
    const ok = await copyTextToClipboard(email);
    if (ok) {
      addToast("Email copied to clipboard", "success");
    } else {
      addToast("Could not copy email. Please copy it manually.", "error");
    }
  };

  return (
    <div
      ref={windowRef}
      onMouseDown={onFocus}
      style={dragStyle}
      role="dialog"
      aria-label={`Finder — ${activeFolder.label}`}
      className={`relative flex w-full overflow-hidden bg-[#0a110c]/88 font-sans text-ink backdrop-blur-2xl backdrop-saturate-150 transition-[max-width,height,border-radius,opacity] duration-300 ease-[cubic-bezier(0.22,1,0.36,1)] motion-reduce:transition-none ${
        isInteractive ? "pointer-events-auto" : "pointer-events-none"
      } ${
        isAnimating ? "will-change-transform" : ""
      } ${animClass} ${
        isMaximized
          ? "h-dvh max-w-none rounded-none border-none shadow-none"
          : isFocused
            ? "h-dvh md:h-[min(calc(100dvh-124px),700px)] md:max-w-[1040px] md:rounded-[18px] md:border md:border-white/[0.16] md:shadow-[0_32px_90px_-14px_rgba(0,0,0,0.88),0_14px_34px_-10px_rgba(0,0,0,0.65),inset_0_1px_0_rgba(255,255,255,0.18)]"
            : "h-dvh opacity-90 md:h-[min(calc(100dvh-124px),700px)] md:max-w-[1040px] md:rounded-[18px] md:border md:border-white/[0.1] md:shadow-[0_18px_50px_rgba(0,0,0,0.6)]"
      }`}
    >
      {/* Left translucent macOS Finder Sidebar */}
      <aside className="hidden w-[196px] shrink-0 flex-col border-r border-white/[0.08] bg-black/28 px-2.5 pt-3 pb-3 select-none md:flex">
        {/* Traffic lights inside sidebar top (authentic macOS Ventura–Tahoe Finder) */}
        <div className="group mb-4 flex items-center gap-1 px-1" role="group" aria-label="Finder window controls">
          <button
            type="button"
            onClick={onClose}
            title="Close Finder"
            aria-label="Close Finder window"
            className="flex size-5 items-center justify-center rounded-full focus-visible:outline-2 focus-visible:outline-offset-0 focus-visible:outline-green-bright"
          >
            <span className="flex size-3 items-center justify-center rounded-full border border-[#e0443e]/80 bg-gradient-to-b from-[#ff7168] to-[#ff5f57] shadow-[inset_0_1px_0_rgba(255,255,255,0.35)] transition-transform duration-100 active:scale-90">
              <X className="traffic-light-glyph size-2 text-[#4c0002] opacity-0 transition-opacity duration-150 group-hover:opacity-100 group-focus-within:opacity-100" strokeWidth={3} aria-hidden="true" />
            </span>
          </button>
          <button
            type="button"
            onClick={onMinimize}
            title="Minimize Finder"
            aria-label="Minimize Finder window"
            className="flex size-5 items-center justify-center rounded-full focus-visible:outline-2 focus-visible:outline-offset-0 focus-visible:outline-green-bright"
          >
            <span className="flex size-3 items-center justify-center rounded-full border border-[#d89e24]/80 bg-gradient-to-b from-[#ffcc4d] to-[#febc2e] shadow-[inset_0_1px_0_rgba(255,255,255,0.35)] transition-transform duration-100 active:scale-90">
              <Minus className="traffic-light-glyph size-2 text-[#6b4100] opacity-0 transition-opacity duration-150 group-hover:opacity-100 group-focus-within:opacity-100" strokeWidth={3} aria-hidden="true" />
            </span>
          </button>
          <button
            type="button"
            onClick={onToggleMaximize}
            title={isMaximized ? "Restore Finder size" : "Maximize Finder"}
            aria-label={isMaximized ? "Restore Finder window size" : "Maximize Finder window"}
            aria-pressed={isMaximized}
            className="flex size-5 items-center justify-center rounded-full focus-visible:outline-2 focus-visible:outline-offset-0 focus-visible:outline-green-bright"
          >
            <span className="flex size-3 items-center justify-center rounded-full border border-[#1aab29]/80 bg-gradient-to-b from-[#3ad951] to-[#28c840] shadow-[inset_0_1px_0_rgba(255,255,255,0.35)] transition-transform duration-100 active:scale-90">
              {isMaximized ? (
                <Minimize2 className="traffic-light-glyph size-[7px] text-[#004d0c] opacity-0 transition-opacity duration-150 group-hover:opacity-100 group-focus-within:opacity-100" strokeWidth={3} aria-hidden="true" />
              ) : (
                <Maximize2 className="traffic-light-glyph size-[7px] text-[#004d0c] opacity-0 transition-opacity duration-150 group-hover:opacity-100 group-focus-within:opacity-100" strokeWidth={3} aria-hidden="true" />
              )}
            </span>
          </button>
        </div>

        <div className="mb-1.5 px-2 text-[10.5px] font-semibold tracking-[0.06em] text-ink-dim uppercase">
          Favorites
        </div>
        <nav aria-label="Finder favorites" className="space-y-0.5">
          {SIDEBAR_FOLDERS.map((folder) => {
            const active = folderId === folder.id && !trimmedQuery;
            return (
              <button
                key={folder.id}
                type="button"
                onClick={() => navigateTo(folder.id, null)}
                className={`flex w-full cursor-pointer items-center gap-2 rounded-lg px-2 py-1.5 text-left text-[12.5px] transition-colors duration-150 ${
                  active
                    ? "bg-white/[0.12] font-medium text-ink shadow-[inset_0_1px_0_rgba(255,255,255,0.08)]"
                    : "text-ink-muted hover:bg-white/[0.06] hover:text-ink"
                }`}
              >
                <FolderGlyph
                  id={folder.id}
                  className={`size-4 shrink-0 ${active ? "text-green" : "text-green/75"}`}
                />
                <span className="truncate">{folder.label}</span>
              </button>
            );
          })}
        </nav>

        <div className="mt-5 mb-1.5 px-2 text-[10.5px] font-semibold tracking-[0.06em] text-ink-dim uppercase">
          Locations
        </div>
        <div className="space-y-0.5">
          <button
            type="button"
            onClick={() => onOpenInTerminal(activeFolder.terminalCommand)}
            className="flex w-full cursor-pointer items-center gap-2 rounded-lg px-2 py-1.5 text-left text-[12.5px] text-ink-muted transition-colors hover:bg-white/[0.06] hover:text-ink"
          >
            <TerminalIcon className="size-4 shrink-0 text-green/80" strokeWidth={1.85} aria-hidden="true" />
            <span className="truncate">iKG OS</span>
          </button>
          <button
            type="button"
            onClick={onOpenGui}
            className="flex w-full cursor-pointer items-center gap-2 rounded-lg px-2 py-1.5 text-left text-[12.5px] text-ink-muted transition-colors hover:bg-white/[0.06] hover:text-ink"
          >
            <LayoutGrid className="size-4 shrink-0 text-green-bright/80" strokeWidth={1.85} aria-hidden="true" />
            <span className="truncate">Portfolio.app</span>
          </button>
        </div>
      </aside>

      {/* Main Finder column */}
      <div className="flex min-w-0 flex-1 flex-col">
        {/* Toolbar */}
        <header
          {...dragHandleProps}
          className={`flex h-12 shrink-0 items-center justify-between gap-2 border-b border-white/[0.08] bg-gradient-to-b from-white/[0.06] to-white/[0.02] px-3 select-none md:h-[52px] md:px-4 ${
            !isMaximized && dragHandleProps ? "md:cursor-grab md:active:cursor-grabbing" : ""
          }`}
          onDoubleClick={(e) => {
            if ((e.target as HTMLElement).closest("button, input")) return;
            onToggleMaximize();
          }}
        >
          <div className="flex min-w-0 items-center gap-2">
            {/* Mobile traffic lights */}
            <div className="group flex items-center gap-1 md:hidden" role="group" aria-label="Finder window controls">
              <button
                type="button"
                onClick={onClose}
                aria-label="Close Finder window"
                className="flex size-5 items-center justify-center rounded-full"
              >
                <span className="flex size-3 items-center justify-center rounded-full border border-[#e0443e]/80 bg-gradient-to-b from-[#ff7168] to-[#ff5f57]">
                  <X className="traffic-light-glyph size-2 text-[#4c0002] opacity-0 transition-opacity duration-150 group-hover:opacity-100 group-focus-within:opacity-100" strokeWidth={3} aria-hidden="true" />
                </span>
              </button>
              <button
                type="button"
                onClick={onMinimize}
                aria-label="Minimize Finder window"
                className="flex size-5 items-center justify-center rounded-full"
              >
                <span className="flex size-3 items-center justify-center rounded-full border border-[#d89e24]/80 bg-gradient-to-b from-[#ffcc4d] to-[#febc2e]">
                  <Minus className="traffic-light-glyph size-2 text-[#6b4100] opacity-0 transition-opacity duration-150 group-hover:opacity-100 group-focus-within:opacity-100" strokeWidth={3} aria-hidden="true" />
                </span>
              </button>
            </div>

            {/* Back / Forward arrows */}
            <div className="flex items-center gap-0.5">
              <button
                type="button"
                onClick={goBack}
                disabled={!canGoBack}
                aria-label="Back"
                className="flex size-7 cursor-pointer items-center justify-center rounded-md text-ink/85 transition-colors hover:bg-white/[0.1] disabled:cursor-default disabled:opacity-30 disabled:hover:bg-transparent"
              >
                <ChevronLeft className="size-4" strokeWidth={2.2} aria-hidden="true" />
              </button>
              <button
                type="button"
                onClick={goForward}
                disabled={!canGoForward}
                aria-label="Forward"
                className="flex size-7 cursor-pointer items-center justify-center rounded-md text-ink/85 transition-colors hover:bg-white/[0.1] disabled:cursor-default disabled:opacity-30 disabled:hover:bg-transparent"
              >
                <ChevronRight className="size-4" strokeWidth={2.2} aria-hidden="true" />
              </button>
            </div>

            <h1 className="truncate font-sans text-[13.5px] font-semibold text-ink">
              {trimmedQuery ? `Search: “${query.trim()}”` : activeFolder.label}
            </h1>
          </div>

          <div className="flex shrink-0 items-center gap-2">
            {/* Icon / List segmented control */}
            <div
              className="hidden items-center rounded-lg border border-white/10 bg-black/25 p-0.5 sm:flex"
              role="group"
              aria-label="View mode"
            >
              <button
                type="button"
                onClick={() => setViewMode("grid")}
                aria-label="Icon view"
                aria-pressed={viewMode === "grid"}
                className={`flex size-6 cursor-pointer items-center justify-center rounded-md transition-colors ${
                  viewMode === "grid" ? "bg-white/[0.16] text-ink" : "text-ink-dim hover:text-ink"
                }`}
              >
                <LayoutGrid className="size-3.5" strokeWidth={2} aria-hidden="true" />
              </button>
              <button
                type="button"
                onClick={() => setViewMode("list")}
                aria-label="List view"
                aria-pressed={viewMode === "list"}
                className={`flex size-6 cursor-pointer items-center justify-center rounded-md transition-colors ${
                  viewMode === "list" ? "bg-white/[0.16] text-ink" : "text-ink-dim hover:text-ink"
                }`}
              >
                <List className="size-3.5" strokeWidth={2} aria-hidden="true" />
              </button>
            </div>

            {/* Search input */}
            <label className="relative flex items-center">
              <Search className="pointer-events-none absolute left-2 size-3.5 text-ink-dim" strokeWidth={2} aria-hidden="true" />
              <input
                type="search"
                value={query}
                onChange={(e) => setQuery(e.target.value)}
                placeholder="Search"
                aria-label="Search portfolio files"
                className="h-7 w-28 rounded-lg border border-white/12 bg-black/30 pr-2 pl-7 text-[12px] text-ink placeholder:text-ink-dim focus:border-green/50 focus:outline-none sm:w-40"
              />
            </label>
          </div>
        </header>

        {/* Mobile folder strip */}
        <div className="no-scrollbar flex shrink-0 gap-1.5 overflow-x-auto border-b border-white/[0.06] bg-black/20 px-3 py-2 md:hidden">
          {SIDEBAR_FOLDERS.map((folder) => {
            const active = folderId === folder.id && !trimmedQuery;
            return (
              <button
                key={folder.id}
                type="button"
                onClick={() => navigateTo(folder.id, null)}
                className={`inline-flex shrink-0 cursor-pointer items-center gap-1.5 rounded-full border px-2.5 py-1 text-[11.5px] transition-colors ${
                  active
                    ? "border-green/50 bg-green/15 font-medium text-green-bright"
                    : "border-white/10 bg-white/[0.04] text-ink-muted"
                }`}
              >
                <FolderGlyph id={folder.id} className="size-3.5" />
                <span>{folder.label}</span>
              </button>
            );
          })}
        </div>

        {/* File browser + Quick Look Preview split */}
        <div className="flex min-h-0 flex-1 flex-col lg:flex-row">
          <div className="no-scrollbar flex-1 overflow-y-auto p-3 sm:p-4">
            {displayedItems.length === 0 ? (
              <div className="flex h-full min-h-[180px] flex-col items-center justify-center px-6 text-center">
                <Folder className="mb-3 size-10 text-ink-dim/50" strokeWidth={1.4} aria-hidden="true" />
                <div className="mb-1 text-[13px] font-medium text-ink">
                  {trimmedQuery ? "No matching files" : `${activeFolder.label} is empty`}
                </div>
                <p className="max-w-[360px] text-[12px] text-ink-dim">
                  {trimmedQuery
                    ? `No items matched “${query.trim()}”.`
                    : activeFolder.emptyMessage ?? "Nothing to display in this folder."}
                </p>
              </div>
            ) : viewMode === "grid" ? (
              <div className="grid grid-cols-2 gap-2 sm:grid-cols-3">
                {displayedItems.map((item) => {
                  const isSelected = selectedItem?.id === item.id;
                  return (
                    <button
                      key={item.id}
                      type="button"
                      onClick={() => onSelectItem(item.id)}
                      onDoubleClick={() => handleItemActivate(item)}
                      className={`group flex cursor-pointer flex-col items-center gap-2 rounded-xl border p-3 text-center transition-colors duration-150 ${
                        isSelected
                          ? "border-green/45 bg-green/12 shadow-[inset_0_1px_0_rgba(255,255,255,0.08)]"
                          : "border-transparent hover:bg-white/[0.06]"
                      } ${item.hidden ? "opacity-75" : ""}`}
                    >
                      <ItemGlyph kind={item.kind} />
                      <div className="w-full min-w-0">
                        <div className="truncate text-[12px] font-medium text-ink">
                          {item.name}
                        </div>
                        <div className="truncate text-[10.5px] text-ink-dim">
                          {item.meta}
                        </div>
                      </div>
                    </button>
                  );
                })}
              </div>
            ) : (
              <div className="space-y-0.5">
                <div className="grid grid-cols-[1fr_auto] gap-3 border-b border-white/[0.08] px-2.5 pb-1.5 text-[10.5px] font-semibold tracking-[0.04em] text-ink-dim uppercase sm:grid-cols-[1.2fr_1fr_auto]">
                  <span>Name</span>
                  <span className="hidden sm:inline">Kind</span>
                  <span>Date</span>
                </div>
                {displayedItems.map((item) => {
                  const isSelected = selectedItem?.id === item.id;
                  return (
                    <button
                      key={item.id}
                      type="button"
                      onClick={() => onSelectItem(item.id)}
                      onDoubleClick={() => handleItemActivate(item)}
                      className={`grid w-full cursor-pointer grid-cols-[1fr_auto] items-center gap-3 rounded-lg px-2.5 py-1.5 text-left text-[12px] transition-colors sm:grid-cols-[1.2fr_1fr_auto] ${
                        isSelected
                          ? "bg-green/15 text-ink"
                          : "text-ink/90 hover:bg-white/[0.06]"
                      } ${item.hidden ? "opacity-75" : ""}`}
                    >
                      <span className="flex min-w-0 items-center gap-2">
                        <ItemGlyph kind={item.kind} size="sm" />
                        <span className="truncate font-medium">{item.name}</span>
                      </span>
                      <span className="hidden truncate text-[11px] text-ink-dim sm:inline">
                        {item.meta}
                      </span>
                      <span className="font-mono text-[11px] text-ink-dim tabular-nums">
                        {item.dateLabel}
                      </span>
                    </button>
                  );
                })}
              </div>
            )}
          </div>

          {/* Right Quick Look / Preview pane */}
          {selectedItem && (
            <aside className="no-scrollbar max-h-[240px] shrink-0 overflow-y-auto border-t border-white/[0.08] bg-black/22 p-4 lg:max-h-none lg:w-[276px] lg:border-t-0 lg:border-l">
              <div className="mb-3 flex flex-col items-center text-center">
                <ItemGlyph kind={selectedItem.kind} size="lg" />
                <div className="mt-2.5 text-[14px] font-semibold text-ink">
                  {selectedItem.title}
                </div>
                {selectedItem.subtitle && (
                  <div className="mt-0.5 text-[11.5px] text-green-bright/85">
                    {selectedItem.subtitle}
                  </div>
                )}
              </div>

              <div className="space-y-3 border-t border-white/[0.08] pt-3 text-[12px] leading-[1.6] text-ink-muted">
                {selectedItem.body && <p className="whitespace-pre-line">{selectedItem.body}</p>}

                {selectedItem.bullets && (
                  <ul className="space-y-1.5">
                    {selectedItem.bullets.map((bullet, i) => (
                      <li key={i} className="relative pl-3 before:absolute before:left-0 before:text-green before:content-['·']">
                        {bullet}
                      </li>
                    ))}
                  </ul>
                )}

                {selectedItem.tags && (
                  <div className="flex flex-wrap gap-1.5">
                    {selectedItem.tags.map((tag) => (
                      <span
                        key={tag}
                        className="rounded-md border border-green-muted/60 bg-bg/70 px-2 py-0.5 font-mono text-[11px] text-ink"
                      >
                        {tag}
                      </span>
                    ))}
                  </div>
                )}

                {selectedItem.email && (
                  <div className="flex flex-wrap gap-1.5">
                    <a
                      href={`mailto:${selectedItem.email}`}
                      className="inline-flex min-h-8 items-center gap-1.5 rounded-lg border border-green/50 bg-green/12 px-2.5 py-1 text-[11.5px] font-medium text-green-bright transition-colors hover:bg-green hover:text-bg"
                    >
                      <Mail className="size-3" strokeWidth={2} aria-hidden="true" />
                      <span>Send email</span>
                    </a>
                    <button
                      type="button"
                      onClick={() => void handleCopyEmail(selectedItem.email!)}
                      className="inline-flex min-h-8 cursor-pointer items-center gap-1.5 rounded-lg border border-white/15 bg-white/[0.06] px-2.5 py-1 text-[11.5px] font-medium text-ink transition-colors hover:border-green/50 hover:text-green-bright"
                    >
                      <Copy className="size-3" strokeWidth={2} aria-hidden="true" />
                      <span>Copy</span>
                    </button>
                  </div>
                )}

                {selectedItem.phone && (
                  <div className="font-mono text-[11.5px] text-ink-dim">
                    Phone: {selectedItem.phone}
                  </div>
                )}

                {selectedItem.links && selectedItem.links.length > 0 && (
                  <div className="flex flex-wrap gap-1.5">
                    {selectedItem.links.map((link) => (
                      <a
                        key={link.label}
                        href={link.url}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="inline-flex items-center gap-1 rounded-md border border-white/12 bg-white/[0.05] px-2 py-1 text-[11px] text-green hover:border-green/50"
                      >
                        <span>{link.label}</span>
                        <ExternalLink className="size-3" strokeWidth={2} aria-hidden="true" />
                      </a>
                    ))}
                  </div>
                )}

                <div className="flex flex-wrap gap-1.5 pt-1">
                  {selectedItem.targetFolder && (
                    <button
                      type="button"
                      onClick={() => navigateTo(selectedItem.targetFolder!, null)}
                      className="inline-flex min-h-8 cursor-pointer items-center gap-1.5 rounded-lg border border-green/50 bg-green/12 px-3 py-1 text-[11.5px] font-medium text-green-bright transition-colors hover:bg-green hover:text-bg"
                    >
                      <Folder className="size-3.5" strokeWidth={2} aria-hidden="true" />
                      <span>Open Folder</span>
                    </button>
                  )}
                  {selectedItem.terminalCommand && (
                    <button
                      type="button"
                      onClick={() => onOpenInTerminal(selectedItem.terminalCommand)}
                      className="inline-flex min-h-8 cursor-pointer items-center gap-1.5 rounded-lg border border-white/15 bg-white/[0.06] px-3 py-1 text-[11.5px] font-medium text-ink transition-colors hover:border-green/50 hover:text-green-bright"
                    >
                      <TerminalIcon className="size-3.5 text-green" strokeWidth={2} aria-hidden="true" />
                      <span>Open in Terminal</span>
                    </button>
                  )}
                </div>
              </div>
            </aside>
          )}
        </div>

        {/* Bottom macOS Finder path & status bar */}
        <div className="flex shrink-0 items-center justify-between border-t border-white/[0.06] bg-black/30 px-3.5 py-1.5 font-sans text-[11px] text-ink-dim select-none">
          <div className="flex min-w-0 items-center gap-1 truncate">
            <button
              type="button"
              onClick={() => navigateTo("home", null)}
              className="cursor-pointer rounded px-1 hover:bg-white/[0.08] hover:text-ink"
            >
              iKG OS
            </button>
            {folderId !== "home" && !trimmedQuery && (
              <>
                <span aria-hidden="true">›</span>
                <span className="truncate font-medium text-ink-muted">{activeFolder.label}</span>
              </>
            )}
            {trimmedQuery && (
              <>
                <span aria-hidden="true">›</span>
                <span className="truncate font-medium text-ink-muted">Search Results</span>
              </>
            )}
          </div>
          <span className="shrink-0 tabular-nums">
            {displayedItems.length} {displayedItems.length === 1 ? "item" : "items"}
          </span>
        </div>
      </div>
    </div>
  );
}
