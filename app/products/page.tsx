import type { Metadata } from "next";
import { permanentRedirect } from "next/navigation";
import { CategoryListing } from "@/components/category-listing";
import { getCategories, getChannelConfig, getPriceBounds, getProducts } from "@/lib/store";
import { absoluteUrl } from "@/lib/seo";

export const dynamic = "force-dynamic";

type ProductsPageProps = {
  searchParams: { category?: string; search?: string; minPrice?: string; maxPrice?: string };
};

export async function generateMetadata({ searchParams }: ProductsPageProps): Promise<Metadata> {
  if (searchParams.search) {
    // Search-result pages are low-value, near-duplicate content for crawlers
    // (same catalog, infinite query variations) — keep them out of the index
    // rather than let them compete with the canonical /products listing.
    return { title: `"${searchParams.search}" এর ফলাফল`, robots: { index: false, follow: true } };
  }
  if (searchParams.category) {
    const categories = await getCategories().catch(() => []);
    const category = categories.find((c) => c.id === searchParams.category);
    if (category) {
      // This query-string URL stays working for anything already linking to
      // it, but /category/[slug] is the real, readable page — telling
      // search engines that is here instead of indexing this one too.
      return {
        title: category.name,
        description:
          category.slogan ??
          `${category.name} ক্যাটাগরির সেরা পণ্য এখন Relief Care bd-তে — ক্যাশ অন ডেলিভারিতে সারা বাংলাদেশে হোম ডেলিভারি।`,
        alternates: { canonical: absoluteUrl(`/category/${category.slug}`) },
      };
    }
  }
  return { title: "সব পণ্য", alternates: { canonical: absoluteUrl("/products") } };
}

export default async function ProductsPage({ searchParams }: ProductsPageProps) {
  // This query-string URL used to just carry a <link rel="canonical"> to
  // /category/[slug] — a hint Google usually (not always) respects, so the
  // two URLs could still both get crawled/indexed as separate pages. A real
  // redirect removes that ambiguity outright, and passes along any price
  // filter already in the URL so nobody loses it by following an old link.
  // (permanentRedirect() sends 308, Next's own "permanent redirect" status —
  // Google documents 308 as equivalent to 301 for consolidating a page's
  // ranking signal onto the target URL.)
  if (searchParams.category) {
    const categoriesForRedirect = await getCategories().catch(() => []);
    const targetCategory = categoriesForRedirect.find((c) => c.id === searchParams.category);
    if (targetCategory) {
      const qs = new URLSearchParams();
      if (searchParams.minPrice) qs.set("minPrice", searchParams.minPrice);
      if (searchParams.maxPrice) qs.set("maxPrice", searchParams.maxPrice);
      const suffix = qs.toString() ? `?${qs}` : "";
      permanentRedirect(`/category/${targetCategory.slug}${suffix}`);
    }
  }

  const minPrice = searchParams.minPrice ? Number(searchParams.minPrice) : undefined;
  const maxPrice = searchParams.maxPrice ? Number(searchParams.maxPrice) : undefined;
  const [categories, result, priceBounds] = await Promise.all([
    getCategories(),
    getProducts({
      categoryId: searchParams.category,
      search: searchParams.search,
      minPrice,
      maxPrice,
      page: 1,
      limit: 20,
    }),
    getPriceBounds({ categoryId: searchParams.category, search: searchParams.search }),
  ]);

  // Only fetched when the search/filter came up empty — a WhatsApp fallback
  // and a few popular picks so the dead end has somewhere to go, instead of
  // costing every normal (non-empty) search an extra round trip.
  const emptyState =
    result.total === 0
      ? await (async () => {
          const [channel, featured] = await Promise.all([
            getChannelConfig().catch(() => null),
            getProducts({ featured: true, limit: 4 }).catch(() => null),
          ]);
          // Falls back to plain popular picks when nothing is admin-curated
          // as "Featured" — an empty catalog of featured products shouldn't
          // mean an empty suggestion list too. Capped at 4 — exactly one row
          // at the lg breakpoint (grid-cols-4) and two rows on mobile
          // (grid-cols-2), the shape this suggestion strip is meant to be.
          const related =
            featured && featured.items.length > 0
              ? featured
              : await getProducts({ limit: 4 }).catch(() => null);
          return {
            customerCarePhone: channel?.customerCarePhone ?? null,
            relatedProducts: related?.items ?? [],
          };
        })()
      : null;

  const activeCategory = categories.find((c) => c.id === searchParams.category);
  const title = searchParams.search
    ? `"${searchParams.search}" এর ফলাফল`
    : (activeCategory?.name ?? "সব পণ্য");

  return (
    <CategoryListing
      categories={categories}
      activeCategoryId={searchParams.category}
      search={searchParams.search}
      minPrice={minPrice}
      maxPrice={maxPrice}
      priceBounds={priceBounds}
      result={result}
      title={title}
      emptyState={emptyState}
    />
  );
}
