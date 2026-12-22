import type { Metadata } from 'next';
import Link from 'next/link';
import { ProductCard } from '@/components/product/product-card';
import { CATEGORIES, PRODUCTS, productsInCategory } from '@/lib/catalogue/products';

export const metadata: Metadata = {
  title: 'All products | PrintBaskets',
  description: 'Every product we print, from flyers and business cards to banners, signs, flags and clothing.',
};

export default function ProductsPage() {
  const categories = CATEGORIES.filter((c) => c.slug !== 'eco');
  return (
    <main className="flex-1 bg-white">
      <section className="bg-light-bg px-6 py-12">
        <div className="container mx-auto max-w-7xl">
          <h1 className="font-heading text-4xl font-bold text-gray-900 md:text-5xl">All products</h1>
          <p className="mt-3 max-w-3xl text-xl text-gray-600">
            {PRODUCTS.length} products across {categories.length} categories, each with instant prices.
          </p>
          <div className="mt-6 flex flex-wrap gap-2">
            {CATEGORIES.map((c) => (
              <Link key={c.slug} href={`/categories/${c.slug}`} className="rounded-full border border-gray-300 bg-white px-4 py-1.5 text-sm text-gray-700 hover:border-primary hover:text-primary">
                {c.name}
              </Link>
            ))}
          </div>
        </div>
      </section>

      <div className="container mx-auto max-w-7xl space-y-16 px-6 py-12">
        {categories.map((c) => {
          const items = productsInCategory(c.slug);
          return (
            <section key={c.slug}>
              <div className="mb-6 flex items-baseline justify-between gap-4">
                <h2 className="font-heading text-2xl font-bold text-gray-900">{c.name}</h2>
                <Link href={`/categories/${c.slug}`} className="text-sm font-medium text-primary hover:underline">
                  See all {items.length}
                </Link>
              </div>
              <div className="grid grid-cols-2 gap-x-5 gap-y-8 md:grid-cols-3 lg:grid-cols-4">
                {items.slice(0, 8).map((p) => <ProductCard key={p.slug} product={p} />)}
              </div>
            </section>
          );
        })}
      </div>
    </main>
  );
}
