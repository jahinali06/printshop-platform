import type { Metadata } from 'next';
import { Suspense } from 'react';
import { SearchResults } from './search-results';

export const metadata: Metadata = {
  title: 'Search | PrintBaskets',
  description: 'Search every product we print.',
};

export default function SearchPage() {
  return (
    <main className="flex-1 bg-white">
      <Suspense fallback={null}>
        <SearchResults />
      </Suspense>
    </main>
  );
}
