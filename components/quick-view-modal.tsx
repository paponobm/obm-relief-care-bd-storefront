"use client";

import Link from "next/link";
import { useEffect, useRef, useState } from "react";
import { AddToCart } from "./add-to-cart";
import { ProductArt } from "./product-art";
import { bn } from "@/lib/bn-digits";
import { bnTaka, importCountry } from "./product-deal-card";
import { CountryFlag } from "./country-flag";
import type { PublicProduct } from "@/lib/store";

// Mounted once (see layout.tsx) — listens for QuickViewTrigger's event
// instead of taking the product as a prop, so any product card anywhere in
// the tree can open it without threading state through every page in
// between. Same product object the card already had (list endpoints already
// return everything AddToCart needs — price, variants, specs, stock), so
// opening this never costs an extra fetch.
export function QuickViewModal({ customerCarePhone }: { customerCarePhone: string | null }) {
  const [product, setProduct] = useState<PublicProduct | null>(null);
  // The list QuickViewTrigger was given (its own grid/strip), so the ‹ ›
  // arrows below can step through the same products the customer was
  // already browsing — null whenever the trigger that opened this didn't
  // pass one (or only had one item), which just hides the arrows.
  const [list, setList] = useState<PublicProduct[] | null>(null);
  // Defaults to the product's own thumbnail; AddToCart's onVariantChange
  // below swaps it to whichever variant is picked (when that variant has
  // its own photo).
  const [activeImage, setActiveImage] = useState<string | null>(null);
  // Tracks whether this open modal has pushed its own history entry, so the
  // phone's hardware/gesture back button closes the modal instead of
  // leaving the page underneath it — without this, the modal has no history
  // entry of its own and "back" jumps straight to whatever page was open
  // before this one (e.g. the homepage).
  const pushedHistoryRef = useRef(false);

  useEffect(() => {
    function onQuickView(e: Event) {
      const { product: p, list: l } = (e as CustomEvent<{ product: PublicProduct; list?: PublicProduct[] }>).detail;
      setProduct(p);
      setList(l && l.length > 1 ? l : null);
      setActiveImage(p.thumbnailUrl);
      if (!pushedHistoryRef.current) {
        window.history.pushState({ quickView: true }, "");
        pushedHistoryRef.current = true;
      }
    }
    window.addEventListener("relief-care:quick-view", onQuickView);
    return () => window.removeEventListener("relief-care:quick-view", onQuickView);
  }, []);

  useEffect(() => {
    // Fired by AddToCart's "এখনই কিনুন" (Buy Now) just before it navigates
    // to /checkout — this modal otherwise stays mounted/visible on top of
    // the new page, since it lives in the root layout and never unmounts
    // on its own across a route change.
    function onClose() {
      if (pushedHistoryRef.current) {
        pushedHistoryRef.current = false;
        window.history.back();
      }
      setProduct(null);
    }
    window.addEventListener("relief-care:close-quick-view", onClose);
    return () => window.removeEventListener("relief-care:close-quick-view", onClose);
  }, []);

  // The actual back-button/gesture handler — closes the modal instead of
  // letting the browser leave the page it's layered on top of.
  useEffect(() => {
    function onPopState() {
      if (!pushedHistoryRef.current) return;
      pushedHistoryRef.current = false;
      setProduct(null);
      setList(null);
    }
    window.addEventListener("popstate", onPopState);
    return () => window.removeEventListener("popstate", onPopState);
  }, []);

  // Background stays put behind the drawer elsewhere on this site, but a
  // centered preview reads better pinned in place while it's open.
  useEffect(() => {
    if (!product) return;
    const prev = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    return () => {
      document.body.style.overflow = prev;
    };
  }, [product]);

  // ← / → step through the same list the ‹ › buttons below do — same
  // sibling-product list, just from the keyboard.
  useEffect(() => {
    if (!product || !list) return;
    function onKeyDown(e: KeyboardEvent) {
      const idx = list!.findIndex((p) => p.productId === product!.productId);
      if (e.key === "ArrowLeft" && idx > 0) goTo(idx - 1);
      else if (e.key === "ArrowRight" && idx > -1 && idx < list!.length - 1) goTo(idx + 1);
    }
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [product, list]);

  if (!product) return null;

  function close() {
    if (pushedHistoryRef.current) {
      pushedHistoryRef.current = false;
      window.history.back();
    }
    setProduct(null);
    setList(null);
  }

  // Used when a click is about to navigate to a brand-new URL (category
  // badge, "বিস্তারিত দেখুন") instead of just dismissing the modal — calling
  // history.back() here would race with that navigation's own history push
  // (both changing history at once), which was silently sending the browser
  // back to whatever page was open before the modal instead of forward to
  // the clicked link. The modal's own pushed history entry is simply left
  // behind at the same URL; harmless, since this state is already reset.
  function closeForNavigation() {
    pushedHistoryRef.current = false;
    setProduct(null);
    setList(null);
  }

  // -1 when the list has since changed under it (e.g. "load more" never
  // removes items, but a search re-filter could) — showPrev/showNext below
  // both read as false in that case, same as having no list at all.
  const index = list ? list.findIndex((p) => p.productId === product.productId) : -1;
  const showPrev = list !== null && index > 0;
  const showNext = list !== null && index > -1 && index < list.length - 1;

  function goTo(nextIndex: number) {
    if (!list) return;
    const next = list[nextIndex];
    if (!next) return;
    setProduct(next);
    setActiveImage(next.thumbnailUrl);
  }

  const category = product.category ?? product.categories?.[0] ?? null;
  const origin = importCountry(product);
  const discount =
    product.compareAtPrice && product.compareAtPrice > product.price
      ? Math.round(((product.compareAtPrice - product.price) / product.compareAtPrice) * 100)
      : 0;

  return (
    <div
      onClick={close}
      aria-hidden
      className="fixed inset-0 z-[95] flex items-end justify-center bg-black/50 sm:items-center sm:p-4"
    >
      <div
        onClick={(e) => e.stopPropagation()}
        role="dialog"
        aria-modal="true"
        aria-label={product.name}
        className="relative max-h-[94vh] w-full max-w-md overflow-y-auto rounded-t-card bg-surface p-5 sm:max-w-5xl sm:rounded-card sm:p-8"
      >
        <button
          type="button"
          onClick={close}
          aria-label="বন্ধ করুন"
          className="absolute right-3 top-3 z-10 grid h-8 w-8 place-items-center rounded-full bg-bg text-lg text-ink"
        >
          ×
        </button>

        <div className="sm:flex sm:gap-6">
          <div className="relative mb-3 sm:mb-0 sm:w-96 sm:flex-shrink-0">
            <div className="relative mx-auto aspect-square w-full max-w-[220px] overflow-hidden rounded-xl bg-leaf-soft sm:mx-0 sm:max-w-none">
              <ProductArt name={product.name} categoryName={category?.name ?? null} thumbnailUrl={activeImage} />
            </div>
            {showPrev && (
              <button
                type="button"
                onClick={(e) => {
                  e.stopPropagation();
                  goTo(index - 1);
                }}
                aria-label="আগের পণ্য"
                className="absolute bottom-3 left-0 z-10 grid h-9 w-9 place-items-center rounded-full bg-leaf text-xl text-white shadow-lg sm:fixed sm:bottom-auto sm:left-4 sm:top-1/2 sm:z-[96] sm:h-10 sm:w-10 sm:-translate-y-1/2"
              >
                ‹
              </button>
            )}
            {showNext && (
              <button
                type="button"
                onClick={(e) => {
                  e.stopPropagation();
                  goTo(index + 1);
                }}
                aria-label="পরের পণ্য"
                className="absolute bottom-3 right-0 z-10 grid h-9 w-9 place-items-center rounded-full bg-leaf text-xl text-white shadow-lg sm:fixed sm:bottom-auto sm:right-4 sm:top-1/2 sm:z-[96] sm:h-10 sm:w-10 sm:-translate-y-1/2"
              >
                ›
              </button>
            )}
          </div>

          <div className="flex flex-col gap-3 sm:flex-1">
          <div className="flex flex-wrap gap-2">
            {category && (
              <Link
                href={`/products?category=${category.id}`}
                onClick={(e) => {
                  e.stopPropagation();
                  closeForNavigation();
                }}
                className="w-fit rounded-md bg-leaf-soft px-2 py-0.5 text-sm font-semibold text-leaf-deep"
              >
                {category.name}
              </Link>
            )}
            {origin && (
              <span className="inline-flex w-fit items-center gap-1 rounded-md bg-amber-soft px-2 py-0.5 text-sm font-semibold text-amber-deep">
                <CountryFlag country={origin} />
                {origin}-এ তৈরি
              </span>
            )}
          </div>

          <h2 className="font-display text-xl leading-tight">{product.name}</h2>

          {/* A variant product's real price depends on which variant is
              picked, so AddToCart (below) owns that display reactively —
              same reasoning as the full product page. */}
          {!product.hasVariants && (
            <div className="num flex items-baseline gap-2">
              <b className="font-display text-xl text-amber-deep">{bnTaka(product.price)}</b>
              {discount > 0 && (
                <>
                  <s className="text-sm text-muted">{bnTaka(product.compareAtPrice!)}</s>
                  <span className="rounded-md bg-amber-soft px-2 py-0.5 text-xs font-semibold text-amber-deep">
                    {bn(discount)}% ছাড়
                  </span>
                </>
              )}
            </div>
          )}

          {product.slogan && <p className="text-sm text-muted">{product.slogan}</p>}

          <AddToCart
            key={product.productId}
            product={product}
            customerCarePhone={customerCarePhone}
            onVariantChange={(v) => setActiveImage(v?.imageUrl || product.thumbnailUrl)}
          />

          <Link
            href={`/product/${product.slug}`}
            onClick={closeForNavigation}
            className=" bg-amber-100 block w-full rounded-xl border border-line py-2.5 text-center text-sm font-semibold text-ink "
          >
            বিস্তারিত দেখুন
          </Link>
          </div>
        </div>
      </div>
    </div>
  );
}
