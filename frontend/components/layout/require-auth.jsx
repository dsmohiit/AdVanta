'use client';

import { useEffect } from 'react';
import { usePathname, useRouter } from 'next/navigation';
import Spinner from '@/components/ui/spinner';
import { useAuth } from '@/lib/auth-context';

export default function RequireAuth({ children, roles }) {
  const { user, loading } = useAuth();
  const router = useRouter();
  const pathname = usePathname();

  useEffect(() => {
    if (!loading && !user) {
      router.replace(`/login?next=${encodeURIComponent(pathname)}`);
    }
  }, [loading, pathname, router, user]);

  if (loading) {
    return (
      <div className="flex min-h-screen items-center justify-center bg-mist">
        <Spinner label="Checking your session..." />
      </div>
    );
  }

  if (!user) {
    return null;
  }

  if (roles && !roles.includes(user.role)) {
    return (
      <div className="rounded-3xl border border-amber-200 bg-amber-50 px-6 py-8 text-center shadow-soft">
        <h2 className="font-display text-2xl text-ink">Access limited</h2>
        <p className="mt-2 text-sm text-slate-600">This area is available only for the selected account role.</p>
      </div>
    );
  }

  return children;
}

