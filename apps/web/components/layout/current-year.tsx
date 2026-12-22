'use client';

import { useEffect, useState } from 'react';

// The year is read after mount so the footer can stay prerendered:
// Next.js rejects `new Date()` during prerendering, even in client components.
export function CurrentYear() {
  const [year, setYear] = useState<number | null>(null);

  useEffect(() => {
    setYear(new Date().getFullYear());
  }, []);

  return <>{year}</>;
}
