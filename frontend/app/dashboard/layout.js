'use client';

import Header from '@/components/layout/header';
import RequireAuth from '@/components/layout/require-auth';
import Sidebar from '@/components/layout/sidebar';

export default function DashboardLayout({ children }) {
  return (
    <RequireAuth>
      <div className="flex min-h-screen bg-transparent">
        <div className="hidden xl:block">
          <Sidebar />
        </div>
        <main className="flex-1 px-4 py-4 sm:px-6 lg:px-8">
          <div className="xl:hidden">
            <Sidebar mobile />
          </div>
          <Header />
          <div className="mt-6">{children}</div>
        </main>
      </div>
    </RequireAuth>
  );
}

