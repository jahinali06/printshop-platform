import Link from 'next/link';
import { Button } from '@/components/ui/button';

export default function NotFound() {
  return (
    <main className="flex-1 flex items-center justify-center py-12 px-6">
      <div className="text-center max-w-2xl">
        <div className="mb-8">
          <div className="inline-flex items-center justify-center w-24 h-24 bg-primary/10 rounded-full mb-6">
            <span className="text-6xl">🔍</span>
          </div>
          <h1 className="font-heading text-6xl font-bold text-gray-900 mb-4">
            404
          </h1>
          <h2 className="font-heading text-3xl font-bold text-gray-900 mb-4">
            Page Not Found
          </h2>
          <p className="text-xl text-gray-600 mb-8">
            Sorry, we couldn&apos;t find the page you&apos;re looking for. It might have been moved or doesn&apos;t exist.
          </p>
        </div>

        <div className="flex flex-col sm:flex-row gap-4 justify-center">
          <Button asChild size="lg">
            <Link href="/">
              Go to Homepage
            </Link>
          </Button>
          <Button asChild variant="outline" size="lg">
            <Link href="/products">
              Browse Products
            </Link>
          </Button>
        </div>

        <div className="mt-12 pt-8 border-t border-gray-200">
          <h3 className="font-heading text-lg font-semibold mb-4">
            Popular Pages
          </h3>
          <div className="grid grid-cols-2 md:grid-cols-4 gap-4 text-sm">
            <Link href="/categories/flyers-leaflets" className="text-primary hover:text-primary/80">
              Flyers & Leaflets
            </Link>
            <Link href="/categories/business-cards" className="text-primary hover:text-primary/80">
              Business Cards
            </Link>
            <Link href="/products" className="text-primary hover:text-primary/80">
              All Products
            </Link>
            <Link href="/support" className="text-primary hover:text-primary/80">
              Help & Support
            </Link>
          </div>
        </div>
      </div>
    </main>
  );
}
