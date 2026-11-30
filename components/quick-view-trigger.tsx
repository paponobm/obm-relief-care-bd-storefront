"use client";

import type { ReactNode } from "react";
import type { PublicProduct } from "@/lib/store";

// Wraps a product card's image/name so clicking it opens the quick-view
// modal (see QuickViewModal, mounted once in layout.tsx) instead of
// navigating straight to the full product page — same product object the
// card already has, no extra fetch. A plain window event, same pattern as
// the cart drawer's own "relief-care:open-cart" — works regardless of
// where in the tree the modal happens to be mounted.
export function QuickViewTrigger({
  product,
  list,
  className,
  children,
}: {
  product: PublicProduct;
  // The sibling products shown alongside this one wherever this trigger
  // lives (a grid, a horizontal strip, …) — lets the modal's own ‹ › arrows
  // step to the next/previous product in that same list. Omit it (as every
  // caller that doesn't pass one still does) and the modal just shows no
  // arrows, exactly like before this prop existed.
  list?: PublicProduct[];
  className?: string;
  children: ReactNode;
}) {
  return (
    <button
      type="button"
      onClick={() =>
        window.dispatchEvent(new CustomEvent("relief-care:quick-view", { detail: { product, list } }))
      }
      className={className}
    >
      {children}
    </button>
  );
}
