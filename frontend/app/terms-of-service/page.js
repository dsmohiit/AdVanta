import Link from 'next/link';

export const metadata = {
  title: 'Terms of Service | BidFlux Media',
  description: 'Terms of Service for BidFlux Media.',
};

const sections = [
  {
    title: 'Acceptance of Terms',
    body:
      'By creating an account or using BidFlux Media, you agree to these Terms of Service. If you do not agree, do not use the platform.',
  },
  {
    title: 'Platform Use',
    body:
      'You may use the platform only for lawful advertising, monetization, reporting, and administrative purposes. You are responsible for all activity that occurs under your account.',
  },
  {
    title: 'Accounts and Access',
    body:
      'You must provide accurate account information and keep your credentials secure. BidFlux Media may suspend or terminate access for misuse, fraud, policy violations, or security risks.',
  },
  {
    title: 'Campaign and Content Responsibility',
    body:
      'Advertisers are responsible for campaign materials, click destinations, targeting choices, budgets, and compliance. Developers are responsible for app content, integrations, and use of platform ad units.',
  },
  {
    title: 'Service Availability',
    body:
      'The service is provided on an as-available basis. We may modify, suspend, or discontinue features as the platform evolves. We do not guarantee uninterrupted availability.',
  },
  {
    title: 'Liability and Contact',
    body:
      'To the extent permitted by law, BidFlux Media is not liable for indirect, incidental, or consequential damages arising from platform use. For legal questions, contact contact@bidfluxmedia.com.',
  },
];

export default function TermsOfServicePage() {
  return (
    <main className="mx-auto min-h-screen w-full max-w-5xl px-6 py-12 lg:px-10">
      <div className="rounded-[32px] border border-white/70 bg-white/85 p-8 shadow-soft backdrop-blur lg:p-10">
        <div className="flex flex-wrap items-center justify-between gap-4">
          <div>
            <p className="text-sm font-semibold uppercase tracking-[0.24em] text-brand">Legal</p>
            <h1 className="mt-3 font-display text-4xl font-semibold text-ink">Terms of Service</h1>
            <p className="mt-3 max-w-2xl text-slate-600">
              These terms govern your access to and use of BidFlux Media, including advertiser,
              developer, and admin workflows.
            </p>
          </div>
          <Link href="/" className="rounded-2xl border border-slate-200 bg-white px-5 py-3 text-sm font-semibold text-slate-700 transition hover:border-brand hover:text-brand">
            Back to home
          </Link>
        </div>

        <div className="mt-10 space-y-6">
          {sections.map((section) => (
            <section key={section.title} className="rounded-3xl bg-slate-50 p-6">
              <h2 className="font-display text-2xl font-semibold text-ink">{section.title}</h2>
              <p className="mt-3 text-base leading-7 text-slate-600">{section.body}</p>
            </section>
          ))}
        </div>

        <p className="mt-10 text-sm text-slate-500">Last updated: March 7, 2026</p>
      </div>
    </main>
  );
}
