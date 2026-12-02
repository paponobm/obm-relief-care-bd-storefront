"use client";

import { useEffect, useRef, type ReactNode } from "react";

// A phone screen doesn't have room to show every category at once, so it
// keeps the original horizontal-scroll row (native swipe + an edge-fade
// "there's more" chevron hint). A large screen has the room, so instead of
// scrolling it wraps every category onto as many rows as it takes, each
// pill sized to its own name. `children` are the (server-rendered) category
// <Link>s themselves — this wrapper only owns the layout, not the links.
export function CategoryScroller({ children }: { children: ReactNode }) {
  const navRef = useRef<HTMLElement>(null);

  // Landing on /products?category=X directly (e.g. from the homepage's
  // category grid) can select a pill further right than the row's visible
  // width — without this it's scrolled off-screen, so the active category
  // looks unselected even though the page title/grid below are filtered.
  useEffect(() => {
    // Deferred a frame — right after mount/hydration the row can still be at
    // its pre-layout width, so scrolling immediately sometimes measured a
    // stale (too-narrow) size and left the pill short of actually centered.
    const raf = requestAnimationFrame(() => {
      const active = navRef.current?.querySelector('[data-active="true"]');
      active?.scrollIntoView({ behavior: "smooth", inline: "center", block: "nearest" });
    });
    return () => cancelAnimationFrame(raf);
  }, [children]);

  return (
    <div className="relative min-w-0 flex-1">
      <nav ref={navRef} className="scrollbar-none flex gap-2 overflow-x-auto pb-1 sm:flex-wrap sm:overflow-visible sm:pb-0">
        {children}
      </nav>
      {/* Phone only — the fade alone wasn't a clear enough "there's more"
          cue, so a small right-pointing chevron sits on top of it. */}
      <div className="pointer-events-none absolute inset-y-0 right-0 flex w-8 items-center justify-end bg-gradient-to-l from-bg to-transparent sm:hidden">
        <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round" className="text-muted">
          <path d="m9 6 6 6-6 6" />
        </svg>
      </div>
    </div>
  );
}
