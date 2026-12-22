'use client';

import { useEffect, useRef } from 'react';
import { useRouter } from 'next/navigation';
import { apiClient } from '@/lib/api-client';
import { useAuth } from '@/contexts/auth-context';

/** Google / GitHub send people back here (via the API) with their sign-in tokens. */
export default function OAuthCallbackPage() {
  const router = useRouter();
  const { refreshUser } = useAuth();
  const started = useRef(false);

  useEffect(() => {
    if (started.current) return;
    started.current = true;
    const params = new URLSearchParams(window.location.hash.slice(1));
    // Clear the tokens out of the address bar and history straight away.
    window.history.replaceState(null, '', '/auth/callback');
    const accessToken = params.get('accessToken');
    const refreshToken = params.get('refreshToken');
    const next = params.get('next');
    if (!accessToken || !refreshToken) {
      router.replace('/login?oauth=failed');
      return;
    }
    apiClient.acceptOAuthTokens({ accessToken, refreshToken });
    refreshUser().then(() => router.replace(next && next.startsWith('/') && !next.startsWith('//') ? next : '/dashboard'));
  }, [refreshUser, router]);

  return <main className="flex-1 flex items-center justify-center py-24 text-gray-600">Signing you in…</main>;
}
