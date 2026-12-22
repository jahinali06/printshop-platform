'use client';

import { Suspense, useEffect, useState } from 'react';
import Link from 'next/link';
import { useParams, useRouter } from 'next/navigation';
import { DashboardNav } from '@/components/dashboard/dashboard-nav';
import { OrderSummary } from '@/components/order/order-summary';
import { OrderTracking } from '@/components/order/order-tracking';
import { useCart, type CartItem } from '@/contexts/cart-context';
import { apiClient, type OrderDetails } from '@/lib/api-client';
import { useRequireAuth } from '@/lib/use-require-auth';

const STATUS_LABELS: Record<string, string> = {
  PENDING_PAYMENT: 'Awaiting payment',
  PAID: 'Paid',
  PROCESSING: 'Processing',
  ARTWORK_REQUIRED: 'Artwork needed',
  ARTWORK_APPROVED: 'Artwork approved',
  IN_PRODUCTION: 'In production',
  DISPATCHED: 'Dispatched',
  DELIVERED: 'Delivered',
  CANCELLED: 'Cancelled',
  REFUNDED: 'Refunded',
  FAILED: 'Failed',
};

const longDate = (d: string) => new Date(d).toLocaleDateString('en-GB', { day: 'numeric', month: 'long', year: 'numeric' });

/** One order from the database, with Reorder (puts the same items back in the basket). */
// useParams needs a Suspense boundary in this version of Next.js.
export default function OrderDetailsPage() {
  return (
    <Suspense fallback={null}>
      <OrderDetailsView />
    </Suspense>
  );
}

function OrderDetailsView() {
  const { user, isLoading } = useRequireAuth();
  const { orderNumber } = useParams<{ orderNumber: string }>();
  const { addItems } = useCart();
  const router = useRouter();
  const [order, setOrder] = useState<OrderDetails | null>(null);
  const [error, setError] = useState('');

  useEffect(() => {
    if (!user) return;
    apiClient
      .getOrder(decodeURIComponent(orderNumber))
      .then(setOrder)
      .catch(() => setError('We could not find this order.'));
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [user?.id, orderNumber]);

  const reorder = () => {
    if (!order) return;
    addItems(order.items.map((i) => i.line as CartItem));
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
            <Link href="/dashboard/orders" className="hover:text-primary">Orders</Link>
            <span>/</span>
            <span>{decodeURIComponent(orderNumber)}</span>
          </div>
          <h1 className="font-heading text-3xl font-bold text-primary-dark">Order {decodeURIComponent(orderNumber)}</h1>
        </div>
      </div>

      <div className="container mx-auto px-4 py-8">
        <div className="grid grid-cols-1 lg:grid-cols-4 gap-8">
          <DashboardNav active="/dashboard/orders" />
          <main className="lg:col-span-3">
            {error && <div className="rounded-lg bg-red-50 border border-red-200 px-4 py-3 text-sm text-red-700">{error}</div>}
            {!order && !error && <div className="bg-white rounded-lg shadow-sm p-12 text-center text-neutral-dark">Loading your order…</div>}
            {order && (
              <div className="bg-white rounded-lg shadow-sm p-6">
                <div className="mb-6 flex flex-wrap items-start justify-between gap-4 border-b pb-6">
                  <div className="space-y-1 text-sm text-neutral-dark">
                    <p>
                      <span className="font-medium">Status:</span>{' '}
                      <span className="inline-flex rounded-full bg-blue-100 px-2.5 py-0.5 text-xs font-medium text-blue-800">
                        {STATUS_LABELS[order.status] ?? order.status}
                      </span>
                    </p>
                    <p><span className="font-medium">Ordered:</span> {longDate(order.createdAt)}</p>
                    {order.estimatedDelivery && (
                      <p><span className="font-medium">Estimated delivery:</span> {longDate(order.estimatedDelivery)}</p>
                    )}
                  </div>
                  <button
                    onClick={reorder}
                    className="rounded-lg bg-primary px-6 py-2 font-medium text-white transition-colors hover:bg-primary-dark"
                  >
                    Reorder
                  </button>
                </div>
                <OrderTracking shipments={order.shipments ?? []} status={order.status} />
                <OrderSummary order={order} />
              </div>
            )}
          </main>
        </div>
      </div>
    </div>
  );
}
