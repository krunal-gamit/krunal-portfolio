import { useCallback, useEffect, useRef, useState } from "react";
import {
  ArrowLeft,
  ArrowRight,
  BookOpen,
  Check,
  ChevronDown,
  ChevronLeft,
  ChevronRight,
  Copy,
  Gift,
  HeartHandshake,
  List,
  Mail,
  RotateCcw,
  Sparkles,
  X
} from "lucide-react";
import { useApp, useToast } from "../../app/AppProvider";
import { copyTextToClipboard } from "../../utils/clipboard";
import {
  findChapterById,
  STILLNESS_CHAPTERS,
  type BookChapter,
  type SituationId
} from "./stillnessBook";
import {
  BACKGROUND_PROFILES,
  buildEmpathyReply,
  buildPathSteps,
  findBackground,
  isCrisisInput,
  matchSituationSmart,
  NEED_OPTIONS,
  type BackgroundProfile,
  type NeedOption
} from "./stillnessConversation";

interface StillnessPortalProps {
  initialSituation?: SituationId | null;
  onClose: () => void;
}

type Stage = "situation" | "background" | "need" | "path" | "book";

const TOTAL_PAGES = 6;
const TOTAL_SPREADS = 3;

function stageNumber(stage: Stage): number {
  switch (stage) {
    case "situation":
      return 1;
    case "background":
      return 2;
    case "need":
      return 3;
    case "path":
      return 4;
    case "book":
      return 4;
  }
}

