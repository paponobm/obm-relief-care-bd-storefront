"use client";

import { useRef, useState } from "react";
import Link from "next/link";
import type { HealthTip } from "@/lib/store";
import { CATEGORY_HUE } from "@/lib/product-art";
import { bn } from "@/lib/bn-digits";
import { ScrollRow, type ScrollRowHandle } from "@/components/scroll-row";

const DEFAULT_HUE = "#1F7A3A";

// Links to /health-tips/[index] — this admin-ordered array position IS the
// tip's address, same convention as the quiz's problems/subs (no separate
// slug field exists for these admin-curated lists).
function HealthTipCard({ tip, index }: { tip: HealthTip; index: number }) {
  const hue = (tip.categories[0] && CATEGORY_HUE[tip.categories[0]]) || DEFAULT_HUE;

  return (
    <Link
      href={`/health-tips/${index}`}
      className="flex w-[220px] shrink-0 flex-col gap-2 overflow-hidden rounded-card border border-line bg-surface"
    >
      <span className="block h-1" style={{ backgroundColor: hue }} />
      <div className="flex flex-1 flex-col gap-2 px-4 pb-4 pt-1">
        {tip.categories.length > 0 && (
          <div className="flex flex-wrap gap-1">
            {tip.categories.map((category) => {
              const categoryHue = CATEGORY_HUE[category] || DEFAULT_HUE;
              return (
                <span
                  key={category}
                  className="w-fit rounded-md px-2 py-0.5 text-xs font-semibold"
                  style={{ backgroundColor: `${categoryHue}22`, color: categoryHue }}
                >
                  {category}
                </span>
              );
            })}
          </div>
        )}
        <b className="font-display line-clamp-3 flex-1 text-base leading-snug text-ink">{tip.title}</b>
        {tip.readMinutes !== null && (
          <span className="text-xs text-muted">{bn(tip.readMinutes)} মিনিটে পড়ুন</span>
        )}
      </div>
    </Link>
  );
}

// "স্বাস্থ্য টিপস" — admin-entered articles (Settings → Health Tips). Empty
// means the section doesn't render — same honesty rule as Reviews/FlashDeal.
export function HealthTips({ tips }: { tips: HealthTip[] }) {
  const scrollRef = useRef<ScrollRowHandle>(null);
  const [canScroll, setCanScroll] = useState({ left: false, right: false });

  if (tips.length === 0) return null;

  return (
    <section id="health-tips" className="mt-5">
      <div className="mb-3 flex items-center justify-between">
        <h2 className="font-bold text-2xl">
          স্বাস্থ্য <span className="text-leaf">টিপস</span>
        </h2>
        <div className="flex gap-2">
          <button
            type="button"
            aria-label="পেছনে স্ক্রল করুন"
            disabled={!canScroll.left}
            onClick={() => scrollRef.current?.scrollPrev()}
            className="grid h-8 w-8 place-items-center rounded-full border border-line bg-surface text-leaf transition-colors hover:bg-leaf-soft disabled:pointer-events-none disabled:opacity-30"
          >
            <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
              <path d="M15 18l-6-6 6-6" />
            </svg>
          </button>
          <button
            type="button"
            aria-label="সামনে স্ক্রল করুন"
            disabled={!canScroll.right}
            onClick={() => scrollRef.current?.scrollNext()}
            className="grid h-8 w-8 place-items-center rounded-full border border-line bg-surface text-leaf transition-colors hover:bg-leaf-soft disabled:pointer-events-none disabled:opacity-30"
          >
            <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
              <path d="M9 18l6-6-6-6" />
            </svg>
          </button>
        </div>
      </div>
      <ScrollRow ref={scrollRef} onCanScrollChange={setCanScroll}>
        {tips.map((t, i) => (
          <HealthTipCard key={i} tip={t} index={i} />
        ))}
      </ScrollRow>
    </section>
  );
}
