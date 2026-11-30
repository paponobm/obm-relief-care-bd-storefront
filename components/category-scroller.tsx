"use client";

import { useRef, type ReactNode } from "react";

// Wraps the category pill row with scroll affordances — a phone swipes it
// natively (the edge fade is the only hint needed there), but a desktop
// mouse has no equivalent gesture, so big screens get real ‹ › buttons
// instead. `children` are the (server-rendered) category <Link>s
// themselves — this wrapper only owns the scroll behavior, not the links.
export function CategoryScroller({ children }: { children: ReactNode }) {
  const trackRef = useRef<HTMLElement>(null);

  function scroll(direction: 1 | -1) {
    trackRef.current?.scrollBy({ left: direction * 240, behavior: "smooth" });
  }

  return (
    <div className="relative min-w-0 flex-1">
      <button
        type="button"
        onClick={() => scroll(-1)}
        aria-label="আগের ক্যাটাগরি"
        className="absolute left-0 top-1/2 z-10 hidden h-7 w-7 -translate-y-1/2 place-items-center rounded-full border border-line bg-surface text-sm shadow sm:grid"
      >
        ‹
      </button>
      <nav ref={trackRef} className="scrollbar-none flex gap-2 overflow-x-auto pb-1 sm:px-9">
        {children}
      </nav>
      {/* Phone only — the fade alone wasn't a clear enough "there's more"
          cue, so a small right-pointing chevron sits on top of it; tapping
          it scrolls just like the desktop button below. */}
      <div className="pointer-events-none absolute inset-y-0 right-0 flex w-8 items-center justify-end bg-gradient-to-l from-bg to-transparent sm:hidden">
        <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round" className="text-muted">
          <path d="m9 6 6 6-6 6" />
        </svg>
      </div>
      <button
        type="button"
        onClick={() => scroll(1)}
        aria-label="পরের ক্যাটাগরি"
        className="absolute right-0 top-1/2 z-10 hidden h-7 w-7 -translate-y-1/2 place-items-center rounded-full border border-line bg-surface text-sm shadow sm:grid"
      >
        ›
      </button>
    </div>
  );
}
