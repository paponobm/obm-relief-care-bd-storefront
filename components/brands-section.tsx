import type { Brand } from "@/lib/store";

// Homepage "আমাদের ব্র্যান্ড" row — admin-curated (Settings → Social &
// Contact → Our Brands), each card just a logo + name that opens that
// brand's own website in a new tab. No hardcoded fallback — empty/omitted
// means the section doesn't render at all, same honesty rule as
// ComboBanner/TrustStrip.
export function BrandsSection({ brands }: { brands: Brand[] }) {
  if (brands.length === 0) return null;

  return (
    <section className="mt-5">
      <h2 className="mb-8 font-bold text-2xl">
        আমাদের <span className="text-leaf">ব্র্যান্ড</span>
      </h2>
      <div className="flex items-center justify-center gap-4 overflow-x-auto pb-3">
        {brands.map((brand, i) => (
          <a
            key={i}
            href={brand.link}
            target="_blank"
            rel="noopener noreferrer"
            className="flex w-[180px] shrink-0 flex-col items-center gap-3 rounded-card border border-line bg-surface px-4 py-5 text-center sm:w-[220px]"
          >
            {/* Square, not a circle, and object-contain (not cover) — a
                brand's own logo is rarely a perfect circle crop, and
                cropping it to one cut pieces off. This always shows the
                whole image, letterboxed on a plain background if needed. */}
            <span className="grid h-20 w-20 shrink-0 place-items-center overflow-hidden rounded-xl bg-bg p-1.5 sm:h-24 sm:w-24">
              {/* eslint-disable-next-line @next/next/no-img-element -- admin-uploaded, not part of the Next.js image pipeline */}
              <img src={brand.logoUrl} alt={brand.name} className="h-full w-full object-contain" />
            </span>
            <span className="line-clamp-2 text-base font-bold leading-snug text-ink">{brand.name}</span>
          </a>
        ))}
      </div>
    </section>
  );
}
