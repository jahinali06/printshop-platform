import Link from 'next/link';
import type { ReactNode } from 'react';

export interface Crumb {
  name: string;
  href?: string;
}

/** Shared layout for information pages: breadcrumb, title band and a content column. */
export function ContentPage({
  title,
  intro,
  crumbs = [],
  notice,
  children,
  wide = false,
}: {
  title: string;
  intro?: ReactNode;
  /** Breadcrumbs after "Home"; the last one is the current page. */
  crumbs?: Crumb[];
  /** A highlighted notice shown above the content (e.g. draft legal text). */
  notice?: ReactNode;
  children: ReactNode;
  wide?: boolean;
}) {
  return (
    <main className="flex-1 bg-neutral-light">
      <section className="bg-light-bg px-6 py-10 border-b border-neutral-medium">
        <div className="container mx-auto max-w-7xl">
          <nav className="mb-3 text-sm text-gray-600" aria-label="Breadcrumb">
            <Link href="/" className="hover:text-primary">Home</Link>
            {crumbs.map((c) => (
              <span key={c.name}>
                <span className="mx-1 text-gray-400">/</span>
                {c.href ? (
                  <Link href={c.href} className="hover:text-primary">{c.name}</Link>
                ) : (
                  <span className="text-gray-900">{c.name}</span>
                )}
              </span>
            ))}
          </nav>
          <h1 className="font-heading text-4xl font-bold text-primary-dark md:text-5xl">{title}</h1>
          {intro && <p className="mt-3 max-w-3xl text-lg text-neutral-dark">{intro}</p>}
        </div>
      </section>
      <div className={`container mx-auto px-6 py-10 ${wide ? 'max-w-7xl' : 'max-w-4xl'}`}>
        {notice && (
          <div className="mb-8 rounded-lg border border-amber-300 bg-amber-50 px-4 py-3 text-sm font-semibold text-amber-900" role="note">
            {notice}
          </div>
        )}
        {children}
      </div>
    </main>
  );
}

/** A white card section with a heading and readable body text. */
export function Section({ title, id, children }: { title?: string; id?: string; children: ReactNode }) {
  return (
    <section id={id} className="mb-6 rounded-lg bg-white p-6 shadow-sm border border-neutral-medium">
      {title && <h2 className="font-heading text-2xl font-bold text-primary-dark mb-3">{title}</h2>}
      <div className="space-y-3 text-gray-700 leading-relaxed [&_ul]:list-disc [&_ul]:pl-6 [&_ul]:space-y-1 [&_ol]:list-decimal [&_ol]:pl-6 [&_ol]:space-y-1 [&_a]:text-primary [&_a:hover]:underline [&_h3]:font-heading [&_h3]:text-lg [&_h3]:font-semibold [&_h3]:text-gray-900 [&_h3]:mt-4">
        {children}
      </div>
    </section>
  );
}

/** A grid of linked cards. */
export function LinkCards({ items }: { items: { title: string; href: string; description: string }[] }) {
  return (
    <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3 mb-8">
      {items.map((i) => (
        <Link
          key={i.href}
          href={i.href}
          className="group rounded-lg bg-white p-6 shadow-sm border border-neutral-medium hover:border-primary transition-colors"
        >
          <h2 className="font-heading text-xl font-semibold text-primary-dark group-hover:text-primary">{i.title} →</h2>
          <p className="mt-2 text-sm text-neutral-dark">{i.description}</p>
        </Link>
      ))}
    </div>
  );
}
