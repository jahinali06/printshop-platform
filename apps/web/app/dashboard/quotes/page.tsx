'use client';

import { useEffect, useState } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { DashboardNav } from '@/components/dashboard/dashboard-nav';
import { useCart, type CartItem } from '@/contexts/cart-context';
import { apiClient, type SavedQuote } from '@/lib/api-client';
import { useRequireAuth } from '@/lib/use-require-auth';

const gbp = (n: number) => `£${n.toFixed(2)}`;
const longDate = (d: string) => new Date(d).toLocaleDateString('en-GB', { day: 'numeric', month: 'long', year: 'numeric' });

/** Quotes the customer saved from a product page or the basket (quotes table). */
export default function QuotesPage() {
  const { user, isLoading } = useRequireAuth();
  const { addItems } = useCart();
  const router = useRouter();
  const [quotes, setQuotes] = useState<SavedQuote[] | null>(null);
  const [error, setError] = useState('');

  useEffect(() => {
    if (!user) return;
    apiClient
      .getQuotes()
      .then(setQuotes)
      .catch(() => setError('We could not load your quotes. Please refresh the page.'));
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [user?.id]);

  const addToBasket = (q: SavedQuote) => {
    addItems(q.items as CartItem[]);
    router.push('/cart');
  };

  if (isLoading || !user) {
    return <div className="min-h-screen bg-neutral-light flex items-center justify-center text-neutral-dark">Loading your account…</div>;
  }

  return (
    <div className="min-h-screen bg-neutral-light">
      <div className="bg-white border-b border-neutral-medium">
        <div className="container mx-auto px-4 py-6">
          <div className="flex items-center gap-2 text-sm text-neutral-dark mb-2">
            <Link href="/dashboard" className="hover:text-primary">Dashboard</Link>
            <span>/</span>
            <span>Quotes</span>
          </div>
          <h1 className="font-heading text-3xl font-bold text-primary-dark">My Quotes</h1>
        </div>
      </div>

      <div className="container mx-auto px-4 py-8">
        <div className="grid grid-cols-1 lg:grid-cols-4 gap-8">
          <DashboardNav active="/dashboard/quotes" />
          <main className="lg:col-span-3 space-y-4">
            {error && <div className="rounded-lg bg-red-50 border border-red-200 px-4 py-3 text-sm text-red-700">{error}</div>}
            {quotes === null && !error && <div className="bg-white rounded-lg shadow-sm p-12 text-center text-neutral-dark">Loading your quotes…</div>}
            {quotes?.length === 0 && (
              <div className="bg-white rounded-lg shadow-sm p-12 text-center">
                <p className="text-neutral-dark mb-2">You haven't saved any quotes yet.</p>
                <p className="text-sm text-neutral-dark">
                  Use &ldquo;Save quote&rdquo; on a product page, or &ldquo;Save as a Quote&rdquo; in your basket.
                </p>
              </div>
            )}
            {quotes?.map((q) => (
              <div key={q.id} className="bg-white rounded-lg shadow-sm p-6">
                <div className="flex flex-wrap items-start justify-between gap-4">
                  <div>
                    <div className="mb-1 flex items-center gap-3">
                      <h3 className="font-heading text-xl font-bold text-primary-dark">{q.quoteNumber}</h3>
                      <span
                        className={`inline-flex rounded-full px-2.5 py-0.5 text-xs font-medium ${
                          q.expired ? 'bg-gray-100 text-gray-700' : 'bg-green-100 text-green-800'
                        }`}
                      >
                        {q.expired ? 'Expired' : `Valid until ${longDate(q.validUntil)}`}
                      </span>
                    </div>
                    <p className="text-sm text-neutral-dark">Saved {longDate(q.createdAt)}</p>
                    <ul className="mt-3 space-y-1 text-sm text-gray-700">
                      {q.items.map((i) => (
                        <li key={i.id}>
                          {i.name}
                          {i.options?.Quantity ? `, ${i.options.Quantity}` : ''}
                          {i.quantity > 1 ? ` × ${i.quantity}` : ''} — {gbp(i.price * i.quantity)}
                        </li>
                      ))}
                    </ul>
                  </div>
                  <div className="text-right">
                    <p className="text-sm text-neutral-dark">Total inc. VAT</p>
                    <p className="font-heading text-2xl font-bold text-primary-dark">{gbp(q.total)}</p>
                    <button
                      onClick={() => addToBasket(q)}
                      className="mt-3 rounded-lg bg-primary px-5 py-2 font-medium text-white transition-colors hover:bg-primary-dark"
                    >
                      Add to basket
                    </button>
                  </div>
                </div>
              </div>
            ))}
          </main>
        </div>
      </div>
    </div>
  );
}
