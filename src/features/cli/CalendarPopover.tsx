import { useEffect, useMemo, useRef, useState } from "react";
import { ChevronLeft, ChevronRight } from "lucide-react";

const WEEKDAYS = ["Su", "Mo", "Tu", "We", "Th", "Fr", "Sa"] as const;

interface CalendarMenuProps {
  now: Date;
  use24h: boolean;
  onToggle24h: () => void;
  label: string;
  compactLabel: string;
}

interface CalendarCell {
  date: Date;
  inCurrentMonth: boolean;
}

function buildMonthGrid(year: number, month: number): CalendarCell[] {
  const firstOfMonth = new Date(year, month, 1);
  const startDayOfWeek = firstOfMonth.getDay();
  const daysInMonth = new Date(year, month + 1, 0).getDate();
  const daysInPrevMonth = new Date(year, month, 0).getDate();

  const cells: CalendarCell[] = [];

  for (let i = startDayOfWeek - 1; i >= 0; i -= 1) {
    cells.push({
      date: new Date(year, month - 1, daysInPrevMonth - i),
      inCurrentMonth: false
    });
  }

  for (let day = 1; day <= daysInMonth; day += 1) {
    cells.push({
      date: new Date(year, month, day),
      inCurrentMonth: true
    });
  }

  const remaining = 42 - cells.length;
  for (let day = 1; day <= remaining; day += 1) {
    cells.push({
      date: new Date(year, month + 1, day),
      inCurrentMonth: false
    });
  }

  return cells;
}

function isSameDay(a: Date, b: Date): boolean {
  return (
    a.getFullYear() === b.getFullYear() &&
    a.getMonth() === b.getMonth() &&
    a.getDate() === b.getDate()
  );
}

