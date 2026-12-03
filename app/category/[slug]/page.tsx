import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { CategoryListing } from "@/components/category-listing";
import { getCategories, getChannelConfig, getPriceBounds, getProducts } from "@/lib/store";
import { absoluteUrl } from "@/lib/seo";

export const dynamic = "force-dynamic";

type CategoryPageProps = {
  params: { slug: string };
  searchParams: { minPrice?: string; maxPrice?: string };
};

// The real, canonical per-category URL (e.g. /category/betha-uposhom) —
// /products?category=id still works (existing links, bookmarks) but points
// its own canonical tag back here. See app/products/page.tsx.
export async function generateMetadata({ params }: CategoryPageProps): Promise<Metadata> {
  const categories = await getCategories().catch(() => []);
  const category = categories.find((c) => c.slug === params.slug);
  if (!category) return { title: "ক্যাটাগরি পাওয়া যায়নি" };

  // A one-line, admin-written subtitle (Slogan) makes a far better meta
  // description than the site-wide default every category used to share.
  // Falls back to a template that still names this specific category (never
  // the shared site-wide default) when no slogan has been written yet, so
  // two categories are never stuck with an identical description.
  return {
    title: category.name,
    description:
      category.slogan ??
      `${category.name} ক্যাটাগরির সেরা পণ্য এখন Relief Care bd-তে — ক্যাশ অন ডেলিভারিতে সারা বাংলাদেশে হোম ডেলিভারি।`,
    alternates: { canonical: absoluteUrl(`/category/${category.slug}`) },
  };
}

export default async function CategoryPage({ params, searchParams }: CategoryPageProps) {
  const categories = await getCategories().catch(() => []);
  const category = categories.find((c) => c.slug === params.slug);
  if (!category) notFound();

  const minPrice = searchParams.minPrice ? Number(searchParams.minPrice) : undefined;
  const maxPrice = searchParams.maxPrice ? Number(searchParams.maxPrice) : undefined;
  const [result, priceBounds] = await Promise.all([
    getProducts({ categoryId: category.id, minPrice, maxPrice, page: 1, limit: 20 }),
    getPriceBounds({ categoryId: category.id }),
  ]);

  // Same "only when empty" fallback as /products — see that page for why.
  const emptyState =
    result.total === 0
      ? await (async () => {
          const [channel, featured] = await Promise.all([
            getChannelConfig().catch(() => null),
            getProducts({ featured: true, limit: 4 }).catch(() => null),
          ]);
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

  return (
    <CategoryListing
      categories={categories}
      activeCategoryId={category.id}
      minPrice={minPrice}
      maxPrice={maxPrice}
      priceBounds={priceBounds}
      result={result}
      title={category.name}
      descriptionHtml={category.description}
      emptyState={emptyState}
    />
  );
}
