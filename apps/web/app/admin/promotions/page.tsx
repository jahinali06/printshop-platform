'use client';

import { useEffect, useState } from 'react';
import { AdminPage } from '@/components/admin/admin-nav';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { apiClient, type AdminPromotion, type PromotionType } from '@/lib/api-client';

const TYPE_LABELS: Record<PromotionType, string> = {
  PERCENTAGE: 'Percentage off',
  FIXED_AMOUNT: 'Pounds off',
  FREE_SHIPPING: 'Free delivery',
};

const money = (n: number) => new Intl.NumberFormat('en-GB', { style: 'currency', currency: 'GBP' }).format(n);
const longDate = (d: string) => new Date(d).toLocaleDateString('en-GB', { day: 'numeric', month: 'long', year: 'numeric' });

/** yyyy-mm-dd for a date input, in local time. */
const inputDate = (d: Date) =>
  `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;

const in30Days = () => {
  const d = new Date();
  d.setDate(d.getDate() + 30);
  return inputDate(d);
};

const describeOffer = (type: PromotionType, value: number, minOrder?: number | null) => {
  const offer = type === 'PERCENTAGE' ? `${value}% off` : type === 'FIXED_AMOUNT' ? `${money(value)} off` : 'Free delivery';
  return minOrder ? `${offer} orders over ${money(minOrder)}` : offer;
};

const randomSuffix = () => {
  const chars = 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789';
  return Array.from({ length: 4 }, () => chars[Math.floor(Math.random() * chars.length)]).join('');
};

interface Form {
  name: string;
  code: string;
  type: PromotionType;
  value: string;
  minOrder: string;
  usageLimit: string;
  endDate: string;
  sendEmail: boolean;
  subject: string;
  message: string;
}

const emptyForm = (): Form => ({
  name: '',
  code: '',
  type: 'PERCENTAGE',
  value: '10',
  minOrder: '',
  usageLimit: '',
  endDate: in30Days(),
  sendEmail: false,
  subject: '',
  message: '',
});

/** Staff page: create discount codes, email them to subscribers, and switch them on or off. */
export default function AdminPromotionsPage() {
  return (
    <AdminPage title="Promotions" active="/admin/promotions">
      <PromotionsAdmin />
    </AdminPage>
  );
}

function PromotionsAdmin() {
  const [data, setData] = useState<{ subscribers: number; promotions: AdminPromotion[] } | null>(null);
  const [loadError, setLoadError] = useState('');
  const [form, setForm] = useState<Form>(emptyForm);
  const [busy, setBusy] = useState(false);
  const [result, setResult] = useState<{ ok: boolean; text: string } | null>(null);
  const [toggling, setToggling] = useState<string | null>(null);
  const [listError, setListError] = useState('');

  const load = () =>
    apiClient
      .adminGetPromotions()
      .then((d) => {
        setData(d);
        setLoadError('');
      })
      .catch((err: Error) => setLoadError(err.message || 'We could not load the promotions. Please refresh the page.'));

  useEffect(() => {
    load();
  }, []);

  const subscribers = data?.subscribers ?? 0;
  const customers = (n: number) => `${n} ${n === 1 ? 'customer' : 'customers'}`;

  const set = (key: keyof Form) => (e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement | HTMLTextAreaElement>) => {
    const target = e.target;
    const value = target instanceof HTMLInputElement && target.type === 'checkbox' ? target.checked : target.value;
    setForm((f) => ({ ...f, [key]: key === 'code' && typeof value === 'string' ? value.toUpperCase().replace(/\s/g, '') : value }));
  };

  const generate = () => {
    const prefix =
      form.type === 'FREE_SHIPPING'
        ? 'FREEDEL'
        : form.type === 'PERCENTAGE'
          ? `SAVE${Math.round(Number(form.value)) || 10}`
          : `GBP${Math.round(Number(form.value)) || 5}OFF`;
    setForm((f) => ({ ...f, code: `${prefix}-${randomSuffix()}` }));
  };

  const create = async (e: React.FormEvent) => {
    e.preventDefault();
    setResult(null);
    if (form.sendEmail && !window.confirm(`Send this offer to ${customers(subscribers)}?`)) return;

    // The code stays valid until the end of the chosen day.
    const [y, m, d] = form.endDate.split('-').map(Number);
    const validUntil = new Date(y, m - 1, d, 23, 59, 59).toISOString();

    setBusy(true);
    try {
      const res = await apiClient.adminCreatePromotion({
        name: form.name.trim(),
        code: form.code.trim(),
        type: form.type,
        value: form.type === 'FREE_SHIPPING' ? 0 : Number(form.value),
        minOrder: form.minOrder ? Number(form.minOrder) : undefined,
        usageLimit: form.usageLimit ? Number(form.usageLimit) : undefined,
        validUntil,
        sendEmail: form.sendEmail,
        subject: form.sendEmail && form.subject.trim() ? form.subject.trim() : undefined,
        message: form.sendEmail && form.message.trim() ? form.message.trim() : undefined,
      });
      let text = `Created ${res.code}.`;
      if (form.sendEmail) {
        text += ` Emailed ${customers(res.sent)}.`;
        if (res.failed) text += ` ${res.failed} ${res.failed === 1 ? 'email' : 'emails'} could not be sent.`;
      }
      setResult({ ok: !res.failed, text });
      setForm(emptyForm());
      await load();
    } catch (err) {
      setResult({ ok: false, text: (err as Error).message || 'Could not create the discount code.' });
    } finally {
      setBusy(false);
    }
  };

  const toggle = async (p: AdminPromotion) => {
    setToggling(p.id);
    setListError('');
    try {
      await apiClient.adminSetPromotionActive(p.id, !p.active);
      await load();
    } catch (err) {
      setListError((err as Error).message || 'Could not update the promotion.');
    } finally {
      setToggling(null);
    }
  };

  const selectClass =
    'w-full px-4 py-3 border border-gray-300 rounded-lg bg-white focus:outline-none focus:ring-2 focus:ring-primary';
  const offerPreview = describeOffer(form.type, Number(form.value) || 0, Number(form.minOrder) || null);

  return (
    <>
      {loadError && <div className="rounded-lg border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-700">{loadError}</div>}

      <div className="bg-white rounded-lg shadow-sm p-6">
        <p className="text-neutral-dark">
          {data ? (
            <>
              <span className="font-semibold text-primary-dark">{customers(subscribers)}</span>{' '}
              {subscribers === 1 ? 'has' : 'have'} signed up for offers.
            </>
          ) : (
            'Loading…'
          )}
        </p>
      </div>

      <div className="bg-white rounded-lg shadow-sm p-6">
        <h2 className="font-heading text-2xl font-bold text-primary-dark mb-6">Create a discount code</h2>
        <form onSubmit={create} className="space-y-4">
          <Input
            label="Name"
            id="promo-name"
            placeholder="e.g. January sale"
            value={form.name}
            onChange={set('name')}
            required
          />
          <div>
            <label htmlFor="promo-code" className="block text-sm font-medium text-gray-700 mb-2">
              Code
            </label>
            <div className="flex gap-3">
              <input
                id="promo-code"
                value={form.code}
                onChange={set('code')}
                placeholder="e.g. SAVE10"
                required
                minLength={3}
                maxLength={30}
                pattern="[A-Z0-9_\-]{3,30}"
                title="3 to 30 capital letters, numbers, dashes or underscores"
                className="w-full px-4 py-3 border border-gray-300 rounded-lg font-mono uppercase tracking-wide focus:outline-none focus:ring-2 focus:ring-primary"
              />
              <Button type="button" variant="outline" onClick={generate}>Generate</Button>
            </div>
          </div>
          <div className="grid gap-4 md:grid-cols-2">
            <div>
              <label htmlFor="promo-type" className="block text-sm font-medium text-gray-700 mb-2">
                Type
              </label>
              <select id="promo-type" value={form.type} onChange={set('type')} className={selectClass}>
                {(Object.keys(TYPE_LABELS) as PromotionType[]).map((t) => (
                  <option key={t} value={t}>{TYPE_LABELS[t]}</option>
                ))}
              </select>
            </div>
            {form.type !== 'FREE_SHIPPING' && (
              <Input
                label={form.type === 'PERCENTAGE' ? 'Percentage off (%)' : 'Pounds off (£)'}
                id="promo-value"
                type="number"
                min={form.type === 'PERCENTAGE' ? 1 : 0.01}
                max={form.type === 'PERCENTAGE' ? 100 : undefined}
                step={form.type === 'PERCENTAGE' ? 1 : 0.01}
                value={form.value}
                onChange={set('value')}
                required
              />
            )}
          </div>
          <div className="grid gap-4 md:grid-cols-3">
            <Input
              label="Minimum order (£, optional)"
              id="promo-min"
              type="number"
              min={0}
              step={0.01}
              value={form.minOrder}
              onChange={set('minOrder')}
            />
            <Input
              label="Usage limit (optional)"
              id="promo-limit"
              type="number"
              min={1}
              step={1}
              placeholder="Unlimited"
              value={form.usageLimit}
              onChange={set('usageLimit')}
            />
            <Input
              label="Ends on"
              id="promo-end"
              type="date"
              min={inputDate(new Date())}
              value={form.endDate}
              onChange={set('endDate')}
              required
            />
          </div>
          <p className="text-sm text-neutral-dark">
            Offer: <span className="font-medium text-gray-900">{offerPreview}</span>
            {form.endDate && <>, until the end of {longDate(form.endDate)}</>}.
          </p>

          <div className="rounded-lg border border-neutral-medium p-4 space-y-4">
            <label className="flex items-center gap-2 text-sm text-gray-700">
              <input
                type="checkbox"
                checked={form.sendEmail}
                onChange={set('sendEmail')}
                disabled={!subscribers}
                className="h-4 w-4"
              />
              Email this offer to the {customers(subscribers)} who signed up for offers
            </label>
            {form.sendEmail && (
              <>
                <Input
                  label="Email subject (optional)"
                  id="promo-subject"
                  placeholder={`${offerPreview} at PrintBasket — use code ${form.code || 'SAVE10'}`}
                  value={form.subject}
                  onChange={set('subject')}
                  maxLength={150}
                />
                <div>
                  <label htmlFor="promo-message" className="block text-sm font-medium text-gray-700 mb-2">
                    Message (optional)
                  </label>
                  <textarea
                    id="promo-message"
                    rows={4}
                    value={form.message}
                    onChange={set('message')}
                    placeholder="e.g. Start the new year with fresh business cards, flyers and banners. Use your code at checkout before it runs out."
                    className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-primary"
                  />
                </div>
                <p className="text-xs text-neutral-dark">
                  The email includes the code, the offer, the end date and an unsubscribe link. Sending can take a minute for a long list.
                </p>
              </>
            )}
          </div>

          {result && (
            <div
              className={`rounded-lg border px-4 py-3 text-sm ${
                result.ok ? 'border-green-200 bg-green-50 text-green-800' : 'border-red-200 bg-red-50 text-red-700'
              }`}
            >
              {result.text}
            </div>
          )}

          <div className="flex flex-wrap items-center gap-4">
            <Button type="submit" disabled={busy}>
              {busy ? (form.sendEmail ? 'Sending…' : 'Creating…') : form.sendEmail ? 'Create and send' : 'Create code'}
            </Button>
            {busy && form.sendEmail && (
              <p className="text-sm text-neutral-dark">
                Emailing {customers(subscribers)} — please keep this page open until it finishes.
              </p>
            )}
          </div>
        </form>
      </div>

      <div className="bg-white rounded-lg shadow-sm p-6">
        <h2 className="font-heading text-2xl font-bold text-primary-dark mb-6">Promotions</h2>
        {listError && <div className="mb-4 rounded-lg border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-700">{listError}</div>}
        {data === null && !loadError && <p className="text-neutral-dark">Loading…</p>}
        {data?.promotions.length === 0 && <p className="text-neutral-dark">No promotions yet. Create your first discount code above.</p>}
        <div className="divide-y divide-neutral-medium">
          {data?.promotions.map((p) => {
            const badge = p.expired
              ? { text: 'Expired', cls: 'bg-gray-200 text-gray-700' }
              : p.active
                ? { text: 'Active', cls: 'bg-green-100 text-green-800' }
                : { text: 'Inactive', cls: 'bg-amber-100 text-amber-800' };
            return (
              <div key={p.id} className="py-4 flex flex-col gap-3 md:flex-row md:items-center md:justify-between text-sm">
                <div className="min-w-0">
                  <div className="flex flex-wrap items-center gap-2">
                    <span className="font-semibold text-gray-900">{p.name}</span>
                    <span className={`rounded-full px-2.5 py-0.5 text-xs font-medium ${badge.cls}`}>{badge.text}</span>
                  </div>
                  <p className="text-neutral-dark">
                    {describeOffer(p.type, p.value, p.minOrder)} · ends {longDate(p.validUntil)}
                  </p>
                  <div className="mt-1 flex flex-wrap gap-x-4 gap-y-1">
                    {p.codes.map((c) => (
                      <span key={c.code} className="text-neutral-dark">
                        <span className="font-mono font-medium text-primary-dark">{c.code}</span> — used {c.used}
                        {c.limit ? ` of ${c.limit}` : ' times'}
                      </span>
                    ))}
                  </div>
                </div>
                {!p.expired && (
                  <Button
                    size="sm"
                    variant={p.active ? 'ghost' : 'outline'}
                    isLoading={toggling === p.id}
                    onClick={() => toggle(p)}
                    className="shrink-0"
                  >
                    {p.active ? 'Switch off' : 'Switch on'}
                  </Button>
                )}
              </div>
            );
          })}
        </div>
      </div>
    </>
  );
}
