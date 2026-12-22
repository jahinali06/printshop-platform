import type { Metadata } from 'next';
import { notFound } from 'next/navigation';
import { ProductConfigurator } from '@/components/product/product-configurator';
import { PRODUCTS, getCategory, getProduct, relatedProducts } from '@/lib/catalogue/products';

export function generateStaticParams() {
  return PRODUCTS.map((p) => ({ slug: p.slug }));
}

export async function generateMetadata({ params }: PageProps<'/products/[slug]'>): Promise<Metadata> {
  const { slug } = await params;
  const product = getProduct(slug);
  if (!product) return { title: 'Product not found | PrintBaskets' };
  return { title: `${product.name} | PrintBaskets`, description: product.blurb };
}

export default async function ProductPage({ params }: PageProps<'/products/[slug]'>) {
  const { slug } = await params;
  const product = getProduct(slug);
  if (!product) notFound();

  const related = relatedProducts(product).map(({ slug, name, image, eco }) => ({ slug, name, image, eco }));
  return <ProductConfigurator product={product} categoryName={getCategory(product.category)?.name ?? 'Products'} related={related} />;
}
