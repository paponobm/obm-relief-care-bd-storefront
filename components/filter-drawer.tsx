"use client";

import Link from "next/link";
import { useEffect, useRef, useState } from "react";
import { PriceRangeSlider } from "./price-range-slider";

// The products page's price filter. On desktop there's room for it to just
// sit open on the page, like before this was ever tucked behind a button —
// on a phone screen is too tight for that, so it stays behind a "ফিল্টার"
// pill there, opening as a dropdown anchored right under it (not a
// full-screen modal/sheet) — closes on an outside click. `active` just
// lights up the pill (no real filter logic here) when the URL's
// minPrice/maxPrice narrows the full bounds.
export function FilterDrawer({
  bounds,
  initialMin,
  initialMax,
  categoryId,
  search,
  active,
  basePath = "/products",
}: {
  bounds: { min: number; max: number };
  initialMin: number;
  initialMax: number;
  categoryId?: string;
  search?: string;
  active: boolean;
  // See PriceRangeSlider — the clean /category/[slug] page's own path.
  basePath?: string;
}) {
  const [open, setOpen] = useState(false);
  const rootRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (!open) return;
    function onClickOutside(e: MouseEvent) {
      if (rootRef.current && !rootRef.current.contains(e.target as Node)) setOpen(false);
    }
    document.addEventListener("mousedown", onClickOutside);
    return () => document.removeEventListener("mousedown", onClickOutside);
  }, [open]);

  // Same category/search, just without minPrice/maxPrice — resets the
  // price filter back to the full bounds without losing where the customer
  // already was (category page, or a search's results).
  function clearHref() {
    const qs = new URLSearchParams();
    if (basePath === "/products" && categoryId) qs.set("category", categoryId);
    if (search) qs.set("search", search);
    const s = qs.toString();
    return s ? `${basePath}?${s}` : basePath;
  }

  return (
    <div>
      {/* Desktop/tablet — always open, no button needed. */}
      <div className="hidden rounded-card border border-line bg-surface p-4 sm:block">
        <PriceRangeSlider
          bounds={bounds}
          initialMin={initialMin}
          initialMax={initialMax}
          categoryId={categoryId}
          search={search}
          basePath={basePath}
        />
      </div>

      {/* Phone — tucked behind the pill + dropdown. */}
      <div className="flex shrink-0 items-center justify-end gap-2 sm:hidden">
        {active && (
          <Link href={clearHref()} className="text-sm font-medium text-muted underline underline-offset-2">
            মুছুন
          </Link>
        )}
        <div ref={rootRef} className="relative shrink-0">
          <button
            type="button"
            onClick={() => setOpen((v) => !v)}
            className={`flex items-center gap-1.5 rounded-full border px-3 py-1.5 text-sm font-medium ${
              active ? "border-leaf bg-leaf text-white" : "border-line text-ink"
            }`}
          >
            <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round">
              <line x1="4" y1="7" x2="20" y2="7" />
              <circle cx="9" cy="7" r="2" fill="currentColor" stroke="none" />
              <line x1="4" y1="14" x2="20" y2="14" />
              <circle cx="16" cy="14" r="2" fill="currentColor" stroke="none" />
            </svg>
            ফিল্টার
          </button>

          {open && (
            <div
              role="dialog"
              aria-label="ফিল্টার"
              className="absolute right-0 top-full z-20 mt-2 w-72 rounded-card border border-line bg-surface p-4 shadow-lg"
            >
              <PriceRangeSlider
                bounds={bounds}
                initialMin={initialMin}
                initialMax={initialMax}
                categoryId={categoryId}
                search={search}
                basePath={basePath}
              />
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
