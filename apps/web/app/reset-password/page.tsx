'use client';

import Link from 'next/link';
import { Suspense, useState } from 'react';
import { useSearchParams } from 'next/navigation';
import { Input } from '@/components/ui/input';
import { Button } from '@/components/ui/button';
import { AuthCard } from '@/components/auth/auth-card';
import { apiClient } from '@/lib/api-client';

// useSearchParams needs a Suspense boundary in this version of Next.js.
export default function ResetPasswordPage() {
  return (
    <Suspense fallback={null}>
      <ResetPasswordForm />
    </Suspense>
  );
}

function ResetPasswordForm() {
  const token = useSearchParams().get('token') ?? '';
  const [password, setPassword] = useState('');
  const [confirm, setConfirm] = useState('');
  const [saving, setSaving] = useState(false);
  const [done, setDone] = useState(false);
  const [error, setError] = useState('');

  const submit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    if (password.length < 8) return setError('Your new password must be at least 8 characters.');
    if (password !== confirm) return setError('The two passwords don’t match.');
    setSaving(true);
    try {
      await apiClient.resetPassword(token, password);
      setDone(true);
    } catch (err) {
      setError((err as Error).message || 'Something went wrong. Please try again.');
    } finally {
      setSaving(false);
    }
  };

  if (!token) {
    return (
      <AuthCard title="Reset your password" subtitle="This link isn't complete">
        <p className="text-gray-700">Please open the link from your email again, or ask for a new one.</p>
        <Link href="/forgot-password" className="mt-4 inline-block font-medium text-primary hover:text-primary/80">
          Ask for a new link
        </Link>
      </AuthCard>
    );
  }

  return (
    <AuthCard title="Choose a new password" subtitle="Enter it twice to make sure it's right">
      {done ? (
        <div className="space-y-4 text-gray-700">
          <p>Your password has been changed. You can now sign in with it.</p>
          <Link href="/login" className="inline-block font-medium text-primary hover:text-primary/80">
            Sign in
          </Link>
        </div>
      ) : (
        <form onSubmit={submit} className="space-y-6">
          {error && (
            <div className="bg-error/10 border border-error/20 text-error px-4 py-3 rounded-lg text-sm">
              {error}{' '}
              {/expired|invalid/i.test(error) && (
                <Link href="/forgot-password" className="font-medium underline">
                  Ask for a new link
                </Link>
              )}
            </div>
          )}
          <Input label="New password" type="password" value={password} onChange={(e) => setPassword(e.target.value)} placeholder="At least 8 characters" autoComplete="new-password" required />
          <Input label="Confirm new password" type="password" value={confirm} onChange={(e) => setConfirm(e.target.value)} autoComplete="new-password" required />
          <Button type="submit" className="w-full" disabled={saving}>
            {saving ? 'Saving…' : 'Save new password'}
          </Button>
        </form>
      )}
    </AuthCard>
  );
}
