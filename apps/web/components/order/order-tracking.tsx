import type { Shipment } from '@/lib/api-client';

const SHIPMENT_LABELS: Record<string, string> = {
  PENDING: 'Being prepared',
  PICKED_UP: 'Collected by the carrier',
  IN_TRANSIT: 'On its way',
  OUT_FOR_DELIVERY: 'Out for delivery',
  DELIVERED: 'Delivered',
  FAILED: 'Delivery problem',
  RETURNED: 'Returned',
};

const when = (d: string) =>
  new Date(d).toLocaleString('en-GB', { day: 'numeric', month: 'short', year: 'numeric', hour: '2-digit', minute: '2-digit' });

/** Delivery tracking for an order: each parcel with its carrier updates. */
export function OrderTracking({ shipments, status }: { shipments: Shipment[]; status: string }) {
  return (
    <section id="tracking" className="mb-6 scroll-mt-28 rounded-lg border border-gray-200 p-5">
      <h2 className="font-heading text-lg font-semibold text-gray-900">Delivery tracking</h2>
      {shipments.length === 0 ? (
        <p className="mt-2 text-sm text-gray-600">
          {status === 'PENDING_PAYMENT' || status === 'DRAFT'
            ? 'Tracking will appear here once your order has been paid for, printed and sent.'
            : 'Your order hasn’t been sent yet. Tracking details will appear here as soon as it is on its way.'}
        </p>
      ) : (
        <div className="mt-4 space-y-6">
          {shipments.map((s, i) => (
            <div key={i} className={i > 0 ? 'border-t border-gray-100 pt-6' : ''}>
              <div className="flex flex-wrap items-center justify-between gap-3">
                <div>
                  <div className="font-medium text-gray-900">
                    {shipments.length > 1 ? `Parcel ${i + 1}: ` : ''}
                    {SHIPMENT_LABELS[s.status] ?? s.status}
                  </div>
                  <div className="text-sm text-gray-600">
                    {[s.carrier, s.trackingNumber && `Tracking number ${s.trackingNumber}`].filter(Boolean).join(' · ') || 'Carrier details to follow'}
                  </div>
                </div>
                {s.trackingUrl && (
                  <a href={s.trackingUrl} target="_blank" rel="noopener noreferrer" className="rounded-lg border border-primary px-4 py-2 text-sm font-medium text-primary hover:bg-primary hover:text-white">
                    Track with {s.carrier ?? 'the carrier'}
                  </a>
                )}
              </div>
              {s.events.length > 0 && (
                <ol className="mt-4 space-y-3 border-l-2 border-gray-200 pl-4">
                  {s.events.map((e, j) => (
                    <li key={j} className="relative">
                      <span className={`absolute -left-[1.4rem] top-1.5 h-2.5 w-2.5 rounded-full ${j === 0 ? 'bg-primary' : 'bg-gray-300'}`} />
                      <div className="text-sm font-medium text-gray-900">{e.description || e.status}</div>
                      <div className="text-xs text-gray-500">
                        {when(e.timestamp)}
                        {e.location ? ` · ${e.location}` : ''}
                      </div>
                    </li>
                  ))}
                </ol>
              )}
            </div>
          ))}
        </div>
      )}
    </section>
  );
}
