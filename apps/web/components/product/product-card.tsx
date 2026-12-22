import Link from 'next/link';
import type { Product } from '@/lib/catalogue/types';

export function ProductCard({ product }: { product: Product }) {
  return (
    <Link href={`/products/${product.slug}`} className="group flex flex-col">
      <div className="relative aspect-square overflow-hidden rounded-xl bg-gray-100">
        <img
          src={product.image}
          alt={product.name}
          loading="lazy"
          className="h-full w-full object-cover transition-transform duration-300 group-hover:scale-105"
        />
        {product.eco && (
          <span className="absolute left-3 top-3 rounded border border-success bg-white px-1.5 text-xs font-bold text-success">ECO</span>
        )}
      </div>
      <h3 className="mt-3 font-semibold text-gray-900 group-hover:text-primary">{product.name}</h3>
      <p className="mt-1 line-clamp-2 text-sm text-gray-600">{product.blurb}</p>
      <p className="mt-2 text-sm text-gray-700">
        From <span className="font-semibold text-gray-900">£{product.fromPrice.toFixed(2)}</span>{' '}
        <span className="text-xs text-gray-500">excl. VAT</span>
      </p>
    </Link>
  );
}
