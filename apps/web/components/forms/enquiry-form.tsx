'use client';

import { useState } from 'react';
import Link from 'next/link';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { useAuth } from '@/contexts/auth-context';
import { apiClient } from '@/lib/api-client';

export type EnquiryType = NonNullable<Parameters<typeof apiClient.sendContactMessage>[0]['type']>;

export interface EnquiryFormProps {
  /** Saved with the message so it reaches the right team. */
  type: EnquiryType;
  title?: string;
  submitLabel?: string;
  messagePlaceholder?: string;
  /** Show a company name field (business enquiries). */
  showCompany?: boolean;
  /** Show a subject field (general contact form). */
  showSubject?: boolean;
  /** Subject sent with the message when no subject field is shown. */
  defaultSubject?: string;
}

const EMPTY = { phone: '', company: '', subject: '', message: '' };

/** A contact/enquiry form that saves the message to the database via the API. */
export function EnquiryForm({
  type,
  title = 'Send us a message',
  submitLabel = 'Send message',
  messagePlaceholder = 'How can we help?',
  showCompany = false,
  showSubject = false,
  defaultSubject,
}: EnquiryFormProps) {
  const { user } = useAuth();
  const [form, setForm] = useState(EMPTY);
  // Name and email stay null until typed in, so signed-in customers see their account details prefilled.
  const [contact, setContact] = useState<{ name: string | null; email: string | null }>({ name: null, email: null });
  const name = contact.name ?? (user ? `${user.firstName} ${user.lastName}`.trim() : '');
  const email = contact.email ?? user?.email ?? '';
  const [busy, setBusy] = useState(false);
  const [result, setResult] = useState<{ ok: boolean; text: string } | null>(null);

  const set = (key: keyof typeof EMPTY) => (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) =>
    setForm((f) => ({ ...f, [key]: e.target.value }));

  const submit = async (e: React.FormEvent) => {
    e.preventDefault();
    setBusy(true);
    setResult(null);
    try {
      await apiClient.sendContactMessage({
        type,
        name: name.trim(),
        email: email.trim(),
        phone: form.phone.trim() || undefined,
        company: showCompany ? form.company.trim() || undefined : undefined,
        subject: (showSubject ? form.subject.trim() : '') || defaultSubject || undefined,
        message: form.message.trim(),
      });
      setForm(EMPTY);
      setResult({ ok: true, text: 'Thank you, your message has been sent. We will reply by email as soon as we can.' });
    } catch (err) {
      setResult({ ok: false, text: (err as Error).message || 'Your message could not be sent. Please try again.' });
    } finally {
      setBusy(false);
    }
  };

  const idPrefix = `enquiry-${type.toLowerCase()}`;

  return (
    <div className="rounded-lg bg-white p-6 shadow-sm border border-neutral-medium">
      <h2 className="font-heading text-2xl font-bold text-primary-dark mb-1">{title}</h2>
      <p className="text-sm text-neutral-dark mb-6">We answer all messages by email.</p>

      {result && (
        <div
          role="status"
          className={`mb-6 rounded-lg border px-4 py-3 text-sm ${
            result.ok ? 'border-green-200 bg-green-50 text-green-800' : 'border-red-200 bg-red-50 text-red-700'
          }`}
        >
          {result.text}
        </div>
      )}

      <form onSubmit={submit} className="space-y-4">
        <fieldset disabled={busy} className="space-y-4">
          <div className="grid gap-4 md:grid-cols-2">
            <Input id={`${idPrefix}-name`} label="Your name" value={name} onChange={(e) => setContact((c) => ({ ...c, name: e.target.value }))} required autoComplete="name" />
            <Input id={`${idPrefix}-email`} label="Email" type="email" value={email} onChange={(e) => setContact((c) => ({ ...c, email: e.target.value }))} required autoComplete="email" />
          </div>
          <div className="grid gap-4 md:grid-cols-2">
            {showCompany && (
              <Input id={`${idPrefix}-company`} label="Company" value={form.company} onChange={set('company')} autoComplete="organization" />
            )}
            <Input id={`${idPrefix}-phone`} label="Phone (optional)" type="tel" value={form.phone} onChange={set('phone')} autoComplete="tel" />
          </div>
          {showSubject && (
            <Input id={`${idPrefix}-subject`} label="Subject" value={form.subject} onChange={set('subject')} required />
          )}
          <div>
            <label htmlFor={`${idPrefix}-message`} className="block text-sm font-medium text-gray-700 mb-2">
              Message
            </label>
            <textarea
              id={`${idPrefix}-message`}
              value={form.message}
              onChange={set('message')}
              required
              rows={6}
              placeholder={messagePlaceholder}
              className="w-full px-4 py-3 border border-gray-300 rounded-lg transition-colors hover:border-gray-400 focus:outline-none focus:ring-2 focus:ring-primary focus:border-transparent disabled:bg-gray-100"
            />
          </div>
        </fieldset>
        <Button type="submit" isLoading={busy}>
          {submitLabel}
        </Button>
        <p className="text-xs text-neutral-dark">
          We use your details only to reply to this message. See our <Link href="/privacy" className="text-primary hover:underline">privacy policy</Link>.
        </p>
      </form>
    </div>
  );
}
