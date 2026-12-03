"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useEffect, useRef, useState } from "react";
import { getProducts, getQuiz, type PublicProduct, type QuizConfig } from "@/lib/store";
import { trackSearch } from "@/lib/track";
import { ProductArt } from "./product-art";
import { bnTaka } from "./product-deal-card";

const EMPTY_QUIZ: QuizConfig = { problems: [] };
const MAX_SUGGESTIONS = 5;

// The header's search box — was a plain "type, press Enter, see a results
// page" box despite its own placeholder promising "পণ্য বা সমস্যা লিখে
// খুঁজুন" (search by product OR problem). Now shows a live dropdown while
// typing: matching products (same search/Banglish/tag matching the results
// page uses) and matching "সমস্যা" (problem) entries from the symptom quiz
// (Settings → Badge & Category → Problem) — real, admin-curated data, not
// invented categories. Picking a problem just runs it as a search (its
// label already matches well against product names/slogans/tags), same as
// typing it and pressing Enter would.
export function SearchBox() {
  const router = useRouter();
  const [q, setQ] = useState("");
  const [open, setOpen] = useState(false);
  const [products, setProducts] = useState<PublicProduct[]>([]);
  const [loading, setLoading] = useState(false);
  const [quiz, setQuiz] = useState<QuizConfig>(EMPTY_QUIZ);
  const rootRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    getQuiz()
      .then(setQuiz)
      .catch(() => setQuiz(EMPTY_QUIZ));
  }, []);

  // Debounced — the actual submit (Enter / the "see all results" row) still
  // runs the full /products?search=... page; this is just a quick preview.
  useEffect(() => {
    const term = q.trim();
    if (!term) {
      setProducts([]);
      setLoading(false);
      return;
    }
    setLoading(true);
    const timeout = setTimeout(() => {
      getProducts({ search: term, limit: MAX_SUGGESTIONS })
        .then((res) => setProducts(res.items))
        .catch(() => setProducts([]))
        .finally(() => setLoading(false));
    }, 300);
    return () => clearTimeout(timeout);
  }, [q]);

  useEffect(() => {
    if (!open) return;
    function onClickOutside(e: MouseEvent) {
      if (rootRef.current && !rootRef.current.contains(e.target as Node)) setOpen(false);
    }
    document.addEventListener("mousedown", onClickOutside);
    return () => document.removeEventListener("mousedown", onClickOutside);
  }, [open]);

  const term = q.trim();
  const matchingProblems = term
    ? quiz.problems.filter((p) => p.label.toLowerCase().includes(term.toLowerCase())).slice(0, MAX_SUGGESTIONS)
    : [];
  const showDropdown = open && term.length > 0;

  function goToSearch(value: string) {
    const trimmed = value.trim();
    if (trimmed) trackSearch("/products", trimmed);
    setOpen(false);
    router.push(trimmed ? `/products?search=${encodeURIComponent(trimmed)}` : "/products");
  }

  function onSubmit(e: React.FormEvent) {
    e.preventDefault();
    goToSearch(q);
  }

  return (
    <div
      ref={rootRef}
      className="relative order-3 min-w-0 basis-full lg:order-none lg:basis-auto lg:w-full lg:max-w-md"
    >
      <form onSubmit={onSubmit}>
        <div className="relative">
          <svg
            width="18"
            height="18"
            viewBox="0 0 24 24"
            fill="none"
            stroke="currentColor"
            strokeWidth="2.2"
            className="pointer-events-none absolute left-4 top-1/2 -translate-y-1/2 text-muted"
          >
            <circle cx="11" cy="11" r="7" />
            <path d="m20 20-3.5-3.5" />
          </svg>
          <input
            type="search"
            value={q}
            onChange={(e) => {
              setQ(e.target.value);
              setOpen(true);
            }}
            onFocus={() => setOpen(true)}
            placeholder="পণ্য বা সমস্যা লিখে খুঁজুন (যেমন: দাদ, ব্যথা)"
            className="w-full rounded-full border border-line bg-bg py-2.5 pl-10 pr-4 text-sm text-ink outline-none focus:border-leaf"
          />
        </div>
      </form>

      {showDropdown && (
        <div className="absolute left-0 right-0 top-full z-50 mt-2 max-h-[70vh] overflow-y-auto rounded-card border border-line bg-surface shadow-lg">
          {matchingProblems.length > 0 && (
            <div className="border-b border-line p-2">
              <p className="px-2 py-1 text-xs font-semibold text-muted">সমস্যা</p>
              {matchingProblems.map((p) => (
                <button
                  key={p.label}
                  type="button"
                  onClick={() => goToSearch(p.label)}
                  className="flex w-full items-center gap-2 rounded-lg px-2 py-2 text-left text-sm text-ink hover:bg-bg"
                >
                  <span className="h-1.5 w-1.5 shrink-0 rounded-full bg-leaf" />
                  {p.label}
                </button>
              ))}
            </div>
          )}

          {products.length > 0 && (
            <div className="p-2">
              <p className="px-2 py-1 text-xs font-semibold text-muted">প্রোডাক্ট</p>
              {products.map((prod) => (
                <Link
                  key={prod.productId}
                  href={`/product/${prod.slug}`}
                  onClick={() => setOpen(false)}
                  className="flex items-center gap-2.5 rounded-lg px-2 py-2 hover:bg-bg"
                >
                  <span className="relative block h-9 w-9 shrink-0 overflow-hidden rounded-md bg-leaf-soft">
                    <ProductArt
                      name={prod.name}
                      categoryName={prod.category?.name ?? null}
                      thumbnailUrl={prod.thumbnailUrl}
                    />
                  </span>
                  <span className="min-w-0 flex-1">
                    <span className="block truncate text-sm text-ink">{prod.name}</span>
                    <span className="num block text-xs text-amber-deep">
                      {bnTaka(prod.hasVariants ? (prod.minPrice ?? prod.price) : prod.price)}
                    </span>
                  </span>
                </Link>
              ))}
            </div>
          )}

          {loading && (
            <p className="p-3 text-center text-sm text-muted">খোঁজা হচ্ছে…</p>
          )}
          {!loading && products.length === 0 && matchingProblems.length === 0 && (
            <p className="p-3 text-center text-sm text-muted">কোনো মিল পাওয়া যায়নি</p>
          )}

          <button
            type="button"
            onClick={() => goToSearch(q)}
            className="block w-full border-t border-line px-3 py-2.5 text-center text-sm font-semibold text-leaf-deep hover:bg-bg"
          >
            &quot;{term}&quot; লিখে সব ফলাফল দেখুন →
          </button>
        </div>
      )}
    </div>
  );
}
