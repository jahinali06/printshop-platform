'use client';

import type { OrderDetails } from '@/lib/api-client';

const gbp = (n: number) => `£${n.toFixed(2)}`;

/** Items, totals and delivery address of a saved order. */
export function OrderSummary({ order }: { order: OrderDetails }) {
  const a = order.shippingAddress;
  return (
    <div className="space-y-6">
      <div>
        <h3 className="font-semibold text-gray-900 mb-3">Items</h3>
        <div className="divide-y divide-gray-100">
          {order.items.map((item, i) => (
            <div key={i} className="flex gap-4 py-3">
              <div className="h-16 w-16 flex-shrink-0 overflow-hidden rounded bg-gray-100">
                {item.image && <img src={item.image} alt={item.name} className="h-full w-full object-cover" />}
              </div>
              <div className="flex-1 text-sm">
                <p className="font-medium text-gray-900">
                  {item.name} {item.quantity > 1 && <span className="text-gray-500">× {item.quantity}</span>}
                </p>
                <p className="text-gray-600">
                  {Object.entries(item.options)
                    .filter(([k]) => k !== 'Delivery')
                    .map(([k, v]) => `${k}: ${v}`)
                    .join(' · ')}
                </p>
              </div>
              <p className="text-sm font-semibold text-gray-900">{gbp(item.totalPrice)}</p>
            </div>
          ))}
        </div>
      </div>

      <div className="grid gap-6 sm:grid-cols-2">
        <div className="text-sm">
          <h3 className="font-semibold text-gray-900 mb-2">Delivery address</h3>
          <p className="text-gray-700">
            {a.firstName} {a.lastName}
            <br />
            {a.line1}
            {a.line2 && (
              <>
                <br />
                {a.line2}
              </>
            )}
            <br />
            {a.city}
            {a.county ? `, ${a.county}` : ''} {a.postcode}
            <br />
            {a.country}
          </p>
        </div>
        <div className="space-y-1.5 text-sm">
          <div className="flex justify-between text-gray-700">
            <span>Subtotal</span>
            <span>{gbp(order.subtotal)}</span>
          </div>
          {order.discountAmount > 0 && (
            <div className="flex justify-between text-success">
              <span>Discount</span>
              <span>−{gbp(order.discountAmount)}</span>
            </div>
          )}
          <div className="flex justify-between text-gray-700">
            <span>Delivery</span>
            <span>{order.shippingAmount === 0 ? 'FREE' : gbp(order.shippingAmount)}</span>
          </div>
          <div className="flex justify-between text-gray-700">
            <span>VAT (20%)</span>
            <span>{gbp(order.taxAmount)}</span>
          </div>
          <div className="flex justify-between border-t pt-2 font-heading text-lg font-bold text-gray-900">
            <span>Total</span>
            <span>{gbp(order.total)}</span>
          </div>
          {order.status === 'PENDING_PAYMENT' && (
            <p className="text-xs text-gray-500">Awaiting payment: no money has been taken.</p>
          )}
        </div>
      </div>
    </div>
  );
}
