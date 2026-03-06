export function StatCard({ title, value, helper, tone = 'brand' }) {
  const toneStyles = {
    brand: 'from-brand/15 to-brand/0 text-brand',
    accent: 'from-accent/15 to-accent/0 text-accent',
    success: 'from-success/15 to-success/0 text-success',
    warning: 'from-warning/15 to-warning/0 text-warning',
  };

  return (
    <div className="rounded-3xl border border-white/60 bg-white p-5 shadow-soft">
      <div className={`inline-flex rounded-full bg-gradient-to-r px-3 py-1 text-xs font-semibold ${toneStyles[tone]}`}>
        {title}
      </div>
      <div className="mt-4 text-3xl font-semibold text-ink">{value}</div>
      <p className="mt-2 text-sm text-slate-500">{helper}</p>
    </div>
  );
}

