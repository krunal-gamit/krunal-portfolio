import { useCallback, useEffect, useRef, useState } from "react";

interface Offset {
  x: number;
  y: number;
}

export function useWindowDrag(enabled: boolean) {
  const [offset, setOffset] = useState<Offset>({ x: 0, y: 0 });
  const [isDragging, setIsDragging] = useState(false);
  const dragStateRef = useRef<{
    startX: number;
    startY: number;
    originX: number;
    originY: number;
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

      dragStateRef.current = {
        startX: e.clientX,
        startY: e.clientY,
        originX: offset.x,
        originY: offset.y
      };
      setIsDragging(true);
    },
    [enabled, offset.x, offset.y]
  );

  useEffect(() => {
    if (!isDragging) return;

    const handleMove = (e: PointerEvent) => {
      const state = dragStateRef.current;
      if (!state) return;
      const maxX = Math.max(120, Math.floor(window.innerWidth * 0.42));
      const maxY = Math.max(80, Math.floor(window.innerHeight * 0.36));
      const nextX = Math.max(-maxX, Math.min(maxX, state.originX + (e.clientX - state.startX)));
      const nextY = Math.max(-maxY, Math.min(maxY, state.originY + (e.clientY - state.startY)));
      setOffset({ x: nextX, y: nextY });
    };

    const handleUp = () => {
      dragStateRef.current = null;
      setIsDragging(false);
    };

    window.addEventListener("pointermove", handleMove);
    window.addEventListener("pointerup", handleUp);
    window.addEventListener("pointercancel", handleUp);
    return () => {
      window.removeEventListener("pointermove", handleMove);
      window.removeEventListener("pointerup", handleUp);
      window.removeEventListener("pointercancel", handleUp);
    };
  }, [isDragging]);

  return {
    offset,
    isDragging,
    resetPosition,
    dragHandleProps: {
      onPointerDown: handlePointerDown
    }
  };
}
