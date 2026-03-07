'use client';

import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { useState } from 'react';
import toast from 'react-hot-toast';
import Spinner from '@/components/ui/spinner';
import { allowPublicSignup } from '@/lib/api';
import { useAuth } from '@/lib/auth-context';

export default function SignupPage() {
  const { signup } = useAuth();
  const router = useRouter();
  const signupEnabled = allowPublicSignup();
  const [form, setForm] = useState({
    name: '',
    email: '',
    password: '',
    companyName: '',
    role: 'developer',
  });
  const [loading, setLoading] = useState(false);

  async function handleSubmit(event) {
    event.preventDefault();

    if (form.password.length < 8) {
      toast.error('Password must be at least 8 characters long.');
      return;
    }

    setLoading(true);
    try {
      await signup(form);
      toast.success('Account created successfully.');
      router.push('/dashboard');
    } catch (error) {
      toast.error(error.requestId ? `${error.message} (Request ID: ${error.requestId})` : error.message);
    } finally {
      setLoading(false);
    }
  }

  if (!signupEnabled) {
    return (
      <main className="mx-auto flex min-h-screen w-full max-w-4xl items-center px-6 py-12">
        <section className="w-full rounded-[32px] border border-white/60 bg-white/85 p-8 shadow-soft backdrop-blur">
          <p className="text-sm font-semibold uppercase tracking-[0.24em] text-brand">Signup disabled</p>
          <h1 className="mt-3 font-display text-4xl font-semibold text-ink">Accounts are created by admins</h1>
          <p className="mt-3 text-slate-600">Public signup is turned off in production. Ask your AdVanta administrator to create a developer or advertiser account for you.</p>
          <p className="mt-6 text-sm text-slate-500">
            Already have an account?{' '}
            <Link href="/login" className="font-semibold text-brand">
              Sign in
            </Link>
          </p>
        </section>
      </main>
    );
  }

  return (
    <main className="mx-auto flex min-h-screen w-full max-w-4xl items-center px-6 py-12">
      <section className="w-full rounded-[32px] border border-white/60 bg-white/85 p-8 shadow-soft backdrop-blur">
        <p className="text-sm font-semibold uppercase tracking-[0.24em] text-brand">Create account</p>
        <h1 className="mt-3 font-display text-4xl font-semibold text-ink">Start using AdVanta</h1>
        <p className="mt-3 text-slate-600">Choose developer if you publish apps, or advertiser if you run campaigns.</p>

        <form className="mt-8 grid gap-4 md:grid-cols-2" onSubmit={handleSubmit}>
          <div>
            <label className="mb-2 block text-sm font-medium text-slate-700">Full name</label>
            <input className="w-full rounded-2xl border border-slate-200 px-4 py-3 text-sm" value={form.name} onChange={(event) => setForm((current) => ({ ...current, name: event.target.value }))} required />
          </div>
          <div>
            <label className="mb-2 block text-sm font-medium text-slate-700">Company name</label>
            <input className="w-full rounded-2xl border border-slate-200 px-4 py-3 text-sm" value={form.companyName} onChange={(event) => setForm((current) => ({ ...current, companyName: event.target.value }))} />
          </div>
          <div>
            <label className="mb-2 block text-sm font-medium text-slate-700">Email</label>
            <input className="w-full rounded-2xl border border-slate-200 px-4 py-3 text-sm" type="email" value={form.email} onChange={(event) => setForm((current) => ({ ...current, email: event.target.value }))} required />
          </div>
          <div>
            <label className="mb-2 block text-sm font-medium text-slate-700">Password</label>
            <input className="w-full rounded-2xl border border-slate-200 px-4 py-3 text-sm" type="password" value={form.password} onChange={(event) => setForm((current) => ({ ...current, password: event.target.value }))} required />
          </div>
          <div className="md:col-span-2">
            <label className="mb-2 block text-sm font-medium text-slate-700">Role</label>
            <div className="grid gap-3 sm:grid-cols-2">
              {['developer', 'advertiser'].map((role) => (
                <button
                  type="button"
                  key={role}
                  onClick={() => setForm((current) => ({ ...current, role }))}
                  className={`rounded-2xl border px-4 py-4 text-left text-sm transition ${
                    form.role === role ? 'border-brand bg-brand/5 text-brand' : 'border-slate-200 bg-white text-slate-600'
                  }`}
                >
                  <p className="font-semibold capitalize">{role}</p>
                  <p className="mt-1 text-xs text-slate-500">{role === 'developer' ? 'Create apps and view earnings.' : 'Launch campaigns and monitor spend.'}</p>
                </button>
              ))}
            </div>
          </div>
          <div className="md:col-span-2">
            <button type="submit" disabled={loading} className="w-full rounded-2xl bg-ink px-4 py-3 text-sm font-semibold text-white transition hover:bg-slate-800 disabled:cursor-not-allowed disabled:opacity-70">
              {loading ? 'Creating account...' : 'Create account'}
            </button>
          </div>
        </form>

        {loading ? <div className="mt-4"><Spinner label="Creating your workspace..." /></div> : null}

        <p className="mt-6 text-sm text-slate-500">
          Already have an account?{' '}
          <Link href="/login" className="font-semibold text-brand">
            Sign in
          </Link>
        </p>
      </section>
    </main>
  );
}