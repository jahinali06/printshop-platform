'use client';

import { Suspense } from 'react';
import Link from 'next/link';
import { useSearchParams } from 'next/navigation';

/** Where the unsubscribe link in offer emails lands (the API redirects here). */
// useSearchParams needs a Suspense boundary in this version of Next.js.
export default function UnsubscribedPage() {
  return (
    <div className="min-h-screen bg-light-bg flex items-center justify-center px-4 py-16">
      <div className="bg-white rounded-lg shadow-sm p-8 max-w-lg w-full text-center">
        <Suspense fallback={<p className="text-neutral-dark">Loading…</p>}>
          <UnsubscribedMessage />
        </Suspense>
      </div>
    </div>
  );
}

function UnsubscribedMessage() {
  const failed = useSearchParams().get('error') === '1';

  return (
    <>
      <h1 className="font-heading text-3xl font-bold text-primary-dark mb-4">
        {failed ? 'This link has not worked' : 'You have been unsubscribed'}
      </h1>
      {failed ? (
        <p className="text-neutral-dark mb-8">
          The unsubscribe link was invalid or has expired. You can switch offers off at any time in your{' '}
          <Link href="/dashboard/profile" className="font-medium text-primary hover:text-primary-dark">Profile Settings</Link>.
        </p>
      ) : (
        <p className="text-neutral-dark mb-8">
          You won&apos;t get offers from PrintBasket any more. You&apos;ll still get emails about your orders.
        </p>
      )}
      <div className="flex flex-wrap justify-center gap-4">
        <Link href="/" className="inline-flex items-center justify-center rounded-lg bg-primary px-6 py-3 font-semibold text-white hover:bg-primary/90">
          Back to the home page
        </Link>
        <Link
          href="/dashboard/profile"
          className="inline-flex items-center justify-center rounded-lg border-2 border-primary px-6 py-3 font-semibold text-primary hover:bg-primary hover:text-white"
        >
          Profile Settings
        </Link>
      </div>
    </>
  );
}
