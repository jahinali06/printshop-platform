/** Where to go after signing in: the ?next= page if it is a page on this site, otherwise the dashboard. */
export function nextPath(): string {
  if (typeof window === 'undefined') return '/dashboard';
  const next = new URLSearchParams(window.location.search).get('next');
  return next && next.startsWith('/') && !next.startsWith('//') ? next : '/dashboard';
}
