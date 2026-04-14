'use client';

import { useEffect } from 'react';
import { useRouter } from 'next/navigation';
import { useAuth } from '@/context/AuthContext';

export default function AuthGuard({ children }: { children: React.ReactNode }) {
  const { user, loading } = useAuth();
  const router = useRouter();

  useEffect(() => {
    if (!loading && !user) {
      router.push('/login');
    }
  }, [user, loading, router]);

  // Show a slim top progress bar while auth resolves, not a full-page block
  if (loading) {
    return (
      <div className="min-h-screen">
        <div className="h-1 w-full bg-zinc-100">
          <div className="h-1 animate-pulse bg-emerald-400 w-1/2" />
        </div>
      </div>
    );
  }

  if (!user) return null;

  return <>{children}</>;
}
