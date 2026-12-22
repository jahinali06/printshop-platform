'use client';

import Link from 'next/link';
import { useRouter, useSearchParams } from 'next/navigation';
import { useEffect, useMemo, useState } from 'react';
import { Search } from 'lucide-react';
import { ProductCard } from '@/components/product/product-card';
import { CATEGORIES, PRODUCTS } from '@/lib/catalogue/products';

/** Lower-case, no punctuation, so "A5 flyers" matches "a5-flyers". */
const norm = (s: string) => s.toLowerCase().replace(/[^a-z0-9]+/g, ' ').trim();

/** Every product's searchable text: name, category, group, description and option names. */
const INDEX = PRODUCTS.map((p) => {
  const category = CATEGORIES.find((c) => c.slug === p.category)?.name ?? '';
  const options = p.options.flatMap((g) => g.choices.map((c) => c.label)).join(' ');
  return {
    product: p,
    name: norm(p.name),
    text: norm([p.name, category, p.group ?? '', p.blurb, p.unit, p.eco ? 'eco recycled sustainable' : '', options].join(' ')),
  };
});

export function searchProducts(query: string) {
  const words = norm(query).split(' ').filter(Boolean);
  if (words.length === 0) return [];
  // Allow simple plurals: "flyer" finds "flyers" and "banners" finds "banner".
  const variants = (w: string) => [w, w.endsWith('s') ? w.slice(0, -1) : w + 's'];
  return INDEX.filter((e) => words.every((w) => variants(w).some((v) => e.text.includes(v))))
    .map((e) => ({ e, score: words.reduce((n, w) => n + (variants(w).some((v) => e.name.includes(v)) ? 2 : 0), 0) }))
    .sort((a, b) => b.score - a.score)
    .map(({ e }) => e.product);
}

export function SearchResults() {
  const params = useSearchParams();
  const router = useRouter();
  const q = params.get('q') ?? '';
  const [text, setText] = useState(q);
  useEffect(() => setText(q), [q]);
  const results = useMemo(() => searchProducts(q), [q]);
  const categories = useMemo(() => {
    const n = norm(q);
    return n ? CATEGORIES.filter((c) => norm(c.name).includes(n) || n.includes(norm(c.name))) : [];
  }, [q]);

  const submit = (e: React.FormEvent) => {
    e.preventDefault();
    router.push(`/search?q=${encodeURIComponent(text.trim())}`);
  };

  return (
    <>
      <section className="bg-light-bg px-6 py-10">
        <div className="container mx-auto max-w-7xl">
          <h1 className="font-heading text-3xl font-bold text-gray-900 md:text-4xl">Search</h1>
          <form onSubmit={submit} className="mt-5 flex max-w-2xl gap-2" role="search">
            <div className="relative flex-1">
              <Search className="pointer-events-none absolute left-3 top-1/2 h-5 w-5 -translate-y-1/2 text-gray-400" />
              <input
                type="search"
                value={text}
                onChange={(e) => setText(e.target.value)}
                placeholder="Search products, e.g. A5 flyers, banners, mugs"
                aria-label="Search products"
                autoFocus={!q}
                className="w-full rounded-lg border border-neutral-medium bg-white py-3 pl-10 pr-4 focus:outline-none focus:ring-2 focus:ring-primary"
              />
            </div>
            <button type="submit" className="rounded-lg bg-primary px-6 py-3 font-medium text-white hover:bg-primary/90">
              Search
            </button>
          </form>
          {q && (
            <p className="mt-4 text-gray-600">
              {results.length === 0 ? 'No products' : `${results.length} product${results.length === 1 ? '' : 's'}`} found for “{q}”
            </p>
          )}
        </div>
      </section>

      <div className="container mx-auto max-w-7xl px-6 py-10">
        {categories.length > 0 && (
          <div className="mb-8 flex flex-wrap gap-2">
            {categories.map((c) => (
              <Link key={c.slug} href={`/categories/${c.slug}`} className="rounded-full border border-primary px-4 py-1.5 text-sm text-primary hover:bg-primary hover:text-white">
                See all {c.name}
              </Link>
            ))}
          </div>
        )}
        {results.length > 0 ? (
          <div className="grid grid-cols-2 gap-x-5 gap-y-8 md:grid-cols-3 lg:grid-cols-4">
            {results.map((p) => <ProductCard key={p.slug} product={p} />)}
          </div>
        ) : (
          q && (
            <div className="text-gray-600">
              <p>Try a different word, or browse a category:</p>
              <div className="mt-4 flex flex-wrap gap-2">
                {CATEGORIES.map((c) => (
                  <Link key={c.slug} href={`/categories/${c.slug}`} className="rounded-full border border-gray-300 px-4 py-1.5 text-sm hover:border-primary hover:text-primary">
                    {c.name}
                  </Link>
                ))}
              </div>
            </div>
          )
        )}
      </div>
    </>
  );
}
