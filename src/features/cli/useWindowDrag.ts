import { useCallback, useEffect, useRef, useState } from "react";

interface Offset {
  x: number;
  y: number;
}

interface Bounds {
  minX: number;
  maxX: number;
  minY: number;
  maxY: number;
}

// Keep draggable title bars strictly below the 28px menu bar, above the floating Dock,
// and horizontally reachable (including Finder's toolbar past its 196px sidebar).
const MENU_BAR_HEIGHT = 28;
const DOCK_HEADER_CLEARANCE = 128;
const MIN_VISIBLE_FROM_LEFT = 220;
const MIN_VISIBLE_FROM_RIGHT = 320;

function computeBounds(el: HTMLElement | null, currentOffset: Offset): Bounds {
  const vw = window.innerWidth;
  const vh = window.innerHeight;

  if (!el) {
    const fallbackX = Math.max(120, Math.floor(vw * 0.35));
    const fallbackY = Math.max(0, Math.floor(vh * 0.2));
    return { minX: -fallbackX, maxX: fallbackX, minY: 0, maxY: fallbackY };
  }

  const rect = el.getBoundingClientRect();
  const baseLeft = rect.left - currentOffset.x;
  const baseTop = rect.top - currentOffset.y;

  const keepRight = Math.min(MIN_VISIBLE_FROM_LEFT, rect.width);
  const keepLeft = Math.min(MIN_VISIBLE_FROM_RIGHT, rect.width);
  const minLeft = keepRight - rect.width;
  const maxLeft = vw - keepLeft;
  const minX = minLeft - baseLeft;
  const maxX = Math.max(minX, maxLeft - baseLeft);

  const minTop = MENU_BAR_HEIGHT;
  const maxTop = Math.max(minTop, vh - DOCK_HEADER_CLEARANCE);
  const minY = minTop - baseTop;
  const maxY = Math.max(minY, maxTop - baseTop);

  return { minX, maxX, minY, maxY };
}

function clamp(val: number, min: number, max: number): number {
  return Math.max(min, Math.min(max, val));
}

export function useWindowDrag(enabled: boolean) {
  const [offset, setOffset] = useState<Offset>({ x: 0, y: 0 });
  const [isDragging, setIsDragging] = useState(false);
  const windowRef = useRef<HTMLDivElement | null>(null);
  const dragStateRef = useRef<{
    startX: number;
    startY: number;
    originX: number;
    originY: number;
    bounds: Bounds;
  } | null>(null);

  const resetPosition = useCallback(() => {
    setOffset({ x: 0, y: 0 });
  }, []);

  const handlePointerDown = useCallback(
    (e: React.PointerEvent<HTMLElement>) => {
      if (!enabled || e.button !== 0) return;
      if (typeof window === "undefined" || !window.matchMedia("(min-width: 768px)").matches) {
        return;
      }
      const target = e.target as HTMLElement | null;
      if (target?.closest("button, a, input, textarea, select")) return;

      const bounds = computeBounds(windowRef.current, offset);
      dragStateRef.current = {
        startX: e.clientX,
        startY: e.clientY,
        originX: offset.x,
        originY: offset.y,
        bounds
      };
      setIsDragging(true);
    },
    [enabled, offset]
  );

  useEffect(() => {
    if (!isDragging) return;

    const handleMove = (e: PointerEvent) => {
      const state = dragStateRef.current;
      if (!state) return;
      const nextX = clamp(state.originX + (e.clientX - state.startX), state.bounds.minX, state.bounds.maxX);
      const nextY = clamp(state.originY + (e.clientY - state.startY), state.bounds.minY, state.bounds.maxY);
      setOffset({ x: nextX, y: nextY });
    };

    const handleUp = () => {
      dragStateRef.current = null;
      setIsDragging(false);
    };

    window.addEventListener("pointermove", handleMove);
    window.addEventListener("pointerup", handleUp);
    window.addEventListener("pointercancel", handleUp);
    window.addEventListener("blur", handleUp);
    return () => {
      window.removeEventListener("pointermove", handleMove);
      window.removeEventListener("pointerup", handleUp);
      window.removeEventListener("pointercancel", handleUp);
      window.removeEventListener("blur", handleUp);
    };
  }, [isDragging]);

  useEffect(() => {
    const handleResize = () => {
      setOffset((prev) => {
        if (prev.x === 0 && prev.y === 0) return prev;
        const bounds = computeBounds(windowRef.current, prev);
        const nextX = clamp(prev.x, bounds.minX, bounds.maxX);
        const nextY = clamp(prev.y, bounds.minY, bounds.maxY);
        return nextX === prev.x && nextY === prev.y ? prev : { x: nextX, y: nextY };
      });
    };

    window.addEventListener("resize", handleResize);
    return () => window.removeEventListener("resize", handleResize);
  }, []);

  return {
    windowRef,
    offset,
    isDragging,
    resetPosition,
    dragHandleProps: {
      onPointerDown: handlePointerDown
    }
  };
}
