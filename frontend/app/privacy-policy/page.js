import Link from 'next/link';

export const metadata = {
  title: 'Privacy Policy | BidFlux Media',
  description: 'Privacy Policy for BidFlux Media.',
};

const sections = [
  {
    title: 'Information We Collect',
    body:
      'BidFlux Media collects account information such as your name, email address, company name, role, and the data you submit while using the platform. We also collect campaign, app, ad delivery, impression, click, and operational monitoring data needed to run the service.',
  },
  {
    title: 'How We Use Information',
    body:
      'We use your information to authenticate users, operate dashboards, deliver ads, measure campaign performance, calculate reporting metrics, support platform administration, secure the service, and improve product reliability.',
  },
  {
    title: 'Cookies and Local Storage',
    body:
      'The web application uses browser storage to keep signed-in sessions active. If you clear browser storage or sign out, you may be asked to authenticate again.',
  },
  {
    title: 'Sharing and Processors',
    body:
      'We share data only with the infrastructure and service providers required to operate the platform, such as cloud hosting, managed database, and media storage vendors. We do not sell personal information.',
  },
  {
    title: 'Data Retention and Security',
    body:
      'We retain operational and account data for as long as needed to provide the service, comply with legal obligations, resolve disputes, and enforce platform policies. Reasonable technical and organizational measures are used to protect stored data.',
  },
  {
    title: 'Contact',
    body:
      'For privacy-related questions, contact BidFlux Media at contact@bidfluxmedia.com.',
  },
];

export default function PrivacyPolicyPage() {
  return (
    <main className="mx-auto min-h-screen w-full max-w-5xl px-6 py-12 lg:px-10">
      <div className="rounded-[32px] border border-white/70 bg-white/85 p-8 shadow-soft backdrop-blur lg:p-10">
        <div className="flex flex-wrap items-center justify-between gap-4">
          <div>
            <p className="text-sm font-semibold uppercase tracking-[0.24em] text-brand">Legal</p>
            <h1 className="mt-3 font-display text-4xl font-semibold text-ink">Privacy Policy</h1>
            <p className="mt-3 max-w-2xl text-slate-600">
              This policy explains how BidFlux Media collects, uses, stores, and protects information
              when you use the platform.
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
