import type { Metadata } from 'next';
import Link from 'next/link';
import { notFound } from 'next/navigation';
import { ProductCard } from '@/components/product/product-card';
import { slugId } from '@/lib/utils';
import { CATEGORIES, getCategory, productsInCategory } from '@/lib/catalogue/products';
import type { Product } from '@/lib/catalogue/types';
import { PHOTOS } from '@/lib/catalogue/photos';

export function generateStaticParams() {
  return CATEGORIES.map((c) => ({ slug: c.slug }));
}

export async function generateMetadata({ params }: PageProps<'/categories/[slug]'>): Promise<Metadata> {
  const { slug } = await params;
  const category = getCategory(slug);
  return category
    ? { title: `${category.name} | PrintBaskets`, description: category.description }
    : { title: 'Category not found | PrintBaskets' };
}

export default async function CategoryPage({ params }: PageProps<'/categories/[slug]'>) {
  const { slug } = await params;
  const category = getCategory(slug);
  if (!category) notFound();

  const products = productsInCategory(slug);
  // The Eco page groups by the product's own category; others by their group heading.
  const groups = new Map<string, Product[]>();
  for (const p of products) {
    const key = slug === 'eco' ? getCategory(p.category)?.name ?? 'Other' : p.group ?? 'All';
    groups.set(key, [...(groups.get(key) ?? []), p]);
  }

  return (
    <main className="flex-1 bg-white">
      <section className="bg-light-bg px-6 py-10">
        <div className="container mx-auto max-w-7xl">
          <nav className="mb-3 text-sm text-gray-600">
            <Link href="/" className="hover:text-primary">Home</Link>
            <span className="mx-1 text-gray-400">/</span>
            <Link href="/products" className="hover:text-primary">All products</Link>
            <span className="mx-1 text-gray-400">/</span>
            <span className="text-gray-900">{category.name}</span>
          </nav>
          {/* A cover banner for the category, from a photo named <slug>-banner (see scripts/sync-photos.mjs). */}
          {PHOTOS[`banner:${slug}`] && (
            <img
              src={PHOTOS[`banner:${slug}`]}
              alt={`${category.name} cover`}
              className="mb-8 w-full rounded-2xl object-cover"
              style={{ aspectRatio: '2035 / 773' }}
            />
          )}
          <h1 className="font-heading text-4xl font-bold text-gray-900 md:text-5xl">{category.name}</h1>
          <p className="mt-3 max-w-2xl text-lg text-gray-600">{category.description}</p>
          <p className="mt-2 text-sm text-gray-500">{products.length} products</p>
          {groups.size > 1 && (
            <div className="mt-6 flex flex-wrap gap-2">
              {[...groups.keys()].map((g) => (
                <a key={g} href={`#${slugId(g)}`} className="rounded-full border border-gray-300 bg-white px-4 py-1.5 text-sm text-gray-700 hover:border-primary hover:text-primary">
                  {g}
                </a>
              ))}
            </div>
          )}
        </div>
      </section>

      <div className="container mx-auto max-w-7xl space-y-14 px-6 py-12">
        {[...groups.entries()].map(([name, items]) => (
          <section key={name} id={slugId(name)} className="scroll-mt-40">
            {groups.size > 1 && <h2 className="mb-6 font-heading text-2xl font-bold text-gray-900">{name}</h2>}
            <div className="grid grid-cols-2 gap-x-5 gap-y-8 md:grid-cols-3 lg:grid-cols-4">
              {items.map((p) => <ProductCard key={p.slug} product={p} />)}
            </div>
          </section>
        ))}
      </div>
    </main>
  );
}
