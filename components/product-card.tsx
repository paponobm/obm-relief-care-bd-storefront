import { ProductArt } from "./product-art";
import type { PublicProduct } from "@/lib/store";
import { bn } from "@/lib/bn-digits";
import { bnTaka, importCountry } from "./product-deal-card";
import { MiniAddToCart } from "./mini-add-to-cart";
import { QuickViewTrigger } from "./quick-view-trigger";
import { CountryFlag } from "./country-flag";

export function ProductCard({ product, list }: { product: PublicProduct; list?: PublicProduct[] }) {
  const discount =
    product.compareAtPrice && product.compareAtPrice > product.price
      ? Math.round(((product.compareAtPrice - product.price) / product.compareAtPrice) * 100)
      : 0;
const country = importCountry(product);
  return (
    // <Link
    //   href={`/product/${product.slug}`}
    //   className="flex flex-col overflow-hidden rounded-card border border-line bg-surface transition-shadow hover:shadow-md"
    // >
    //   <div className="relative aspect-square w-full bg-leaf-soft">
    //     {discount > 0 && (
    //       <span className="absolute left-2 top-2 z-10 rounded-md bg-danger px-1.5 py-0.5 text-xs font-bold text-white">
    //         -{discount}%
    //       </span>
    //     )}
    //     {product.isFeatured && (
    //       <span className="absolute right-2 top-2 z-10 rounded-md bg-amber px-1.5 py-0.5 text-xs font-semibold text-white">
    //         আমাদের পছন্দ
    //       </span>
    //     )}
    //     <ProductArt name={product.name} categoryName={product.category?.name ?? null} thumbnailUrl={product.thumbnailUrl} />
    //   </div>
    //   <div className="flex flex-1 flex-col gap-1.5 p-3">
    //     <p className="line-clamp-2 min-h-[2.6em] text-sm font-semibold leading-snug text-ink">{product.name}</p>
    //     {!product.inStock && <p className="text-xs font-semibold text-danger">স্টকে নেই</p>}
    //     <div className="num mt-auto flex items-baseline gap-2">
    //       <b className="font-display text-lg text-amber-deep">{formatTaka(product.price)}</b>
    //       {product.compareAtPrice ? <s className="text-xs text-muted">{formatTaka(product.compareAtPrice)}</s> : null}
    //     </div>
    //   </div>
    // </Link>
    
    <div className="flex h-full w-full flex-col overflow-hidden rounded-card border border-line bg-surface">
      <QuickViewTrigger product={product} list={list} className="relative block aspect-square w-full bg-leaf-soft">
        {discount !== 0 && (
          <span className="num absolute left-2 top-2 z-10 rounded-md bg-danger px-1.5 py-0.5 text-xs font-bold text-white">
            -{bn(Math.abs(discount))}%
          </span>
        )}
        {country && (
          <span className="absolute right-2 top-2 z-10 inline-flex items-center gap-1 rounded-md border border-line bg-surface px-1.5 py-0.5 text-xs font-semibold text-ink">
            <CountryFlag country={country} />
            {country}
          </span>
        )}
        <ProductArt name={product.name} categoryName={product.category?.name ?? null} thumbnailUrl={product.thumbnailUrl} />
      </QuickViewTrigger>
      <div className="flex flex-1 flex-col gap-1.5 p-3">
        <QuickViewTrigger product={product} list={list} className="line-clamp-2 text-left text-sm font-semibold leading-snug text-ink">
          {product.name}
        </QuickViewTrigger>
        {product.slogan && <p className="line-clamp-1 text-xs text-muted mb-3">{product.slogan}</p>}

        {product.hasVariants ? (
          <div className="num mt-auto flex items-baseline gap-1">
            <b className="font-display font-bold text-base text-lg text-amber-deep">
              {bnTaka(product.minPrice ?? product.price)}
              {product.maxPrice !== undefined && product.maxPrice !== product.minPrice
                ? `–${bnTaka(product.maxPrice)}`
                : ""}
            </b>
          </div>
        ) : (
          <div className="num mt-auto flex items-baseline gap-2">
            <b className="font-display font-bold text-base text-lg text-amber-deep">{bnTaka(product.price)}</b>
            {product.compareAtPrice && product.compareAtPrice > product.price && (
              <s className="font-sans text-xs text-muted">{bnTaka(product.compareAtPrice)}</s>
            )}
          </div>
        )}

        {product.hasVariants ? (
          // Outlined, not filled — deliberately distinct from the solid
          // green add-to-cart button (MiniAddToCart) below, since picking a
          // variant isn't a one-tap add. Opens the same quick-view modal the
          // image/name do (not a direct navigation) — picking a variant
          // happens there, and that modal's own "বিস্তারিত দেখুন" is what
          // goes to the full product page, same as any other product.
          <QuickViewTrigger
            product={product}
            list={list}
            className="block w-full select-none rounded-lg border border-leaf bg-transparent py-1.5 text-center leading-tight"
          >
            <span className="block text-md font-semibold text-leaf">
              {product.variantOptionLabel
                ? `${bn(product.variantCount ?? 0)}টি ${product.variantOptionLabel}`
                : "ভ্যারিয়েন্ট"}
            </span>
            <span className="block text-xs text-muted">
              সিলেক্ট করে পছন্দের {product.variantOptionLabel ?? "ভ্যারিয়েন্ট"} কিনুন
            </span>
          </QuickViewTrigger>
        ) : (
          <MiniAddToCart product={product} />
        )}
      </div>
    </div>
  


  );
}
