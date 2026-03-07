import Link from 'next/link';
import { allowPublicSignup, shouldShowDemoCredentials } from '@/lib/api';

export default function HomePage() {
  const signupEnabled = allowPublicSignup();
  const showDemo = shouldShowDemoCredentials();

  return (
    <main className="min-h-screen">
      <div className="mx-auto flex w-full max-w-7xl flex-col px-6 py-6 lg:px-10">
        <header className="rounded-[28px] border border-white/60 bg-white/85 px-5 py-4 shadow-soft backdrop-blur">
          <div className="flex flex-col gap-4 lg:flex-row lg:items-center lg:justify-between">
            <Link href="/" className="font-display text-2xl font-semibold text-ink">
              AdVanta
            </Link>
            <nav className="flex flex-wrap items-center gap-3 text-sm font-medium text-slate-600">
              <a href="#product" className="rounded-full px-3 py-2 transition hover:bg-slate-100 hover:text-ink">
                Product
              </a>
              <a href="#developers" className="rounded-full px-3 py-2 transition hover:bg-slate-100 hover:text-ink">
                Developers
              </a>
              <a href="#advertisers" className="rounded-full px-3 py-2 transition hover:bg-slate-100 hover:text-ink">
                Advertisers
              </a>
              <a href="#pricing" className="rounded-full px-3 py-2 transition hover:bg-slate-100 hover:text-ink">
                Pricing
              </a>
              <Link
                href="/login"
                className="rounded-full bg-ink px-4 py-2 text-white transition hover:bg-slate-800"
              >
                Login
              </Link>
            </nav>
          </div>
        </header>

        <section className="grid gap-10 py-16 lg:grid-cols-[1.15fr_0.85fr] lg:items-center">
          <div>
            <span className="inline-flex rounded-full border border-brand/20 bg-brand/10 px-4 py-2 text-sm font-semibold text-brand">
              Built for modern mobile apps
            </span>
            <h1 className="mt-6 max-w-3xl font-display text-5xl font-semibold leading-tight text-ink lg:text-6xl">
              Monetize Your Mobile Apps with Smart Ad Delivery
            </h1>
            <p className="mt-5 max-w-2xl text-lg leading-8 text-slate-600">
              A complete ad monetization platform for developers and advertisers. Launch campaigns,
              deliver ads, and track performance all in one place.
            </p>
            <div className="mt-8 flex flex-wrap gap-4">
              <Link
                href="/login"
                className="rounded-2xl bg-ink px-6 py-3 text-sm font-semibold text-white shadow-soft transition hover:bg-slate-800"
              >
                Open dashboard
              </Link>
              {signupEnabled ? (
                <Link
                  href="/signup"
                  className="rounded-2xl border border-slate-300 bg-white px-6 py-3 text-sm font-semibold text-slate-700 transition hover:border-brand hover:text-brand"
                >
                  Create account
                </Link>
              ) : (
                <div className="rounded-2xl border border-slate-300 bg-white px-6 py-3 text-sm font-semibold text-slate-500">
                  Admin creates accounts in production
                </div>
              )}
            </div>
          </div>

          <section
            id="product"
            className="rounded-[32px] border border-white/60 bg-white/80 p-6 shadow-soft backdrop-blur"
          >
            <div className="grid gap-4 sm:grid-cols-2">
              <div className="rounded-3xl bg-slate-50 p-5">
                <p className="text-sm text-slate-500">Developers</p>
                <p className="mt-3 text-2xl font-semibold text-ink">Integrate SDK &amp; Start Earning</p>
              </div>
              <div className="rounded-3xl bg-slate-50 p-5">
                <p className="text-sm text-slate-500">Advertisers</p>
                <p className="mt-3 text-2xl font-semibold text-ink">Launch &amp; Optimize Campaigns</p>
              </div>
              <div className="rounded-3xl bg-slate-50 p-5">
                <p className="text-sm text-slate-500">Admin</p>
                <p className="mt-3 text-2xl font-semibold text-ink">Review &amp; Manage Platform</p>
              </div>
              <div className="rounded-3xl bg-slate-50 p-5">
                <p className="text-sm text-slate-500">Ad Engine</p>
                <p className="mt-3 text-2xl font-semibold text-ink">Smart Ad Selection in Real Time</p>
              </div>
            </div>
            {showDemo ? (
              <div className="mt-6 rounded-3xl bg-gradient-to-r from-brand to-accent p-6 text-white">
                <p className="text-sm uppercase tracking-[0.24em] text-white/75">Seeded accounts</p>
                <div className="mt-4 grid gap-3 text-sm sm:grid-cols-3">
                  <div>
                    Admin
                    <br />
                    admin@advanta.io
                  </div>
                  <div>
                    Developer
                    <br />
                    developer@advanta.io
                  </div>
                  <div>
                    Advertiser
                    <br />
                    advertiser@advanta.io
                  </div>
                </div>
              </div>
            ) : (
              <div className="mt-6 rounded-3xl border border-slate-200 bg-slate-50 p-6 text-sm text-slate-600">
                Production mode is active. Demo credentials and public signups are hidden.
              </div>
            )}
          </section>
        </section>

        <section className="rounded-[28px] border border-slate-200/80 bg-white/80 px-6 py-5 shadow-soft">
          <div className="flex flex-col gap-4 lg:flex-row lg:items-center lg:justify-between">
            <div>
              <p className="text-sm font-semibold uppercase tracking-[0.24em] text-brand">
                Built for modern mobile apps
              </p>
              <p className="mt-1 text-base text-slate-600">Secure • Scalable • Real-time delivery</p>
            </div>
            <div className="flex flex-wrap gap-3 text-sm font-semibold text-slate-700">
              <span className="rounded-full border border-slate-200 bg-slate-50 px-4 py-2">Secure API</span>
              <span className="rounded-full border border-slate-200 bg-slate-50 px-4 py-2">Fast Delivery</span>
              <span className="rounded-full border border-slate-200 bg-slate-50 px-4 py-2">Real-time Analytics</span>
            </div>
          </div>
        </section>

        <section className="grid gap-6 py-16 lg:grid-cols-2">
          <div id="developers" className="rounded-[28px] border border-white/70 bg-white/85 p-8 shadow-soft">
            <p className="text-sm font-semibold uppercase tracking-[0.24em] text-brand">Developers</p>
            <h2 className="mt-4 font-display text-3xl font-semibold text-ink">Start earning from your app traffic</h2>
            <p className="mt-4 text-base leading-7 text-slate-600">
              Register apps, generate ad units, test delivery, and monitor revenue from a single
              dashboard designed for fast setup.
            </p>
          </div>
          <div id="advertisers" className="rounded-[28px] border border-white/70 bg-white/85 p-8 shadow-soft">
            <p className="text-sm font-semibold uppercase tracking-[0.24em] text-teal-700">Advertisers</p>
            <h2 className="mt-4 font-display text-3xl font-semibold text-ink">Reach mobile users with targeted campaigns</h2>
            <p className="mt-4 text-base leading-7 text-slate-600">
              Launch banner campaigns, set country targeting, manage CPC bids, and track results with
              clear performance reporting.
            </p>
          </div>
        </section>

        <section id="pricing" className="rounded-[32px] border border-ink/10 bg-ink px-8 py-10 text-white shadow-soft">
          <div className="grid gap-8 lg:grid-cols-[1.1fr_0.9fr] lg:items-end">
            <div>
              <p className="text-sm font-semibold uppercase tracking-[0.24em] text-white/70">Pricing</p>
              <h2 className="mt-4 font-display text-4xl font-semibold">Simple pricing for an early-stage platform</h2>
              <p className="mt-4 max-w-2xl text-base leading-7 text-slate-300">
                Developers monetize through delivered ads. Advertisers set budgets and CPC bids.
                Platform controls, analytics, and approvals are included in the operational layer.
              </p>
            </div>
            <div className="rounded-[28px] border border-white/10 bg-white/10 p-6 backdrop-blur">
              <p className="text-sm text-white/70">Best for MVP testing</p>
              <p className="mt-3 text-3xl font-semibold">Usage-based campaign spend</p>
              <p className="mt-3 text-sm leading-6 text-slate-300">
                Advertisers control spend with CPC budgets. Developers earn based on tracked delivery
                and click activity.
              </p>
            </div>
          </div>
        </section>

        <footer className="py-12">
          <div className="rounded-[28px] border border-slate-200 bg-[#101828] px-6 py-8 text-sm leading-7 text-slate-100 shadow-soft">
            <p>&copy; 2026 AdVanta Technologies Pvt. Ltd.</p>
            <p>Bangalore, India</p>
            <p>contact.advanta@gmail.com</p>
            <div className="mt-3 flex flex-wrap gap-3">
              <a href="#" className="text-slate-200 transition hover:text-white">
                Privacy Policy
              </a>
              <span className="text-slate-500">|</span>
              <a href="#" className="text-slate-200 transition hover:text-white">
                Terms of Service
              </a>
            </div>
          </div>
        </footer>
      </div>
    </main>
  );
}
