'use client';

import Image from 'next/image';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { BarChart3, BriefcaseBusiness, Building2, Code2, LayoutDashboard, ShieldCheck } from 'lucide-react';
import { useAuth } from '@/lib/auth-context';

const navigationByRole = {
  developer: [
    { href: '/dashboard', label: 'Overview', icon: LayoutDashboard },
    { href: '/dashboard/apps', label: 'Apps & Ad Units', icon: Code2 },
    { href: '/dashboard/sdk-lab', label: 'SDK Lab', icon: BarChart3 },
  ],
  advertiser: [
    { href: '/dashboard', label: 'Overview', icon: LayoutDashboard },
    { href: '/dashboard/campaigns', label: 'Campaigns', icon: BriefcaseBusiness },
  ],
  admin: [
    { href: '/dashboard', label: 'Overview', icon: LayoutDashboard },
    { href: '/dashboard/admin', label: 'Admin Panel', icon: ShieldCheck },
    { href: '/dashboard/sdk-lab', label: 'SDK Lab', icon: BarChart3 },
  ],
};

export default function Sidebar({ mobile = false }) {
  const pathname = usePathname();
  const { user } = useAuth();
  const items = navigationByRole[user?.role] || [];

  return (
    <aside className={`flex w-full flex-col bg-white/80 px-5 py-6 backdrop-blur ${mobile ? 'rounded-[28px] border border-white/60 shadow-soft' : 'min-h-screen max-w-xs border-r border-white/50 xl:max-w-[280px]'}`}>
      <Link href="/dashboard" className="flex items-center gap-3 rounded-2xl px-2 py-2">
        <Image src="/logo-mark.svg" alt="BidFlux Media" width={48} height={48} />
        <div>
          <p className="font-display text-xl font-semibold text-ink">BidFlux Media</p>
          <p className="text-sm text-slate-500">Ad monetization platform</p>
        </div>
      </Link>

      <div className="mt-8 rounded-3xl bg-gradient-to-br from-brand to-brandDark p-5 text-white shadow-soft">
        <p className="text-xs uppercase tracking-[0.2em] text-white/70">Active role</p>
        <div className="mt-2 flex items-center gap-3">
          <div className="rounded-2xl bg-white/15 p-3">
            <Building2 className="h-6 w-6" />
          </div>
          <div>
            <p className="font-semibold capitalize">{user?.role}</p>
            <p className="text-sm text-white/80">{user?.companyName || 'BidFlux Media workspace'}</p>
          </div>
        </div>
      </div>

      <nav className={`mt-8 ${mobile ? 'flex gap-2 overflow-x-auto pb-2' : 'space-y-2'}`}>
        {items.map((item) => {
          const active = pathname === item.href;
          const Icon = item.icon;
          return (
            <Link
              key={item.href}
              href={item.href}
              className={`flex items-center gap-3 rounded-2xl px-4 py-3 text-sm font-medium transition ${mobile ? 'whitespace-nowrap' : ''} ${
                active
                  ? 'bg-ink text-white shadow-soft'
                  : 'text-slate-600 hover:bg-slate-100 hover:text-ink'
              }`}
            >
              <Icon className="h-4 w-4" />
              {item.label}
            </Link>
          );
        })}
      </nav>
    </aside>
  );
}
