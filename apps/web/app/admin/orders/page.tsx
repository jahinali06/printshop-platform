'use client';

import { useEffect, useState } from 'react';
import { AdminPage } from '@/components/admin/admin-nav';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { apiClient, type AdminOrder, type OrderStatus } from '@/lib/api-client';

const STATUS_LABELS: Record<OrderStatus, string> = {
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

const STATUSES = Object.keys(STATUS_LABELS) as OrderStatus[];

const STATUS_STYLES: Partial<Record<OrderStatus, string>> = {
  PENDING_PAYMENT: 'bg-amber-100 text-amber-800',
  PAID: 'bg-blue-100 text-blue-800',
  ARTWORK_REQUIRED: 'bg-orange-100 text-orange-800',
  DISPATCHED: 'bg-indigo-100 text-indigo-800',
  DELIVERED: 'bg-green-100 text-green-800',
  CANCELLED: 'bg-gray-200 text-gray-700',
  REFUNDED: 'bg-gray-200 text-gray-700',
  FAILED: 'bg-red-100 text-red-700',
};

/** What the customer is told by email when the order moves to each status. */
const EMAIL_HINTS: Partial<Record<OrderStatus, string>> = {
  PAID: 'Records the payment and emails the customer a receipt.',
  ARTWORK_REQUIRED: 'Emails the customer asking for new or corrected artwork. Say what is needed in the message.',
  DISPATCHED: 'Emails the customer that their order is on its way, with a Track button.',
  DELIVERED: 'Emails the customer that their order has been delivered.',
  CANCELLED: 'Emails the customer that their order has been cancelled.',
  REFUNDED: 'Emails the customer that they have been refunded.',
};

const CARRIERS = ['Royal Mail', 'DPD', 'DHL', 'Evri', 'UPS', 'Parcelforce'];

const money = (n: number) => new Intl.NumberFormat('en-GB', { style: 'currency', currency: 'GBP' }).format(n);
const dateTime = (d: string) =>
  new Date(d).toLocaleString('en-GB', { day: 'numeric', month: 'short', year: 'numeric', hour: '2-digit', minute: '2-digit' });

/** Staff page: every order, with a panel to move it along and email the customer. */
export default function AdminOrdersPage() {
  return (
    <AdminPage title="Orders" active="/admin/orders">
      <OrdersAdmin />
    </AdminPage>
  );
}

function OrdersAdmin() {
  const [status, setStatus] = useState<OrderStatus | ''>('');
  const [search, setSearch] = useState('');
  const [query, setQuery] = useState('');
  const [orders, setOrders] = useState<AdminOrder[] | null>(null);
  const [error, setError] = useState('');
  const [open, setOpen] = useState<string | null>(null);
  const [notice, setNotice] = useState('');

  const load = () =>
    apiClient
      .adminGetOrders({ status, q: query })
      .then((list) => {
        setOrders(list);
        setError('');
      })
      .catch((err: Error) => setError(err.message || 'We could not load the orders. Please refresh the page.'));

  useEffect(() => {
    load();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [status, query]);

  return (
    <>
      <div className="bg-white rounded-lg shadow-sm p-6">
        <form
          className="flex flex-col gap-3 sm:flex-row sm:items-end"
          onSubmit={(e) => {
            e.preventDefault();
            setQuery(search);
          }}
        >
          <div className="sm:w-56">
            <label htmlFor="status-filter" className="block text-sm font-medium text-gray-700 mb-2">
              Status
            </label>
            <select
              id="status-filter"
              value={status}
              onChange={(e) => setStatus(e.target.value as OrderStatus | '')}
              className="w-full px-4 py-3 border border-gray-300 rounded-lg bg-white focus:outline-none focus:ring-2 focus:ring-primary"
            >
              <option value="">All orders</option>
              {STATUSES.map((s) => (
                <option key={s} value={s}>{STATUS_LABELS[s]}</option>
              ))}
            </select>
          </div>
          <div className="flex-1">
            <Input
              label="Search"
              id="order-search"
              placeholder="Order number, customer email or surname"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
            />
          </div>
          <Button type="submit">Search</Button>
          {(query || status) && (
            <Button
              type="button"
              variant="ghost"
              onClick={() => {
                setSearch('');
                setQuery('');
                setStatus('');
              }}
            >
              Clear
            </Button>
          )}
        </form>
      </div>

      {notice && (
        <div className="rounded-lg border border-green-200 bg-green-50 px-4 py-3 text-sm text-green-800">{notice}</div>
      )}
      {error && <div className="rounded-lg border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-700">{error}</div>}

      <div className="space-y-4">
        {orders === null && !error && <p className="text-neutral-dark">Loading orders…</p>}
        {orders?.length === 0 && (
          <div className="bg-white rounded-lg shadow-sm p-6 text-neutral-dark">No orders match these filters.</div>
        )}
        {orders?.map((o) => (
          <div key={o.orderNumber} className="bg-white rounded-lg shadow-sm">
            <div className="p-5 grid gap-4 md:grid-cols-[1.3fr_1.4fr_1fr_auto] md:items-start text-sm">
              <div>
                <p className="font-semibold text-primary-dark">{o.orderNumber}</p>
                <p className="text-neutral-dark">{dateTime(o.createdAt)}</p>
                <span
                  className={`mt-2 inline-block rounded-full px-2.5 py-0.5 text-xs font-medium ${
                    STATUS_STYLES[o.status] ?? 'bg-primary/10 text-primary'
                  }`}
                >
                  {STATUS_LABELS[o.status] ?? o.status}
                </span>
              </div>
              <div className="min-w-0">
                <p className="font-medium text-gray-900">{o.customer.name || 'Guest'}</p>
                <p className="text-neutral-dark truncate">{o.customer.email}</p>
                <p className="text-neutral-dark">{o.destination}</p>
              </div>
              <div>
                <p className="font-semibold text-gray-900">{money(o.total)}</p>
                <p className="text-neutral-dark">
                  {o.items} {o.items === 1 ? 'item' : 'items'} · payment {o.paymentStatus.toLowerCase()}
                </p>
                {o.delivery && <p className="text-neutral-dark">{o.delivery}</p>}
                {o.tracking?.trackingNumber && (
                  <p className="text-neutral-dark">
                    {o.tracking.carrier ? `${o.tracking.carrier}: ` : ''}
                    {o.tracking.trackingUrl ? (
                      <a href={o.tracking.trackingUrl} target="_blank" rel="noreferrer" className="text-primary hover:text-primary-dark underline">
                        {o.tracking.trackingNumber}
                      </a>
                    ) : (
                      o.tracking.trackingNumber
                    )}
                  </p>
                )}
              </div>
              <div>
                <Button
                  size="sm"
                  variant={open === o.orderNumber ? 'ghost' : 'outline'}
                  onClick={() => {
                    setNotice('');
                    setOpen(open === o.orderNumber ? null : o.orderNumber);
                  }}
                  aria-expanded={open === o.orderNumber}
                >
                  {open === o.orderNumber ? 'Close' : 'Update'}
                </Button>
              </div>
            </div>
            {open === o.orderNumber && (
              <UpdatePanel
                order={o}
                onSaved={(text) => {
                  setNotice(text);
                  setOpen(null);
                  return load();
                }}
              />
            )}
          </div>
        ))}
      </div>
    </>
  );
}

function UpdatePanel({ order, onSaved }: { order: AdminOrder; onSaved: (text: string) => Promise<void> }) {
  const [status, setStatus] = useState<OrderStatus>(order.status);
  const [carrier, setCarrier] = useState(order.tracking?.carrier ?? '');
  const [trackingNumber, setTrackingNumber] = useState(order.tracking?.trackingNumber ?? '');
  const [trackingUrl, setTrackingUrl] = useState(order.tracking?.trackingUrl ?? '');
  const [message, setMessage] = useState('');
  const [notify, setNotify] = useState(true);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState('');

  const dispatching = status === 'DISPATCHED';
  const id = (name: string) => `${order.orderNumber}-${name}`;

  const save = async (e: React.FormEvent) => {
    e.preventDefault();
    setBusy(true);
    setError('');
    try {
      const res = await apiClient.adminUpdateOrder(order.orderNumber, {
        status,
        message: message.trim() || undefined,
        carrier: carrier.trim() || undefined,
        trackingNumber: trackingNumber.trim() || undefined,
        trackingUrl: trackingUrl.trim() || undefined,
        notify,
      });
      const label = STATUS_LABELS[res.status] ?? res.status;
      await onSaved(
        `${order.orderNumber} is now ${label.toLowerCase()}. ${res.emailed ? 'Saved — the customer has been emailed.' : 'Saved.'}`
      );
      return;
    } catch (err) {
      setError((err as Error).message || 'Could not save the order.');
      setBusy(false);
    }
  };

  const tracking = (
    <div className={`grid gap-4 md:grid-cols-3 ${dispatching ? 'rounded-lg border border-primary/40 bg-primary/5 p-4' : ''}`}>
      {dispatching && (
        <p className="md:col-span-3 text-sm font-medium text-primary-dark">
          Add the tracking details so the customer can follow their parcel.
        </p>
      )}
      <Input
        label="Carrier"
        id={id('carrier')}
        list={id('carriers')}
        placeholder="e.g. Royal Mail"
        value={carrier}
        onChange={(e) => setCarrier(e.target.value)}
      />
      <datalist id={id('carriers')}>
        {CARRIERS.map((c) => (
          <option key={c} value={c} />
        ))}
      </datalist>
      <Input
        label="Tracking number"
        id={id('tracking-number')}
        value={trackingNumber}
        onChange={(e) => setTrackingNumber(e.target.value)}
      />
      <Input
        label="Tracking link"
        id={id('tracking-url')}
        type="url"
        placeholder="https://…"
        pattern="https://.*"
        title="A full link starting with https://"
        value={trackingUrl}
        onChange={(e) => setTrackingUrl(e.target.value)}
      />
    </div>
  );

  return (
    <form onSubmit={save} className="border-t border-neutral-medium bg-light-bg/60 p-5 space-y-4 rounded-b-lg">
      <div className="grid gap-4 md:grid-cols-3">
        <div>
          <label htmlFor={id('status')} className="block text-sm font-medium text-gray-700 mb-2">
            New status
          </label>
          <select
            id={id('status')}
            value={status}
            onChange={(e) => setStatus(e.target.value as OrderStatus)}
            className="w-full px-4 py-3 border border-gray-300 rounded-lg bg-white focus:outline-none focus:ring-2 focus:ring-primary"
          >
            {STATUSES.map((s) => (
              <option key={s} value={s}>
                {STATUS_LABELS[s]}{s === order.status ? ' (current)' : ''}
              </option>
            ))}
          </select>
        </div>
        {EMAIL_HINTS[status] && status !== order.status && (
          <p className="md:col-span-2 self-end text-sm text-neutral-dark pb-3">{EMAIL_HINTS[status]}</p>
        )}
      </div>

      {dispatching && tracking}

      <div>
        <label htmlFor={id('message')} className="block text-sm font-medium text-gray-700 mb-2">
          Message to the customer (optional)
        </label>
        <textarea
          id={id('message')}
          rows={3}
          value={message}
          onChange={(e) => setMessage(e.target.value)}
          placeholder="Added to the email, e.g. “Your posters were packed flat with extra card to keep them safe.”"
          className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-primary"
        />
      </div>

      {!dispatching && (
        <details>
          <summary className="cursor-pointer text-sm font-medium text-primary hover:text-primary-dark">Tracking details</summary>
          <div className="mt-3">{tracking}</div>
        </details>
      )}

      <label className="flex items-center gap-2 text-sm text-gray-700">
        <input type="checkbox" checked={notify} onChange={(e) => setNotify(e.target.checked)} className="h-4 w-4" />
        Email the customer
      </label>

      {error && <div className="rounded-lg border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-700">{error}</div>}

      <Button type="submit" isLoading={busy}>Save changes</Button>
    </form>
  );
}
