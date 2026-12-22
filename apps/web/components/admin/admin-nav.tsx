'use client';

import Link from 'next/link';
import type { ReactNode } from 'react';
import { useRequireAuth } from '@/lib/use-require-auth';

const LINKS = [
  { href: '/admin/orders', label: 'Orders' },
  { href: '/admin/promotions', label: 'Promotions' },
];

/** The sidebar shared by the staff admin pages. */
export function AdminNav({ active }: { active: string }) {
  return (
    <aside className="lg:col-span-1">
      <nav className="bg-white rounded-lg shadow-sm overflow-hidden">
        <p className="px-4 py-3 text-xs font-semibold uppercase tracking-wide text-neutral-dark border-b border-neutral-medium">
          Staff admin
        </p>
        {LINKS.map((l) => (
          <Link
            key={l.href}
            href={l.href}
            className={
              l.href === active
                ? 'block px-4 py-3 bg-primary text-white font-medium'
                : 'block px-4 py-3 hover:bg-neutral-light transition-colors'
            }
          >
            {l.label}
          </Link>
        ))}
        <Link href="/dashboard" className="block px-4 py-3 text-sm text-neutral-dark hover:bg-neutral-light border-t border-neutral-medium">
          Back to my account
        </Link>
      </nav>
    </aside>
  );
}

/**
 * Page frame for the admin pages: sends signed-out visitors to the login page,
 * turns customers away, and shows the heading and sidebar for staff.
 */
export function AdminPage({ title, active, children }: { title: string; active: string; children: ReactNode }) {
  const { user, isLoading } = useRequireAuth();

  if (isLoading || !user) {
    return <div className="min-h-screen bg-neutral-light flex items-center justify-center text-neutral-dark">Loading…</div>;
  }

  if (user.role === 'CUSTOMER') {
    return (
      <div className="min-h-screen bg-neutral-light flex items-center justify-center px-4">
        <div className="bg-white rounded-lg shadow-sm p-8 max-w-md text-center">
          <h1 className="font-heading text-2xl font-bold text-primary-dark mb-2">Staff only</h1>
          <p className="text-neutral-dark mb-6">This page is for PrintBasket staff only.</p>
          <Link href="/dashboard" className="font-medium text-primary hover:text-primary-dark">
            Go to my account
          </Link>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-neutral-light">
      <div className="bg-white border-b border-neutral-medium">
        <div className="container mx-auto px-4 py-6">
          <div className="flex items-center gap-2 text-sm text-neutral-dark mb-2">
            <span>Admin</span>
            <span>/</span>
            <span>{title}</span>
          </div>
          <h1 className="font-heading text-3xl font-bold text-primary-dark">{title}</h1>
        </div>
      </div>
      <div className="container mx-auto px-4 py-8">
        <div className="grid grid-cols-1 lg:grid-cols-4 gap-8">
          <AdminNav active={active} />
          <main className="lg:col-span-3 space-y-6">{children}</main>
        </div>
      </div>
    </div>
  );
}
