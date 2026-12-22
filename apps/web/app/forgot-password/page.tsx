'use client';

import Link from 'next/link';
import { useState } from 'react';
import { Input } from '@/components/ui/input';
import { Button } from '@/components/ui/button';
import { AuthCard } from '@/components/auth/auth-card';
import { apiClient } from '@/lib/api-client';

export default function ForgotPasswordPage() {
  const [email, setEmail] = useState('');
  const [sending, setSending] = useState(false);
  const [sent, setSent] = useState(false);
  const [error, setError] = useState('');

  const submit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    setSending(true);
    try {
      await apiClient.forgotPassword(email.trim());
      setSent(true);
    } catch (err) {
      setError((err as Error).message || 'Something went wrong. Please try again.');
    } finally {
      setSending(false);
    }
  };

  return (
    <AuthCard title="Forgot your password?" subtitle="We'll email you a link to choose a new one">
      {sent ? (
        <div className="space-y-4 text-gray-700">
          <p>
            If <strong>{email.trim()}</strong> has a PrintBaskets account, we&apos;ve sent it a link to reset the password.
            The link works for one hour.
          </p>
          <p className="text-sm text-gray-500">Not arrived? Check your spam folder, or try again in a few minutes.</p>
          <Link href="/login" className="inline-block font-medium text-primary hover:text-primary/80">
            Back to sign in
          </Link>
        </div>
      ) : (
        <form onSubmit={submit} className="space-y-6">
          {error && <div className="bg-error/10 border border-error/20 text-error px-4 py-3 rounded-lg text-sm">{error}</div>}
          <Input label="Email Address" type="email" value={email} onChange={(e) => setEmail(e.target.value)} placeholder="you@example.com" required />
          <Button type="submit" className="w-full" disabled={sending}>
            {sending ? 'Sending…' : 'Send reset link'}
          </Button>
          <p className="text-center text-sm text-gray-600">
            Remembered it?{' '}
            <Link href="/login" className="font-medium text-primary hover:text-primary/80">
              Sign in
            </Link>
          </p>
        </form>
      )}
    </AuthCard>
  );
}
