import Link from 'next/link';
import { allowPublicSignup, shouldShowDemoCredentials } from '@/lib/api';

export default function HomePage() {
  const signupEnabled = allowPublicSignup();
  const showDemo = shouldShowDemoCredentials();

  return (
    <main className="mx-auto flex min-h-screen w-full max-w-7xl flex-col justify-center px-6 py-16 lg:px-10">
      <div className="grid gap-10 lg:grid-cols-[1.2fr_0.8fr] lg:items-center">
        <section>
          <span className="inline-flex rounded-full border border-brand/20 bg-brand/10 px-4 py-2 text-sm font-semibold text-brand">
            Beginner-friendly AdTech MVP
          </span>
          <h1 className="mt-6 max-w-3xl font-display text-5xl font-semibold leading-tight text-ink">
            Monetize mobile apps, manage campaigns, and control delivery with AdVanta.
          </h1>
          <p className="mt-5 max-w-2xl text-lg text-slate-600">
            This MVP includes admin, developer, and advertiser dashboards, a PostgreSQL-backed API,
            JWT login, analytics charts, and a JavaScript SDK simulator for banner ads.
          </p>
          <div className="mt-8 flex flex-wrap gap-4">
            <Link href="/login" className="rounded-2xl bg-ink px-6 py-3 text-sm font-semibold text-white shadow-soft transition hover:bg-slate-800">
              Open dashboard
            </Link>
            {signupEnabled ? (
              <Link href="/signup" className="rounded-2xl border border-slate-300 bg-white px-6 py-3 text-sm font-semibold text-slate-700 transition hover:border-brand hover:text-brand">
                Create account
              </Link>
            ) : (
              <div className="rounded-2xl border border-slate-300 bg-white px-6 py-3 text-sm font-semibold text-slate-500">
                Admin creates accounts in production
              </div>
            )}
          </div>
        </section>

        <section className="rounded-[32px] border border-white/60 bg-white/80 p-6 shadow-soft backdrop-blur">
          <div className="grid gap-4 sm:grid-cols-2">
            <div className="rounded-3xl bg-slate-50 p-5">
              <p className="text-sm text-slate-500">Developers</p>
              <p className="mt-3 text-3xl font-semibold text-ink">Apps + SDK keys</p>
            </div>
            <div className="rounded-3xl bg-slate-50 p-5">
              <p className="text-sm text-slate-500">Advertisers</p>
              <p className="mt-3 text-3xl font-semibold text-ink">Campaign controls</p>
            </div>
            <div className="rounded-3xl bg-slate-50 p-5">
              <p className="text-sm text-slate-500">Admin</p>
              <p className="mt-3 text-3xl font-semibold text-ink">Approval workflow</p>
            </div>
            <div className="rounded-3xl bg-slate-50 p-5">
              <p className="text-sm text-slate-500">Delivery API</p>
              <p className="mt-3 text-3xl font-semibold text-ink">Highest CPC logic</p>
            </div>
          </div>
          {showDemo ? (
            <div className="mt-6 rounded-3xl bg-gradient-to-r from-brand to-accent p-6 text-white">
              <p className="text-sm uppercase tracking-[0.24em] text-white/75">Seeded accounts</p>
              <div className="mt-4 grid gap-3 text-sm sm:grid-cols-3">
                <div>Admin<br />admin@advanta.io</div>
                <div>Developer<br />developer@advanta.io</div>
                <div>Advertiser<br />advertiser@advanta.io</div>
              </div>
            </div>
          ) : (
            <div className="mt-6 rounded-3xl border border-slate-200 bg-slate-50 p-6 text-sm text-slate-600">
              Production mode is active. Demo credentials and public signups are hidden.
            </div>
          )}
        </section>
      </div>
    </main>
  );
}