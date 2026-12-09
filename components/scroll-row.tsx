"use client";

import { forwardRef, useCallback, useEffect, useImperativeHandle, useRef, useState, type ReactNode } from "react";

export type ScrollRowHandle = {
  scrollPrev: () => void;
  scrollNext: () => void;
};

// Hides the native scrollbar and lets the row be driven by: touch swipe
// (default), hover + vertical mouse-wheel (converted to horizontal here),
// prev/next buttons a section builds next to its own heading (see
// HealthTips) using the `scrollPrev`/`scrollNext` exposed via ref and the
// scroll position reported through `onCanScrollChange`, and — when `bar` is
// set (Recently Viewed, which has no heading buttons) — a themed
// click-to-jump/drag-to-scrub progress bar drawn below the row.
export const ScrollRow = forwardRef<
  ScrollRowHandle,
  {
    children: ReactNode;
    className?: string;
    bar?: boolean;
    onCanScrollChange?: (canScroll: { left: boolean; right: boolean }) => void;
  }
>(function ScrollRow({ children, className = "", bar = false, onCanScrollChange }, ref) {
  const trackRef = useRef<HTMLDivElement>(null);
  const barRef = useRef<HTMLDivElement>(null);
  const [thumb, setThumb] = useState({ width: 100, left: 0 });

  const update = useCallback(() => {
    const el = trackRef.current;
    if (!el) return;
    const { scrollWidth, clientWidth, scrollLeft } = el;
    if (scrollWidth <= clientWidth + 1) {
      setThumb({ width: 100, left: 0 });
      onCanScrollChange?.({ left: false, right: false });
      return;
    }
    const width = (clientWidth / scrollWidth) * 100;
    const left = (scrollLeft / (scrollWidth - clientWidth)) * (100 - width);
    setThumb({ width, left });
    onCanScrollChange?.({ left: scrollLeft > 2, right: scrollLeft < scrollWidth - clientWidth - 2 });
  }, [onCanScrollChange]);

  useEffect(() => {
    update();
    window.addEventListener("resize", update);
    return () => window.removeEventListener("resize", update);
  }, [update]);

  const handleWheel = (e: React.WheelEvent<HTMLDivElement>) => {
    const el = trackRef.current;
    if (!el || el.scrollWidth <= el.clientWidth + 1) return;
    if (Math.abs(e.deltaY) <= Math.abs(e.deltaX)) return;
    el.scrollLeft += e.deltaY;
    e.preventDefault();
  };

  const scrubTo = (clientX: number) => {
    const el = trackRef.current;
    const barEl = barRef.current;
    if (!el || !barEl) return;
    const rect = barEl.getBoundingClientRect();
    const ratio = Math.min(1, Math.max(0, (clientX - rect.left) / rect.width));
    el.scrollLeft = ratio * (el.scrollWidth - el.clientWidth);
  };

  const handleBarPointerDown = (e: React.PointerEvent<HTMLDivElement>) => {
    e.currentTarget.setPointerCapture(e.pointerId);
    scrubTo(e.clientX);
  };
  const handleBarPointerMove = (e: React.PointerEvent<HTMLDivElement>) => {
    if (e.buttons !== 1) return;
    scrubTo(e.clientX);
  };

  const page = (dir: 1 | -1) => {
    const el = trackRef.current;
    if (!el) return;
    el.scrollBy({ left: dir * el.clientWidth * 0.8, behavior: "smooth" });
  };

  useImperativeHandle(ref, () => ({
    scrollPrev: () => page(-1),
    scrollNext: () => page(1),
  }));

  return (
    <div>
      <div
        ref={trackRef}
        onScroll={update}
        onWheel={handleWheel}
        className={`scrollbar-none flex gap-3 overflow-x-auto pb-1 ${className}`}
      >
        {children}
      </div>
      {bar && thumb.width < 100 && (
        <div
          ref={barRef}
          onPointerDown={handleBarPointerDown}
          onPointerMove={handleBarPointerMove}
          className="relative mx-1 mt-2 h-[5px] cursor-pointer touch-none overflow-hidden rounded-full bg-leaf-soft"
        >
          <div
            className="absolute inset-y-0 rounded-full bg-gradient-to-r from-leaf to-leaf-deep"
            style={{ width: `${thumb.width}%`, left: `${thumb.left}%` }}
          />
        </div>
      )}
    </div>
  );
});
