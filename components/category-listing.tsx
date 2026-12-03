import Link from "next/link";
import { ProductsGrid } from "./products-grid";
import { FilterDrawer } from "./filter-drawer";
import { CategoryScroller } from "./category-scroller";
import type { ProductPage, PublicCategory, PublicProduct } from "@/lib/store";

// Shared by /products (the "সব পণ্য" listing and the legacy
// /products?category=id URL) and /category/[slug] (the clean, canonical
// per-category URL) — both pages fetch their own data and hand it here so
// the pill row/filter/grid markup only exists once.
export function CategoryListing({
  categories,
  activeCategoryId,
  search,
  minPrice,
  maxPrice,
  priceBounds,
  result,
  title,
  descriptionHtml,
  emptyState,
}: {
  categories: PublicCategory[];
  activeCategoryId?: string;
  search?: string;
  minPrice?: number;
  maxPrice?: number;
  priceBounds: { min: number; max: number } | null;
  result: ProductPage;
  title: string;
  // Only the canonical /category/[slug] page passes this — the admin's
  // own buying-guide copy for this category (see Categories → Description).
  descriptionHtml?: string | null;
  emptyState: { customerCarePhone: string | null; relatedProducts: PublicProduct[] } | null;
}) {
  const activeSlug = categories.find((c) => c.id === activeCategoryId)?.slug;
  const basePath = activeCategoryId && activeSlug ? `/category/${activeSlug}` : "/products";

  return (
    <div className="flex flex-col gap-4">
      <CategoryScroller>
        <Link
          href="/products"
          data-active={!activeCategoryId ? "true" : undefined}
          className={`shrink-0 rounded-full border px-3 py-1.5 text-sm font-medium ${
            !activeCategoryId ? "border-leaf bg-leaf text-white" : "border-line text-ink"
          }`}
        >
          সব পণ্য
        </Link>
        {categories.map((c) => (
          <Link
            key={c.id}
            href={`/category/${c.slug}`}
            data-active={activeCategoryId === c.id ? "true" : undefined}
            className={`shrink-0 rounded-full border px-3 py-1.5 text-sm font-medium ${
              activeCategoryId === c.id ? "border-leaf bg-leaf text-white" : "border-line text-ink"
            }`}
          >
            {c.name}
          </Link>
        ))}
      </CategoryScroller>

      {priceBounds && (
        <FilterDrawer
          // Forces a remount (fresh internal state, dropdown closed)
          // whenever the category or search changes — otherwise this
          // Client Component keeps its old minVal/maxVal across a soft
          // Link navigation even though its bounds/initial props just
          // changed underneath it.
          key={`${activeCategoryId ?? ""}:${search ?? ""}`}
          bounds={priceBounds}
          initialMin={minPrice ?? priceBounds.min}
          initialMax={maxPrice ?? priceBounds.max}
          categoryId={activeCategoryId}
          search={search}
          active={minPrice !== undefined || maxPrice !== undefined}
          basePath={basePath}
        />
      )}

      <h1 className="font-display text-xl">{title}</h1>

      <ProductsGrid
        key={`${activeCategoryId ?? ""}:${search ?? ""}:${minPrice ?? ""}:${maxPrice ?? ""}`}
        initialItems={result.items}
        initialTotal={result.total}
        initialPage={result.page}
        categoryId={activeCategoryId}
        search={search}
        minPrice={minPrice}
        maxPrice={maxPrice}
        customerCarePhone={emptyState?.customerCarePhone ?? null}
        relatedProducts={emptyState?.relatedProducts ?? []}
      />

      {descriptionHtml && (
        <div
          className="rich-content rounded-card bg-surface p-5 text-sm leading-relaxed text-ink"
          dangerouslySetInnerHTML={{ __html: descriptionHtml }}
        />
      )}
    </div>
  );
}
