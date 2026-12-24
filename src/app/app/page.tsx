'use client';

import { useEffect } from 'react';
import { useRouter } from 'next/navigation';
import { loadState, saveState } from '@/lib/store';

export default function AppEntry() {
  const router = useRouter();

  useEffect(() => {
    const s = loadState();
    if (!s.profile.onboarded) {
      saveState({
        ...s,
        profile: { name: 'User', targetRole: '', bio: '', onboarded: true },
      });
    }
    router.replace('/app/portfolio');
  }, [router]);

  return (
    <div className="min-h-screen flex items-center justify-center" style={{ background: 'var(--bg)' }}>
      <p className="text-sm" style={{ color: 'var(--fg-muted)' }}>Loading...</p>
    </div>
  );
}
