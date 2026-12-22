import Link from 'next/link';

const LINKS = [
  { href: '/dashboard', label: 'Dashboard' },
  { href: '/dashboard/orders', label: 'Orders' },
  { href: '/dashboard/quotes', label: 'Quotes' },
  { href: '/dashboard/addresses', label: 'Addresses' },
  { href: '/dashboard/profile', label: 'Profile Settings' },
];

/** The account sidebar shared by every dashboard page. */
export function DashboardNav({ active }: { active: string }) {
  return (
    <aside className="lg:col-span-1">
      <nav className="bg-white rounded-lg shadow-sm overflow-hidden">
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
      </nav>
    </aside>
  );
}
