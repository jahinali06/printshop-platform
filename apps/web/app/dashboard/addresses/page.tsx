'use client';

import { useEffect, useState } from 'react';
import Link from 'next/link';
import { DashboardNav } from '@/components/dashboard/dashboard-nav';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { apiClient, type Address, type AddressInput } from '@/lib/api-client';
import { useRequireAuth } from '@/lib/use-require-auth';

const EMPTY: AddressInput = {
  firstName: '',
  lastName: '',
  company: '',
  line1: '',
  line2: '',
  city: '',
  county: '',
  postcode: '',
  country: 'United Kingdom',
  phone: '',
  isDefault: false,
};

/** The customer's address book (addresses table). Checkout adds to it automatically. */
export default function AddressesPage() {
  const { user, isLoading } = useRequireAuth();
  const [addresses, setAddresses] = useState<Address[] | null>(null);
  const [adding, setAdding] = useState(false);
  const [form, setForm] = useState<AddressInput>(EMPTY);
  const [busy, setBusy] = useState(false);
  const [message, setMessage] = useState<{ ok: boolean; text: string } | null>(null);

  const load = () =>
    apiClient
      .getAddresses()
      .then(setAddresses)
      .catch(() => setMessage({ ok: false, text: 'We could not load your addresses. Please refresh the page.' }));

  useEffect(() => {
    if (user) load();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [user?.id]);

  const set = (key: keyof AddressInput) => (e: React.ChangeEvent<HTMLInputElement>) =>
    setForm((f) => ({ ...f, [key]: e.target.type === 'checkbox' ? e.target.checked : e.target.value }));

  const save = async (e: React.FormEvent) => {
    e.preventDefault();
    setBusy(true);
    setMessage(null);
    try {
      await apiClient.addAddress(form);
      setForm(EMPTY);
      setAdding(false);
      setMessage({ ok: true, text: 'Address saved.' });
      await load();
    } catch (err) {
      setMessage({ ok: false, text: (err as Error).message || 'Could not save the address.' });
    } finally {
      setBusy(false);
    }
  };

  const makeDefault = async (id: string) => {
    setMessage(null);
    try {
      await apiClient.setDefaultAddress(id);
      await load();
    } catch (err) {
      setMessage({ ok: false, text: (err as Error).message });
    }
  };

  const remove = async (a: Address) => {
    if (!window.confirm(`Delete the address at ${a.line1}?`)) return;
    setMessage(null);
    try {
      await apiClient.deleteAddress(a.id);
      setMessage({ ok: true, text: 'Address deleted.' });
      await load();
    } catch (err) {
      setMessage({ ok: false, text: (err as Error).message });
    }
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
            <span>Addresses</span>
          </div>
          <h1 className="font-heading text-3xl font-bold text-primary-dark">My Addresses</h1>
        </div>
      </div>

      <div className="container mx-auto px-4 py-8">
        <div className="grid grid-cols-1 lg:grid-cols-4 gap-8">
          <DashboardNav active="/dashboard/addresses" />
          <main className="lg:col-span-3 space-y-6">
            {message && (
              <div
                className={`rounded-lg border px-4 py-3 text-sm ${
                  message.ok ? 'border-green-200 bg-green-50 text-green-800' : 'border-red-200 bg-red-50 text-red-700'
                }`}
              >
                {message.text}
              </div>
            )}

            <div className="bg-white rounded-lg shadow-sm p-6">
              <div className="mb-6 flex items-center justify-between">
                <h2 className="font-heading text-2xl font-bold text-primary-dark">Saved addresses</h2>
                {!adding && <Button onClick={() => setAdding(true)}>Add address</Button>}
              </div>

              {addresses === null && <p className="text-neutral-dark">Loading…</p>}
              {addresses?.length === 0 && !adding && (
                <p className="text-neutral-dark">
                  You have no saved addresses yet. Addresses you use at checkout are saved here automatically.
                </p>
              )}

              <div className="grid gap-4 md:grid-cols-2">
                {addresses?.map((a) => (
                  <div key={a.id} className={`rounded-lg border p-4 text-sm ${a.isDefault ? 'border-primary' : 'border-neutral-medium'}`}>
                    {a.isDefault && (
                      <span className="mb-2 inline-block rounded-full bg-primary/10 px-2.5 py-0.5 text-xs font-medium text-primary">Default</span>
                    )}
                    <p className="text-gray-800">
                      <span className="font-medium">{a.firstName} {a.lastName}</span>
                      {a.company && <><br />{a.company}</>}
                      <br />{a.line1}
                      {a.line2 && <><br />{a.line2}</>}
                      <br />{a.city}{a.county ? `, ${a.county}` : ''} {a.postcode}
                      <br />{a.country}
                      {a.phone && <><br />{a.phone}</>}
                    </p>
                    <div className="mt-3 flex gap-4">
                      {!a.isDefault && (
                        <button onClick={() => makeDefault(a.id)} className="font-medium text-primary hover:text-primary-dark">
                          Make default
                        </button>
                      )}
                      <button onClick={() => remove(a)} className="font-medium text-red-600 hover:text-red-700">
                        Delete
                      </button>
                    </div>
                  </div>
                ))}
              </div>

              {adding && (
                <form onSubmit={save} className="mt-6 space-y-4 border-t pt-6">
                  <h3 className="font-semibold text-gray-900">New address</h3>
                  <div className="grid grid-cols-2 gap-4">
                    <Input label="First Name" value={form.firstName} onChange={set('firstName')} required />
                    <Input label="Last Name" value={form.lastName} onChange={set('lastName')} required />
                  </div>
                  <Input label="Company (optional)" value={form.company} onChange={set('company')} />
                  <Input label="Address Line 1" value={form.line1} onChange={set('line1')} required />
                  <Input label="Address Line 2 (optional)" value={form.line2} onChange={set('line2')} />
                  <div className="grid grid-cols-2 gap-4">
                    <Input label="City" value={form.city} onChange={set('city')} required />
                    <Input label="County (optional)" value={form.county} onChange={set('county')} />
                  </div>
                  <div className="grid grid-cols-2 gap-4">
                    <Input label="Postcode" value={form.postcode} onChange={set('postcode')} required />
                    <Input label="Country" value={form.country} onChange={set('country')} required />
                  </div>
                  <Input label="Phone (optional)" type="tel" value={form.phone} onChange={set('phone')} />
                  <label className="flex items-center gap-2 text-sm text-gray-700">
                    <input type="checkbox" checked={!!form.isDefault} onChange={set('isDefault')} className="h-4 w-4" />
                    Make this my default address
                  </label>
                  <div className="flex gap-3">
                    <Button type="submit" isLoading={busy}>Save address</Button>
                    <Button type="button" variant="outline" onClick={() => { setAdding(false); setForm(EMPTY); }}>
                      Cancel
                    </Button>
                  </div>
                </form>
              )}
            </div>
          </main>
        </div>
      </div>
    </div>
  );
}