export function CalendarMenu({ now, use24h, onToggle24h, label, compactLabel }: CalendarMenuProps) {
  const [open, setOpen] = useState(false);
  const [viewYear, setViewYear] = useState(() => now.getFullYear());
  const [viewMonth, setViewMonth] = useState(() => now.getMonth());
  const [selectedDate, setSelectedDate] = useState<Date>(() => now);
  const containerRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (!open) return;

    const handlePointerDown = (e: MouseEvent) => {
      if (containerRef.current && !containerRef.current.contains(e.target as Node)) {
        setOpen(false);
      }
    };
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") {
        setOpen(false);
      }
    };

    window.addEventListener("mousedown", handlePointerDown);
    window.addEventListener("keydown", handleKeyDown);
    return () => {
      window.removeEventListener("mousedown", handlePointerDown);
      window.removeEventListener("keydown", handleKeyDown);
    };
  }, [open]);

  const cells = useMemo(() => buildMonthGrid(viewYear, viewMonth), [viewYear, viewMonth]);
  const monthTitle = new Date(viewYear, viewMonth, 1).toLocaleDateString("en-US", {
    month: "long",
    year: "numeric"
  });
  const isCurrentMonth =
    viewYear === now.getFullYear() && viewMonth === now.getMonth();

  const toggleOpen = () => {
    setOpen((prev) => {
      const next = !prev;
      if (next) {
        setViewYear(now.getFullYear());
        setViewMonth(now.getMonth());
        setSelectedDate(now);
      }
      return next;
    });
  };

  const goPrevMonth = () => {
    if (viewMonth === 0) {
      setViewYear((y) => y - 1);
      setViewMonth(11);
    } else {
      setViewMonth((m) => m - 1);
    }
  };

  const goNextMonth = () => {
    if (viewMonth === 11) {
      setViewYear((y) => y + 1);
      setViewMonth(0);
    } else {
      setViewMonth((m) => m + 1);
    }
  };

  const goToday = () => {
    setViewYear(now.getFullYear());
    setViewMonth(now.getMonth());
    setSelectedDate(now);
  };

  const selectedLabel = selectedDate.toLocaleDateString("en-US", {
    weekday: "short",
    month: "short",
    day: "numeric",
    year: "numeric"
  });

  return (
    <div ref={containerRef} className="flex items-center sm:relative">
      <button
        type="button"
        onClick={toggleOpen}
        aria-expanded={open}
        aria-haspopup="dialog"
        aria-label="Open calendar"
        title="Open calendar"
        className={`h-6 w-auto cursor-pointer rounded px-1.5 text-right font-medium whitespace-nowrap tabular-nums text-ink/90 transition-colors hover:bg-white/[0.12] focus-visible:outline-2 focus-visible:outline-offset-0 focus-visible:outline-green-bright sm:w-[162px] sm:px-2 ${
          open ? "bg-white/[0.14]" : ""
        }`}
      >
        <span className="sm:hidden">{compactLabel}</span>
        <span className="hidden sm:inline">{label}</span>
      </button>

      {open && (
        <div
          role="dialog"
          aria-label="Calendar"
          className="animate-mac-open absolute top-8 right-2 z-50 w-[min(280px,calc(100vw-16px))] origin-top-right rounded-[18px] border border-white/[0.18] bg-[#0b120e]/92 p-3 font-sans text-ink shadow-[0_24px_60px_rgba(0,0,0,0.72),inset_0_1px_0_rgba(255,255,255,0.2)] backdrop-blur-2xl backdrop-saturate-150 motion-reduce:animate-none sm:right-0 sm:w-[280px]"
        >
          {/* Month / year header with prev & next navigation */}
          <div className="mb-2.5 flex items-center justify-between px-1">
            <div className="text-[13.5px] font-semibold tracking-[-0.01em] text-ink">
              {monthTitle}
            </div>
            <div className="flex items-center gap-0.5">
              {!isCurrentMonth && (
                <button
                  type="button"
                  onClick={goToday}
                  className="mr-1 cursor-pointer rounded-md border border-white/12 bg-white/[0.06] px-1.5 py-0.5 text-[10.5px] font-medium text-green-bright transition-colors hover:border-green/50 hover:bg-green/12"
                >
                  Today
                </button>
              )}
              <button
                type="button"
                onClick={goPrevMonth}
                aria-label="Previous month"
                className="flex size-6 cursor-pointer items-center justify-center rounded-md text-ink-muted transition-colors hover:bg-white/[0.1] hover:text-ink"
              >
                <ChevronLeft className="size-3.5" strokeWidth={2.2} aria-hidden="true" />
              </button>
              <button
                type="button"
                onClick={goNextMonth}
                aria-label="Next month"
                className="flex size-6 cursor-pointer items-center justify-center rounded-md text-ink-muted transition-colors hover:bg-white/[0.1] hover:text-ink"
              >
                <ChevronRight className="size-3.5" strokeWidth={2.2} aria-hidden="true" />
              </button>
            </div>
          </div>

          {/* Weekday headings */}
          <div className="mb-1 grid grid-cols-7 text-center text-[10.5px] font-semibold tracking-[0.04em] text-ink-dim">
            {WEEKDAYS.map((day) => (
              <div key={day} className="py-0.5">
                {day}
              </div>
            ))}
          </div>

          {/* 6x7 day grid */}
          <div className="grid grid-cols-7 gap-y-0.5 text-center text-[12px] tabular-nums">
            {cells.map((cell) => {
              const isToday = isSameDay(cell.date, now);
              const isSelected = isSameDay(cell.date, selectedDate);
              return (
                <button
                  key={cell.date.toISOString()}
                  type="button"
                  onClick={() => {
                    setSelectedDate(cell.date);
                    if (!cell.inCurrentMonth) {
                      setViewYear(cell.date.getFullYear());
                      setViewMonth(cell.date.getMonth());
                    }
                  }}
                  aria-label={cell.date.toLocaleDateString("en-US", {
                    weekday: "long",
                    month: "long",
                    day: "numeric",
                    year: "numeric"
                  })}
                  aria-pressed={isSelected}
                  className={`mx-auto flex size-8 cursor-pointer items-center justify-center rounded-full transition-colors duration-150 ${
                    isToday
                      ? "bg-green font-semibold text-bg shadow-[0_0_12px_rgba(139,255,0,0.4)]"
                      : isSelected
                        ? "bg-white/[0.12] font-medium text-green-bright ring-1 ring-green/60"
                        : cell.inCurrentMonth
                          ? "text-ink/90 hover:bg-white/[0.1]"
                          : "text-ink-dim/45 hover:bg-white/[0.06] hover:text-ink-dim"
                  }`}
                >
                  {cell.date.getDate()}
                </button>
              );
            })}
          </div>

          {/* Footer: selected date + explicit 12h/24h toggle */}
          <div className="mt-2.5 flex items-center justify-between border-t border-white/[0.1] px-1 pt-2 text-[11px]">
            <span className="text-ink-dim">{selectedLabel}</span>
            <button
              type="button"
              onClick={onToggle24h}
              aria-label={`Switch to ${use24h ? "12-hour" : "24-hour"} clock`}
              className="cursor-pointer rounded-md border border-white/12 bg-white/[0.05] px-2 py-0.5 font-mono text-[10.5px] text-ink-muted transition-colors hover:border-green/50 hover:text-green-bright"
            >
              {use24h ? "24h" : "12h"}
            </button>
          </div>
        </div>
      )}
    </div>
  );
}