function BookPageView({
  chapter,
  background,
  contactEmail,
  pageIndex,
  copiedRef,
  onCopyVerse,
  onBackToPath,
  onOpenContents
}: {
  chapter: BookChapter;
  background: BackgroundProfile;
  contactEmail: string;
  pageIndex: number;
  copiedRef: string | null;
  onCopyVerse: (text: string, reference: string) => void;
  onBackToPath: () => void;
  onOpenContents: () => void;
}) {
  if (pageIndex === 0) {
    return (
      <div className="flex h-full flex-col justify-between gap-5 p-5 sm:p-7">
        <div>
          <div className="flex items-center justify-between gap-2 font-mono text-[10.5px] tracking-[0.14em] text-green/80 uppercase">
            <span>Chapter {chapter.roman}</span>
            <span className="truncate">{chapter.label}</span>
          </div>
          <div className="mt-4 h-px w-12 bg-green/45" aria-hidden="true" />
          <h2 className="mt-4 font-[Georgia,Cambria,'Times_New_Roman',serif] text-[clamp(22px,3.1vw,29px)] leading-[1.2] font-normal text-[#f4f1ea]">
            {chapter.openingTitle}
          </h2>
          <p className="mt-3.5 font-[Georgia,Cambria,'Times_New_Roman',serif] text-[14.5px] leading-[1.82] text-ink/85 sm:text-[15px]">
            {chapter.openingNote}
          </p>
          <div className="mt-4 rounded-xl border border-green/20 bg-green/[0.045] p-3 text-[12px] leading-relaxed text-ink-muted">
            <div className="mb-1 font-mono text-[9.5px] tracking-[0.14em] text-green-bright/85 uppercase">
              A note for your journey
              {background.id !== "unspecified" ? ` · ${background.label}` : ""}
            </div>
            <p className="italic text-ink/85">{background.bookNote}</p>
          </div>
        </div>

        <div className="border-t border-white/[0.08] pt-3.5">
          <div className="text-[11.5px] text-ink-muted">
            4 Scripture passages &amp; a closing prayer on knowing Jesus and living with purpose.
          </div>
          <div className="mt-2 text-right font-mono text-[10px] text-ink-dim/70 tabular-nums">
            Page 1 of {TOTAL_PAGES}
          </div>
        </div>
      </div>
    );
  }

  if (pageIndex >= 1 && pageIndex <= 4) {
    const verse = chapter.verses[pageIndex - 1];
    const isCopied = copiedRef === verse.reference;
    return (
      <div className="flex h-full flex-col justify-between gap-6 p-5 sm:p-7">
        <div>
          <div className="flex items-center justify-between gap-2 font-mono text-[10.5px] tracking-[0.12em] text-ink-dim uppercase">
            <span>Passage {String(pageIndex).padStart(2, "0")}</span>
            <button
              type="button"
              onClick={() => onCopyVerse(verse.text, verse.reference)}
              aria-label={`Copy ${verse.reference}`}
              className="inline-flex cursor-pointer items-center gap-1 rounded-md border border-white/[0.1] bg-white/[0.04] px-2 py-0.5 font-mono text-[10px] text-ink-muted transition-colors hover:border-green/45 hover:text-green-bright"
            >
              {isCopied ? (
                <>
                  <Check className="size-3 text-green" strokeWidth={2.4} aria-hidden="true" />
                  <span>Copied</span>
                </>
              ) : (
                <>
                  <Copy className="size-3" strokeWidth={2} aria-hidden="true" />
                  <span>Copy</span>
                </>
              )}
            </button>
          </div>

          <blockquote className="mt-5 font-[Georgia,Cambria,'Times_New_Roman',serif] text-[16px] leading-[1.82] italic text-[#f6f3ec] sm:text-[17px]">
            “{verse.text}”
          </blockquote>

          <div className="mt-3 font-mono text-[11.5px] font-medium tracking-[0.04em] text-green-bright">
            — {verse.reference}
          </div>
        </div>

        <div className="space-y-3 border-t border-white/[0.08] pt-4">
          <div>
            <div className="font-mono text-[10px] tracking-[0.14em] text-green/75 uppercase">
              For your step today
            </div>
            <p className="mt-1.5 text-[13px] leading-[1.65] text-ink-muted">
              {verse.reflection}
            </p>
          </div>
          <div className="text-right font-mono text-[10px] text-ink-dim/70 tabular-nums">
            Page {pageIndex + 1} of {TOTAL_PAGES}
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="flex h-full flex-col justify-between gap-5 p-5 sm:p-7">
      <div className="space-y-4">
        <div className="font-mono text-[10.5px] tracking-[0.14em] text-green/80 uppercase">
          A Quiet Prayer &amp; Open Door
        </div>

        <p className="border-l-2 border-green/45 pl-3.5 font-[Georgia,Cambria,'Times_New_Roman',serif] text-[14.5px] leading-[1.78] italic text-ink/90">
          {chapter.prayer}
        </p>

        <div className="rounded-2xl border border-green/20 bg-green/[0.05] p-3.5">
          <div className="flex items-center gap-1.5 font-mono text-[10px] tracking-[0.14em] text-green-bright uppercase">
            <Sparkles className="size-3" strokeWidth={2} aria-hidden="true" />
            <span>The Kingdom of God</span>
          </div>
          <p className="mt-1.5 text-[12.5px] leading-[1.6] text-ink/90">
            {chapter.purposeCall}
          </p>
          <p className="mt-2 font-[Georgia,Cambria,'Times_New_Roman',serif] text-[12.5px] italic text-ink-muted">
            “{chapter.purposeVerse.text}”{" "}
            <span className="not-italic text-green-bright/90">
              — {chapter.purposeVerse.reference}
            </span>
          </p>
        </div>

        <p className="text-[11.5px] leading-relaxed text-ink-dim">
          Never forced, always open: Jesus came that you might know the Creator personally — forgiven, loved, and welcomed into His Kingdom by grace.
        </p>

        <a
          href={`mailto:${contactEmail}?subject=${encodeURIComponent("Stillness — I'd love to talk")}`}
          className="inline-flex items-center gap-1.5 font-mono text-[11px] text-green-bright/90 underline decoration-green/35 underline-offset-4 transition-colors hover:text-green"
        >
          <Mail className="size-3.5" strokeWidth={2} aria-hidden="true" />
          <span>Have a question or want to talk? Write to Krunal</span>
        </a>
      </div>

      <div>
        <div className="flex flex-wrap items-center gap-2">
          <button
            type="button"
            onClick={onBackToPath}
            className="inline-flex min-h-9 cursor-pointer items-center gap-1.5 rounded-full bg-green px-4 py-1.5 font-sans text-[12px] font-semibold text-bg transition-colors hover:bg-green-bright"
          >
            <ArrowLeft className="size-3.5" strokeWidth={2.2} aria-hidden="true" />
            <span>Back to path</span>
          </button>
          <button
            type="button"
            onClick={onOpenContents}
            className="inline-flex min-h-9 cursor-pointer items-center gap-1.5 rounded-full border border-white/[0.14] bg-white/[0.04] px-4 py-1.5 font-sans text-[12px] text-ink transition-colors hover:border-green/45 hover:text-green-bright"
          >
            <List className="size-3.5" strokeWidth={2} aria-hidden="true" />
            <span>All chapters</span>
          </button>
        </div>
        <div className="mt-3 text-right font-mono text-[10px] text-ink-dim/70 tabular-nums">
          Page {TOTAL_PAGES} of {TOTAL_PAGES} · S.D.G.
        </div>
      </div>
    </div>
  );
}

export function StillnessPortal({ initialSituation = null, onClose }: StillnessPortalProps) {
  const { profile } = useApp();
  const { addToast } = useToast();
  const [stage, setStage] = useState<Stage>(() => (initialSituation ? "background" : "situation"));
  const [chapter, setChapter] = useState<BookChapter>(() =>
    initialSituation ? findChapterById(initialSituation) : findChapterById("purpose")
  );
  const [userNote, setUserNote] = useState("");
  const [noteInput, setNoteInput] = useState("");
  const [suggestedChapter, setSuggestedChapter] = useState<BookChapter | null>(null);
  const [helperNotice, setHelperNotice] = useState<string | null>(null);
  const [crisisAlert, setCrisisAlert] = useState(false);

  const [background, setBackground] = useState<BackgroundProfile>(() =>
    findBackground("unspecified")
  );
  const [need, setNeed] = useState<NeedOption>(NEED_OPTIONS[0]);
  const [questionOpen, setQuestionOpen] = useState(false);
  const [pageIndex, setPageIndex] = useState(0);
  const [contentsOpen, setContentsOpen] = useState(false);
  const [copiedRef, setCopiedRef] = useState<string | null>(null);
  const [isDesktop, setIsDesktop] = useState(() =>
    typeof window !== "undefined" && window.matchMedia
      ? window.matchMedia("(min-width: 768px)").matches
      : true
  );
  const touchStartXRef = useRef<number | null>(null);

  useEffect(() => {
    if (typeof window === "undefined" || !window.matchMedia) return;
    const mq = window.matchMedia("(min-width: 768px)");
    const handler = (e: MediaQueryListEvent) => setIsDesktop(e.matches);
    mq.addEventListener("change", handler);
    return () => mq.removeEventListener("change", handler);
  }, []);

  const spreadIndex = Math.floor(pageIndex / 2);

  const goPrevPage = useCallback(() => {
    setPageIndex((prev) =>
      isDesktop ? Math.max(0, Math.floor(prev / 2) * 2 - 2) : Math.max(0, prev - 1)
    );
  }, [isDesktop]);

  const goNextPage = useCallback(() => {
    setPageIndex((prev) =>
      isDesktop ? Math.min(4, Math.floor(prev / 2) * 2 + 2) : Math.min(TOTAL_PAGES - 1, prev + 1)
    );
  }, [isDesktop]);

  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") {
        e.preventDefault();
        if (contentsOpen) {
          setContentsOpen(false);
        } else {
          onClose();
        }
        return;
      }
      if (stage !== "book" || contentsOpen) return;
      if (e.key === "ArrowRight") {
        e.preventDefault();
        goNextPage();
      } else if (e.key === "ArrowLeft") {
        e.preventDefault();
        goPrevPage();
      }
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [stage, contentsOpen, goNextPage, goPrevPage, onClose]);

  const selectChapter = (chosen: BookChapter, rawText?: string) => {
    setChapter(chosen);
    setUserNote(rawText ?? chosen.label);
    setSuggestedChapter(null);
    setHelperNotice(null);
    setCrisisAlert(false);
    setStage("background");
  };

  const handleNoteSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const trimmed = noteInput.trim();
    if (!trimmed) {
      setHelperNotice("Choose whichever season below feels closest — or write a word or two.");
      return;
    }

    if (isCrisisInput(trimmed)) {
      setCrisisAlert(true);
      setSuggestedChapter(null);
      setHelperNotice(null);
      return;
    }

    const match = matchSituationSmart(trimmed);
    if (!match) {
      setCrisisAlert(false);
      setSuggestedChapter(null);
      setHelperNotice(
        "Thank you for pausing here. This is a simple handcrafted reflection (not an AI), so choose whichever season below feels closest to what you're carrying."
      );
      return;
    }

    if (!match.confident) {
      setCrisisAlert(false);
      setHelperNotice(null);
      setSuggestedChapter(match.chapter);
      return;
    }

    selectChapter(match.chapter, trimmed);
  };

  const handleSelectBackground = (bg: BackgroundProfile) => {
    setBackground(bg);
    setQuestionOpen(false);
    setStage("need");
  };

  const handleSelectNeed = (option: NeedOption) => {
    setNeed(option);
    setStage("path");
  };

  const handleOpenBook = (nextChapter?: BookChapter) => {
    if (nextChapter) setChapter(nextChapter);
    setPageIndex(0);
    setContentsOpen(false);
    setStage("book");
  };

  const handleStepBack = () => {
    setContentsOpen(false);
    if (stage === "background") setStage("situation");
    else if (stage === "need") setStage("background");
    else if (stage === "path") setStage("need");
    else if (stage === "book") setStage("path");
  };

  const handleStartOver = () => {
    setStage("situation");
    setChapter(findChapterById("purpose"));
    setUserNote("");
    setNoteInput("");
    setSuggestedChapter(null);
    setHelperNotice(null);
    setCrisisAlert(false);
    setBackground(findBackground("unspecified"));
    setNeed(NEED_OPTIONS[0]);
    setQuestionOpen(false);
    setPageIndex(0);
    setContentsOpen(false);
  };

  const handleCopyVerse = (text: string, reference: string) => {
    const formatted = `“${text}” — ${reference}`;
    void copyTextToClipboard(formatted).then((ok) => {
      if (ok) {
        setCopiedRef(reference);
        addToast(`${reference} copied`, "success");
        window.setTimeout(() => setCopiedRef((curr) => (curr === reference ? null : curr)), 1800);
      } else {
        addToast("Could not copy verse.", "error");
      }
    });
  };

  const canPrev = isDesktop ? spreadIndex > 0 : pageIndex > 0;
  const canNext = isDesktop ? spreadIndex < TOTAL_SPREADS - 1 : pageIndex < TOTAL_PAGES - 1;
  const pathSteps = buildPathSteps(chapter, background, need);
  const currentStepNum = stageNumber(stage);

  const handleTouchStart = (e: React.TouchEvent) => {
    touchStartXRef.current = e.touches[0]?.clientX ?? null;
  };

  const handleTouchEnd = (e: React.TouchEvent) => {
    const startX = touchStartXRef.current;
    touchStartXRef.current = null;
    if (startX === null || isDesktop) return;
    const endX = e.changedTouches[0]?.clientX;
    if (endX === undefined) return;
    const delta = endX - startX;
    if (delta < -48 && canNext) goNextPage();
    else if (delta > 48 && canPrev) goPrevPage();
  };

  return (
    <div
      className="fixed inset-0 z-[125] flex items-center justify-center bg-black/58 p-3 backdrop-blur-md sm:p-5"
      onMouseDown={(e) => {
        if (e.target === e.currentTarget) onClose();
      }}
    >
      <div
        role="dialog"
        aria-modal="true"
        aria-label="Stillness — A Quiet Gift"
        className="animate-mac-open relative flex max-h-[calc(100dvh-24px)] w-full max-w-[880px] flex-col overflow-hidden rounded-[22px] border border-white/[0.16] bg-[#0a100c]/95 font-sans text-ink shadow-[0_36px_100px_rgba(0,0,0,0.85),inset_0_1px_0_rgba(255,255,255,0.18)] backdrop-blur-2xl backdrop-saturate-150 motion-reduce:animate-none"
      >
        {/* Minimal macOS title bar */}
        <header className="relative flex h-12 shrink-0 items-center justify-between gap-2 border-b border-white/[0.08] bg-gradient-to-b from-white/[0.06] to-white/[0.015] px-3.5 select-none sm:px-4">
          <div className="group flex min-w-0 items-center gap-2">
            <button
              type="button"
              onClick={onClose}
              aria-label="Close Stillness"
              title="Close"
              className="flex size-5 shrink-0 items-center justify-center rounded-full focus-visible:outline-2 focus-visible:outline-offset-0 focus-visible:outline-green-bright"
            >
              <span className="flex size-3 items-center justify-center rounded-full border border-[#e0443e]/80 bg-gradient-to-b from-[#ff7168] to-[#ff5f57]">
                <X
                  className="traffic-light-glyph size-2 text-[#4c0002] opacity-0 transition-opacity duration-150 group-hover:opacity-100 group-focus-within:opacity-100"
                  strokeWidth={3}
                  aria-hidden="true"
                />
              </span>
            </button>
            <span className="flex min-w-0 items-center gap-1.5 text-[12.5px] font-medium text-ink/90">
              {stage === "book" ? (
                <BookOpen className="size-3.5 shrink-0 text-green" strokeWidth={2} aria-hidden="true" />
              ) : (
                <Gift className="size-3.5 shrink-0 text-green" strokeWidth={2} aria-hidden="true" />
              )}
              <span className="truncate">
                {stage === "book" ? `Stillness — Ch. ${chapter.roman}` : "Stillness"}
              </span>
            </span>
          </div>

          <div className="flex shrink-0 items-center gap-1.5">
            {stage !== "situation" && (
              <button
                type="button"
                onClick={handleStepBack}
                className="inline-flex h-7 cursor-pointer items-center gap-1 rounded-full border border-white/[0.12] bg-white/[0.04] px-2.5 text-[11px] font-medium text-ink-muted transition-colors hover:border-green/45 hover:text-green-bright"
              >
                <ArrowLeft className="size-3" strokeWidth={2} aria-hidden="true" />
                <span className="hidden sm:inline">Back</span>
              </button>
            )}
            {stage === "book" && (
              <button
                type="button"
                onClick={() => setContentsOpen((prev) => !prev)}
                aria-expanded={contentsOpen}
                className="inline-flex h-7 cursor-pointer items-center gap-1 rounded-full border border-white/[0.12] bg-white/[0.04] px-2.5 text-[11px] font-medium text-ink-muted transition-colors hover:border-green/45 hover:text-green-bright"
              >
                <List className="size-3" strokeWidth={2} aria-hidden="true" />
                <span className="hidden sm:inline">Chapters</span>
              </button>
            )}
            {stage !== "situation" && (
              <button
                type="button"
                onClick={handleStartOver}
                title="Start from the beginning"
                className="inline-flex h-7 cursor-pointer items-center gap-1 rounded-full border border-white/[0.12] bg-white/[0.04] px-2.5 text-[11px] font-medium text-ink-muted transition-colors hover:border-green/45 hover:text-green-bright"
              >
                <RotateCcw className="size-3" strokeWidth={2} aria-hidden="true" />
                <span className="hidden sm:inline">Restart</span>
              </button>
            )}
          </div>

          {/* Hairline journey progress indicator */}
          <div
            aria-hidden="true"
            className="pointer-events-none absolute right-0 bottom-0 left-0 h-px bg-white/[0.04]"
          >
            <div
              className="h-full bg-green/60 transition-[width] duration-500 ease-out"
              style={{ width: `${(currentStepNum / 4) * 100}%` }}
            />
          </div>
        </header>

        {/* STEP 1: Unwrap the gift — where are you today? */}
        {stage === "situation" && (
          <div
            key="stage-situation"
            className="no-scrollbar animate-fade-in flex-1 overflow-y-auto px-5 py-6 motion-reduce:animate-none sm:px-8 sm:py-8"
          >
            <div className="mx-auto max-w-[680px]">
              <div className="flex flex-col items-center text-center">
                <span className="flex size-11 items-center justify-center rounded-2xl border border-green/35 bg-green/[0.08] text-green shadow-[0_0_28px_rgba(139,255,0,0.12)]">
                  <Gift className="size-5.5" strokeWidth={1.75} aria-hidden="true" />
                </span>
                <div className="mt-4 font-mono text-[10px] tracking-[0.2em] text-green/85 uppercase">
                  A gift for a quiet moment · 1 of 4
                </div>
                <h1 className="mt-2 font-[Georgia,Cambria,'Times_New_Roman',serif] text-[clamp(23px,3.8vw,31px)] leading-[1.24] font-normal text-[#f4f1ea]">
                  Before you rush back to the noise — how is your heart today?
                </h1>
                <p className="mt-2.5 max-w-[500px] text-[13px] leading-[1.68] text-ink-muted">
                  No AI, no tracking, nothing saved. Just a quiet, personal note from Krunal — and an open door to get to know Jesus at your own pace.
                </p>
              </div>

              {crisisAlert && (
                <div
                  role="alert"
                  className="mt-5 rounded-2xl border border-warning/40 bg-warning/[0.08] p-4 text-[13px] leading-relaxed text-ink"
                >
                  <div className="flex items-start gap-2.5">
                    <HeartHandshake className="mt-0.5 size-5 shrink-0 text-warning" strokeWidth={1.9} aria-hidden="true" />
                    <div>
                      <p className="font-medium text-[#f6f1e4]">
                        You matter deeply, and you don&apos;t have to carry this alone.
                      </p>
                      <p className="mt-1 text-[12.5px] text-ink-muted">
                        Please talk to someone you trust right now, or reach out to India&apos;s free, confidential 24/7 helpline{" "}
                        <strong className="text-warning">Tele-MANAS</strong> at{" "}
                        <a href="tel:14416" className="underline text-green-bright">14416</a> or{" "}
                        <a href="tel:18008914416" className="underline text-green-bright">1800-891-4416</a>.
                      </p>
                    </div>
                  </div>
                </div>
              )}

              {suggestedChapter && (
                <div className="mt-5 flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-green/30 bg-green/[0.06] px-4 py-3 text-[12.5px]">
                  <span className="text-ink-muted">
                    It sounds a bit like{" "}
                    <strong className="font-medium text-green-bright">
                      {suggestedChapter.label}
                    </strong>{" "}
                    — is that close?
                  </span>
                  <div className="flex items-center gap-2">
                    <button
                      type="button"
                      onClick={() => selectChapter(suggestedChapter, noteInput.trim())}
                      className="inline-flex h-8 cursor-pointer items-center gap-1 rounded-full bg-green px-3.5 text-[11.5px] font-semibold text-bg hover:bg-green-bright"
                    >
                      <span>Yes, continue</span>
                      <ArrowRight className="size-3" strokeWidth={2.2} aria-hidden="true" />
                    </button>
                    <button
                      type="button"
                      onClick={() => setSuggestedChapter(null)}
                      className="cursor-pointer rounded-full px-2.5 py-1 text-[11.5px] text-ink-dim hover:text-ink"
                    >
                      Pick below
                    </button>
                  </div>
                </div>
              )}

              {helperNotice && (
                <div className="mt-4 text-center text-[12px] text-ink-muted">
                  {helperNotice}
                </div>
              )}

              <form onSubmit={handleNoteSubmit} className="mt-6 flex flex-col gap-2 sm:flex-row">
                <input
                  type="text"
                  value={noteInput}
                  onChange={(e) => {
                    setNoteInput(e.target.value);
                    if (helperNotice) setHelperNotice(null);
                  }}
                  placeholder="Optional: write a few words (English or Hinglish)..."
                  aria-label="How are you doing today?"
                  className="h-10 flex-1 rounded-full border border-white/[0.12] bg-black/30 px-4 text-[13px] text-ink placeholder:text-ink-dim focus:border-green/50 focus:outline-none"
                />
                <button
                  type="submit"
                  className="inline-flex h-10 shrink-0 cursor-pointer items-center justify-center gap-1.5 rounded-full border border-green/45 bg-green/12 px-4 text-[12.5px] font-medium text-green-bright transition-colors hover:bg-green hover:text-bg"
                >
                  <span>Continue</span>
                  <ArrowRight className="size-3.5" strokeWidth={2.2} aria-hidden="true" />
                </button>
              </form>

              <div className="mt-5 grid grid-cols-1 gap-2 sm:grid-cols-2 lg:grid-cols-4">
                {STILLNESS_CHAPTERS.map((item) => (
                  <button
                    key={item.id}
                    type="button"
                    onClick={() => selectChapter(item)}
                    className="group cursor-pointer rounded-2xl border border-white/[0.08] bg-white/[0.025] p-3.5 text-left transition-all duration-150 hover:border-green/45 hover:bg-green/[0.06]"
                  >
                    <div className="font-mono text-[10px] tracking-[0.14em] text-green/70">
                      {item.roman}
                    </div>
                    <div className="mt-1 text-[13px] font-medium leading-snug text-ink group-hover:text-green-bright">
                      {item.label}
                    </div>
                    <p className="mt-1 text-[11px] leading-relaxed text-ink-dim">
                      {item.shortPrompt}
                    </p>
                  </button>
                ))}
              </div>
            </div>
          </div>
        )}

        {/* STEP 2: Respectful background check-in */}
        {stage === "background" && (
          <div
            key="stage-background"
            className="no-scrollbar animate-fade-in flex-1 overflow-y-auto px-5 py-7 motion-reduce:animate-none sm:px-8 sm:py-10"
          >
            <div className="mx-auto max-w-[600px]">
              <div className="font-mono text-[10px] tracking-[0.2em] text-green/80 uppercase">
                Step 2 of 4 · Listening
              </div>

              <p className="mt-4 border-l-2 border-green/45 pl-4 font-[Georgia,Cambria,'Times_New_Roman',serif] text-[15.5px] leading-[1.8] italic text-ink/90">
                {buildEmpathyReply(chapter, userNote)}
              </p>

              <h2 className="mt-7 font-[Georgia,Cambria,'Times_New_Roman',serif] text-[clamp(22px,3.2vw,28px)] leading-[1.28] font-normal text-[#f4f1ea]">
                What faith or background feels closest to home for you?
              </h2>
              <p className="mt-2 text-[13px] leading-relaxed text-ink-muted">
                Completely optional — everyone arrives with a different story. Sharing helps me speak respectfully and close to home.
              </p>

              <div className="mt-6 grid grid-cols-1 gap-2.5 sm:grid-cols-2">
                {BACKGROUND_PROFILES.filter((b) => b.id !== "unspecified").map((bg) => (
                  <button
                    key={bg.id}
                    type="button"
                    onClick={() => handleSelectBackground(bg)}
                    className="group flex cursor-pointer items-center justify-between rounded-2xl border border-white/[0.09] bg-white/[0.025] px-4 py-3.5 text-left transition-all duration-150 hover:border-green/45 hover:bg-green/[0.06]"
                  >
                    <div>
                      <div className="text-[13.5px] font-medium text-ink group-hover:text-green-bright">
                        {bg.label}
                      </div>
                      <div className="mt-0.5 text-[11.5px] text-ink-dim">
                        {bg.shortHint}
                      </div>
                    </div>
                    <ArrowRight className="size-3.5 text-ink-dim/60 transition-transform group-hover:translate-x-0.5 group-hover:text-green-bright" strokeWidth={2} aria-hidden="true" />
                  </button>
                ))}
              </div>

              <div className="mt-5 text-center">
                <button
                  type="button"
                  onClick={() => handleSelectBackground(findBackground("unspecified"))}
                  className="cursor-pointer font-mono text-[11.5px] text-ink-dim underline decoration-white/15 underline-offset-4 transition-colors hover:text-ink-muted"
                >
                  Skip this step
                </button>
              </div>
            </div>
          </div>
        )}

        {/* STEP 3: Cultural bridge + what the heart needs most */}
        {stage === "need" && (
          <div
            key="stage-need"
            className="no-scrollbar animate-fade-in flex-1 overflow-y-auto px-5 py-7 motion-reduce:animate-none sm:px-8 sm:py-10"
          >
            <div className="mx-auto max-w-[600px]">
              <div className="font-mono text-[10px] tracking-[0.2em] text-green/80 uppercase">
                Step 3 of 4 · A quiet bridge
                {background.id !== "unspecified" ? ` · ${background.label}` : ""}
              </div>

              <p className="mt-4 rounded-2xl border border-white/[0.08] bg-white/[0.03] p-5 font-[Georgia,Cambria,'Times_New_Roman',serif] text-[15px] leading-[1.82] text-ink/90">
                {background.bridge}
              </p>

              <h2 className="mt-7 font-[Georgia,Cambria,'Times_New_Roman',serif] text-[clamp(22px,3.2vw,27px)] leading-[1.28] font-normal text-[#f4f1ea]">
                If you could receive one thing right now, what feels closest?
              </h2>

              <div className="mt-5 space-y-2">
                {NEED_OPTIONS.map((opt) => (
                  <button
                    key={opt.id}
                    type="button"
                    onClick={() => handleSelectNeed(opt)}
                    className="group flex w-full cursor-pointer items-center justify-between rounded-2xl border border-white/[0.09] bg-white/[0.025] px-4 py-3.5 text-left transition-all duration-150 hover:border-green/45 hover:bg-green/[0.06]"
                  >
                    <span className="text-[13.5px] font-medium text-ink group-hover:text-green-bright">
                      {opt.label}
                    </span>
                    <ArrowRight className="size-3.5 text-ink-dim/60 transition-transform group-hover:translate-x-0.5 group-hover:text-green-bright" strokeWidth={2} aria-hidden="true" />
                  </button>
                ))}
              </div>
            </div>
          </div>
        )}

        {/* STEP 4: Gentle Gospel & Path to Know Jesus */}
        {stage === "path" && (
          <div
            key="stage-path"
            className="no-scrollbar animate-fade-in flex-1 overflow-y-auto px-5 py-7 motion-reduce:animate-none sm:px-8 sm:py-9"
          >
            <div className="mx-auto max-w-[640px]">
              <div className="font-mono text-[10px] tracking-[0.2em] text-green/85 uppercase">
                Step 4 of 4 · The Good News &amp; Your Path
              </div>

              <h2 className="mt-2.5 font-[Georgia,Cambria,'Times_New_Roman',serif] text-[clamp(24px,3.4vw,30px)] leading-[1.24] font-normal text-[#f4f1ea]">
                {chapter.openingTitle}
              </h2>

              <p className="mt-2.5 text-[13.5px] leading-relaxed text-ink-muted">
                {need.responseLine}
              </p>

              {/* Tailored Gospel / Kingdom message */}
              <div className="mt-5 rounded-2xl border border-green/25 bg-gradient-to-br from-[#0f1a13] to-[#0b120e] p-5">
                <div className="flex items-center gap-1.5 font-mono text-[10px] tracking-[0.16em] text-green-bright uppercase">
                  <Sparkles className="size-3" strokeWidth={2} aria-hidden="true" />
                  <span>{background.gospelHeadline}</span>
                </div>
                <p className="mt-2.5 font-[Georgia,Cambria,'Times_New_Roman',serif] text-[14.5px] leading-[1.82] text-ink/90">
                  {background.gospelText}
                </p>
                <p className="mt-2.5 font-[Georgia,Cambria,'Times_New_Roman',serif] text-[13.5px] italic text-ink-muted">
                  “{background.gospelVerse.text}”{" "}
                  <span className="not-italic text-green-bright/90">
                    — {background.gospelVerse.reference}
                  </span>
                </p>
              </div>

              {/* Tailored expandable honest question */}
              <div className="mt-3 rounded-2xl border border-white/[0.1] bg-white/[0.025]">
                <button
                  type="button"
                  onClick={() => setQuestionOpen((prev) => !prev)}
                  aria-expanded={questionOpen}
                  className="flex w-full cursor-pointer items-center justify-between gap-3 px-4 py-3 text-left text-[13px] font-medium text-ink/90 transition-colors hover:text-green-bright"
                >
                  <span>{background.honestQuestion.question}</span>
                  <ChevronDown
                    className={`size-4 shrink-0 text-ink-dim transition-transform duration-150 ${
                      questionOpen ? "rotate-180 text-green-bright" : ""
                    }`}
                    strokeWidth={2}
                    aria-hidden="true"
                  />
                </button>
                {questionOpen && (
                  <p className="border-t border-white/[0.07] px-4 py-3 text-[12.5px] leading-[1.7] text-ink-muted">
                    {background.honestQuestion.answer}
                  </p>
                )}
              </div>

              <ol className="mt-5 space-y-3 border-t border-white/[0.08] pt-5">
                {pathSteps.map((s) => (
                  <li key={s.number} className="flex gap-3.5">
                    <span className="mt-0.5 font-mono text-[11px] font-semibold text-green tabular-nums">
                      {s.number}
                    </span>
                    <div className="min-w-0">
                      <div className="text-[13px] font-semibold text-ink">
                        {s.title}
                      </div>
                      <p className="mt-0.5 text-[12.5px] leading-relaxed text-ink-muted">
                        {s.detail}
                      </p>
                    </div>
                  </li>
                ))}
              </ol>

              <div className="mt-6 flex flex-wrap items-center gap-3">
                <button
                  type="button"
                  onClick={() => handleOpenBook()}
                  className="inline-flex min-h-10 cursor-pointer items-center gap-2 rounded-full bg-green px-5 py-2 font-sans text-[13px] font-semibold text-bg transition-colors hover:bg-green-bright"
                >
                  <BookOpen className="size-4" strokeWidth={2.2} aria-hidden="true" />
                  <span>Open Chapter {chapter.roman}</span>
                  <ArrowRight className="size-3.5" strokeWidth={2.2} aria-hidden="true" />
                </button>
                <button
                  type="button"
                  onClick={() => {
                    setStage("book");
                    setContentsOpen(true);
                  }}
                  className="inline-flex min-h-10 cursor-pointer items-center gap-1.5 rounded-full border border-white/[0.14] bg-white/[0.03] px-4 py-2 font-sans text-[12.5px] text-ink-muted transition-colors hover:border-green/45 hover:text-ink"
                >
                  <List className="size-3.5" strokeWidth={2} aria-hidden="true" />
                  <span>Browse all 8 chapters</span>
                </button>
              </div>
              <p className="mt-3 flex flex-wrap items-center gap-x-3 gap-y-1 text-[11px] text-ink-dim/80">
                <span>No pressure — read freely, question honestly, and leave whenever you like.</span>
                <a
                  href={`mailto:${profile.email}?subject=${encodeURIComponent("Stillness — I'd love to talk")}`}
                  className="inline-flex items-center gap-1 font-mono text-green-bright/85 underline decoration-green/35 underline-offset-4 hover:text-green"
                >
                  <Mail className="size-3" strokeWidth={2} aria-hidden="true" />
                  <span>Email Krunal</span>
                </a>
              </p>
            </div>
          </div>
        )}

        {/* STEP 5: Personalized Open Book Reader */}
        {stage === "book" && (
          <div className="relative flex min-h-0 flex-1 flex-col">
            {contentsOpen && (
              <div className="absolute inset-0 z-20 flex flex-col bg-[#080e0a]/96 p-5 backdrop-blur-xl sm:p-7">
                <div className="mb-4 flex items-center justify-between">
                  <div>
                    <div className="font-mono text-[10px] tracking-[0.16em] text-green uppercase">
                      Table of Contents
                    </div>
                    <h2 className="mt-0.5 font-[Georgia,Cambria,'Times_New_Roman',serif] text-xl text-[#f4f1ea]">
                      All Chapters
                    </h2>
                  </div>
                  <button
                    type="button"
                    onClick={() => setContentsOpen(false)}
                    aria-label="Close table of contents"
                    className="flex size-8 cursor-pointer items-center justify-center rounded-full border border-white/15 bg-white/[0.05] text-ink-muted hover:text-ink"
                  >
                    <X className="size-4" strokeWidth={2} aria-hidden="true" />
                  </button>
                </div>
                <div className="no-scrollbar grid flex-1 grid-cols-1 gap-2 overflow-y-auto sm:grid-cols-2">
                  {STILLNESS_CHAPTERS.map((item) => {
                    const active = item.id === chapter.id;
                    return (
                      <button
                        key={item.id}
                        type="button"
                        onClick={() => handleOpenBook(item)}
                        className={`flex cursor-pointer items-center gap-3 rounded-xl border p-3.5 text-left transition-colors ${
                          active
                            ? "border-green/50 bg-green/12 text-ink"
                            : "border-white/[0.08] bg-white/[0.03] text-ink-muted hover:border-green/35 hover:text-ink"
                        }`}
                      >
                        <span className="w-8 shrink-0 font-mono text-[11px] font-semibold text-green">
                          {item.roman}
                        </span>
                        <div className="min-w-0">
                          <div className="truncate text-[13px] font-semibold text-ink">
                            {item.label}
                          </div>
                          <div className="truncate text-[11px] text-ink-dim">
                            {item.openingTitle}
                          </div>
                        </div>
                      </button>
                    );
                  })}
                </div>
              </div>
            )}

            <div
              className="no-scrollbar flex-1 overflow-y-auto px-3 py-4 sm:px-6 sm:py-5"
              onTouchStart={handleTouchStart}
              onTouchEnd={handleTouchEnd}
            >
              <div
                key={`${chapter.id}-${isDesktop ? spreadIndex : pageIndex}`}
                className="animate-fade-in relative mx-auto grid min-h-[420px] max-w-[820px] grid-cols-1 overflow-hidden rounded-[18px] border border-white/[0.12] bg-gradient-to-br from-[#101812] via-[#0c120e] to-[#0f1611] shadow-[0_24px_60px_rgba(0,0,0,0.55),inset_0_1px_0_rgba(255,255,255,0.08)] motion-reduce:animate-none md:min-h-[440px] md:grid-cols-2"
              >
                <div
                  aria-hidden="true"
                  className="pointer-events-none hidden md:absolute md:inset-y-0 md:left-1/2 md:block md:w-8 md:-translate-x-1/2"
                  style={{
                    background:
                      "linear-gradient(90deg, transparent 0%, rgba(0,0,0,0.34) 46%, rgba(255,255,255,0.06) 50%, rgba(0,0,0,0.34) 54%, transparent 100%)"
                  }}
                />

                {isDesktop ? (
                  <>
                    <div className="min-h-[440px] border-r border-white/[0.05]">
                      <BookPageView
                        chapter={chapter}
                        background={background}
                        contactEmail={profile.email}
                        pageIndex={spreadIndex * 2}
                        copiedRef={copiedRef}
                        onCopyVerse={handleCopyVerse}
                        onBackToPath={() => setStage("path")}
                        onOpenContents={() => setContentsOpen(true)}
                      />
                    </div>
                    <div className="min-h-[440px]">
                      <BookPageView
                        chapter={chapter}
                        background={background}
                        contactEmail={profile.email}
                        pageIndex={spreadIndex * 2 + 1}
                        copiedRef={copiedRef}
                        onCopyVerse={handleCopyVerse}
                        onBackToPath={() => setStage("path")}
                        onOpenContents={() => setContentsOpen(true)}
                      />
                    </div>
                  </>
                ) : (
                  <BookPageView
                    chapter={chapter}
                    background={background}
                    contactEmail={profile.email}
                    pageIndex={pageIndex}
                    copiedRef={copiedRef}
                    onCopyVerse={handleCopyVerse}
                    onBackToPath={() => setStage("path")}
                    onOpenContents={() => setContentsOpen(true)}
                  />
                )}
              </div>
            </div>

            <footer className="flex shrink-0 items-center justify-between gap-2 border-t border-white/[0.08] bg-black/30 px-4 py-2.5 select-none sm:px-6">
              <button
                type="button"
                onClick={goPrevPage}
                disabled={!canPrev}
                aria-label="Previous page"
                className="inline-flex h-9 cursor-pointer items-center gap-1 rounded-full border border-white/[0.12] bg-white/[0.04] px-3.5 text-[12px] font-medium text-ink transition-colors hover:border-green/50 hover:text-green-bright disabled:cursor-default disabled:opacity-30 disabled:hover:border-white/[0.12] disabled:hover:text-ink"
              >
                <ChevronLeft className="size-4" strokeWidth={2} aria-hidden="true" />
                <span>Previous</span>
              </button>

              <div className="flex items-center gap-1.5" aria-label="Reading progress">
                {Array.from({ length: isDesktop ? TOTAL_SPREADS : TOTAL_PAGES }).map((_, idx) => {
                  const active = isDesktop ? idx === spreadIndex : idx === pageIndex;
                  return (
                    <button
                      key={idx}
                      type="button"
                      onClick={() => setPageIndex(isDesktop ? idx * 2 : idx)}
                      aria-label={isDesktop ? `Go to spread ${idx + 1}` : `Go to page ${idx + 1}`}
                      className={`h-1.5 cursor-pointer rounded-full transition-all duration-200 ${
                        active ? "w-5 bg-green" : "w-1.5 bg-white/20 hover:bg-white/40"
                      }`}
                    />
                  );
                })}
              </div>

              <button
                type="button"
                onClick={goNextPage}
                disabled={!canNext}
                aria-label="Next page"
                className="inline-flex h-9 cursor-pointer items-center gap-1 rounded-full border border-white/[0.12] bg-white/[0.04] px-3.5 text-[12px] font-medium text-ink transition-colors hover:border-green/50 hover:text-green-bright disabled:cursor-default disabled:opacity-30 disabled:hover:border-white/[0.12] disabled:hover:text-ink"
              >
                <span>Next</span>
                <ChevronRight className="size-4" strokeWidth={2} aria-hidden="true" />
              </button>
            </footer>
          </div>
        )}
      </div>
    </div>
  );
}
