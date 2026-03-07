'use client';

import { LogOut } from 'lucide-react';
import { useAuth } from '@/lib/auth-context';

export default function Header() {
  const { user, logout } = useAuth();
  const today = new Date().toLocaleDateString('en-IN', {
    day: 'numeric',
    month: 'long',
    year: 'numeric',
  });

  return (
    <header className="flex flex-col gap-4 rounded-[28px] border border-white/60 bg-white/80 px-6 py-5 shadow-soft md:flex-row md:items-center md:justify-between">
      <div>
        <p className="text-sm font-medium text-brand">BidFlux Media workspace</p>
        <h1 className="font-display text-2xl font-semibold text-ink">Welcome back, {user?.name}</h1>
        <p className="text-sm text-slate-500">{today} | Monitor monetization, campaigns, and delivery in one place.</p>
      </div>
      <div className="flex items-center gap-3">
        <div className="rounded-2xl bg-slate-100 px-4 py-3 text-sm text-slate-600">
          <span className="font-semibold capitalize text-ink">{user?.role}</span>
          <span className="ml-2">{user?.email}</span>
        </div>
        <button
          type="button"
          onClick={logout}
          className="inline-flex items-center gap-2 rounded-2xl border border-slate-200 bg-white px-4 py-3 text-sm font-semibold text-slate-700 transition hover:border-brand hover:text-brand"
        >
          <LogOut className="h-4 w-4" />
          Logout
        </button>
      </div>
    </header>
  );
}
