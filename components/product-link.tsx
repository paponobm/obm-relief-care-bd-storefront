"use client";

import Link from "next/link";
import type { MouseEvent, ReactNode } from "react";
import type { PublicProduct } from "@/lib/store";

// A real, crawlable `/product/[slug]` link — Google can follow it, and
// right-click "copy link"/"open in new tab" work, unlike the old plain
// <button onClick> this replaced. A plain left-click still opens the
// quick-view modal instead of navigating (the UX this site had before),
// by preventing that one click's default action; a modifier-click
// (ctrl/cmd/shift — "open in new tab/window") or anything other than the
// primary button never reaches that preventDefault, so the browser's own
// default handling still applies, same as a normal link.
export function ProductLink({
  product,
  list,
  className,
  children,
}: {
  product: PublicProduct;
  list?: PublicProduct[];
  className?: string;
  children: ReactNode;
}) {
  function onClick(e: MouseEvent<HTMLAnchorElement>) {
    if (e.defaultPrevented || e.button !== 0 || e.metaKey || e.ctrlKey || e.shiftKey || e.altKey) return;
    e.preventDefault();
    window.dispatchEvent(new CustomEvent("relief-care:quick-view", { detail: { product, list } }));
  }
  return (
    <Link href={`/product/${product.slug}`} onClick={onClick} className={className}>
      {children}
    </Link>
  );
}
