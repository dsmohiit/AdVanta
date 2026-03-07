'use client';

import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { useState } from 'react';
import toast from 'react-hot-toast';
import Spinner from '@/components/ui/spinner';
import { allowPublicSignup, shouldShowTestAccounts } from '@/lib/api';
import { useAuth } from '@/lib/auth-context';

const testAccounts = [
  { role: 'Admin', email: 'admin@bidfluxmedia.com', password: 'Admin@123' },
  { role: 'Developer', email: 'developer@bidfluxmedia.com', password: 'Developer@123' },
  { role: 'Advertiser', email: 'advertiser@bidfluxmedia.com', password: 'Advertiser@123' },
];

export default function LoginPage() {
  const { login } = useAuth();
  const router = useRouter();
  const signupEnabled = allowPublicSignup();
  const showTestAccounts = shouldShowTestAccounts();
  const [form, setForm] = useState({
    email: showTestAccounts ? 'developer@bidfluxmedia.com' : '',
    password: showTestAccounts ? 'Developer@123' : '',
  });
  const [loading, setLoading] = useState(false);

  async function handleSubmit(event) {
    event.preventDefault();
    setLoading(true);

    try {
      await login(form);
      toast.success('You are now signed in.');
      router.push('/dashboard');
    } catch (error) {
      toast.error(error.requestId ? `${error.message} (Request ID: ${error.requestId})` : error.message);
    } finally {
      setLoading(false);
    }
  }

  return (
    <main className="mx-auto flex min-h-screen w-full max-w-7xl items-center px-6 py-12 lg:px-10">
      <div className={`grid w-full gap-8 ${showTestAccounts ? 'lg:grid-cols-[1fr_0.9fr]' : 'lg:grid-cols-1'}`}>
        <section className="rounded-[32px] border border-white/60 bg-white/80 p-8 shadow-soft backdrop-blur">
          <p className="text-sm font-semibold uppercase tracking-[0.24em] text-brand">Welcome back</p>
          <h1 className="mt-3 font-display text-4xl font-semibold text-ink">Sign in to BidFlux Media</h1>
          <p className="mt-3 text-slate-600">
            {showTestAccounts ? 'Use a test account below or sign up as a developer or advertiser.' : 'Sign in with your BidFlux Media account.'}
          </p>

          <form className="mt-8 space-y-4" onSubmit={handleSubmit}>
            <div>
              <label className="mb-2 block text-sm font-medium text-slate-700">Email</label>
              <input
                className="w-full rounded-2xl border border-slate-200 bg-white px-4 py-3 text-sm"
                type="email"
                value={form.email}
                onChange={(event) => setForm((current) => ({ ...current, email: event.target.value }))}
                required
              />
            </div>
            <div>
              <label className="mb-2 block text-sm font-medium text-slate-700">Password</label>
              <input
                className="w-full rounded-2xl border border-slate-200 bg-white px-4 py-3 text-sm"
                type="password"
                value={form.password}
                onChange={(event) => setForm((current) => ({ ...current, password: event.target.value }))}
                required
              />
            </div>
            <button
              type="submit"
              disabled={loading}
              className="w-full rounded-2xl bg-ink px-4 py-3 text-sm font-semibold text-white transition hover:bg-slate-800 disabled:cursor-not-allowed disabled:opacity-70"
            >
              {loading ? 'Signing in...' : 'Sign in'}
            </button>
          </form>

          {loading ? <div className="mt-4"><Spinner label="Signing you in..." /></div> : null}

          {signupEnabled ? (
            <p className="mt-6 text-sm text-slate-500">
              Need a new account?{' '}
              <Link href="/signup" className="font-semibold text-brand">
                Create one here
              </Link>
            </p>
          ) : (
            <p className="mt-6 text-sm text-slate-500">Need access? Contact your administrator.</p>
          )}
        </section>

        {showTestAccounts ? (
          <section className="rounded-[32px] border border-white/60 bg-gradient-to-br from-ink to-slate-900 p-8 text-white shadow-soft">
            <p className="text-sm font-semibold uppercase tracking-[0.24em] text-white/60">Test accounts</p>
            <div className="mt-6 space-y-4">
              {testAccounts.map((item) => (
                <button
                  type="button"
                  key={item.role}
                  onClick={() => setForm({ email: item.email, password: item.password })}
                  className="w-full rounded-3xl border border-white/10 bg-white/5 p-5 text-left transition hover:bg-white/10"
                >
                  <p className="text-lg font-semibold">{item.role}</p>
                  <p className="mt-1 text-sm text-white/75">{item.email}</p>
                  <p className="mt-3 text-sm text-white/55">Tap to autofill this account.</p>
                </button>
              ))}
            </div>
          </section>
        ) : null}
      </div>
    </main>
  );
}
