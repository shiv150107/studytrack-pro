'use client';

import React, { useEffect } from 'react';
import { useRouter, usePathname } from 'next/navigation';
import { useAuth } from '@/contexts/AuthContext';
import { Loader2 } from 'lucide-react';

export function AuthGuard({ children }: { children: React.ReactNode }) {
  const { user, loading } = useAuth();
  const router = useRouter();
  const pathname = usePathname();

  useEffect(() => {
    if (!loading && !user) {
      // Save current path to redirect back after login
      router.push(`/login?redirect=${encodeURIComponent(pathname)}`);
    }
  }, [user, loading, router, pathname]);

  if (loading || !user) {
    return (
      <div className="flex min-h-screen items-center justify-center bg-[#090514] text-white">
        <div className="text-center">
          <Loader2 className="mx-auto h-12 width-12 animate-spin text-indigo-500" />
          <p className="mt-4 text-sm text-zinc-400">Loading your profile...</p>
        </div>
      </div>
    );
  }

  return <>{children}</>;
}
