'use client';

import { useEffect, useState } from 'react';
import toast from 'react-hot-toast';
import EmptyState from '@/components/ui/empty-state';
import Spinner from '@/components/ui/spinner';
import { apiRequest } from '@/lib/api';
import { formatUsd } from '@/lib/formatters';

export default function AppsPage() {
  const [apps, setApps] = useState([]);
  const [loading, setLoading] = useState(true);
  const [submitting, setSubmitting] = useState(false);
  const [adUnitSubmitting, setAdUnitSubmitting] = useState('');
  const [form, setForm] = useState({
    name: '',
    bundleId: '',
    platform: 'Android',
    adUnitName: '',
    placement: '',
  });
  const [adUnitForms, setAdUnitForms] = useState({});

  async function loadApps() {
    setLoading(true);
    try {
      const payload = await apiRequest('/api/developer/apps');
      setApps(payload.apps);
    } catch (error) {
      toast.error(error.message);
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    loadApps();
  }, []);

  async function handleCreateApp(event) {
    event.preventDefault();
    setSubmitting(true);

    try {
      await apiRequest('/api/developer/apps', {
        method: 'POST',
        body: JSON.stringify(form),
      });
      toast.success('App registered successfully.');
      setForm({ name: '', bundleId: '', platform: 'Android', adUnitName: '', placement: '' });
      loadApps();
    } catch (error) {
      toast.error(error.message);
    } finally {
      setSubmitting(false);
    }
  }

  async function handleCreateAdUnit(appId) {
    const nextForm = adUnitForms[appId] || { name: '', placement: '' };
    if (!nextForm.name || !nextForm.placement) {
      toast.error('Ad unit name and placement are required.');
      return;
    }

    setAdUnitSubmitting(appId);
    try {
      await apiRequest('/api/developer/ad-units', {
        method: 'POST',
        body: JSON.stringify({ appId, ...nextForm }),
      });
      toast.success('Ad unit created.');
      setAdUnitForms((current) => ({ ...current, [appId]: { name: '', placement: '' } }));
      loadApps();
    } catch (error) {
      toast.error(error.message);
    } finally {
      setAdUnitSubmitting('');
    }
  }

  function copyValue(value, label) {
    navigator.clipboard.writeText(value);
    toast.success(`${label} copied.`);
  }

  return (
    <div className="grid gap-6 xl:grid-cols-[0.95fr_1.05fr]">
      <section className="rounded-[28px] border border-slate-200 bg-white p-6 shadow-soft">
        <h2 className="font-display text-2xl text-ink">Register a new app</h2>
        <p className="mt-2 text-sm text-slate-500">Every new app gets a starter banner ad unit and a unique SDK key.</p>

        <form className="mt-6 space-y-4" onSubmit={handleCreateApp}>
          <div>
            <label className="mb-2 block text-sm font-medium text-slate-700">App name</label>
            <input className="w-full rounded-2xl border border-slate-200 px-4 py-3 text-sm" value={form.name} onChange={(event) => setForm((current) => ({ ...current, name: event.target.value }))} required />
          </div>
          <div>
            <label className="mb-2 block text-sm font-medium text-slate-700">Bundle ID</label>
            <input className="w-full rounded-2xl border border-slate-200 px-4 py-3 text-sm" placeholder="com.yourcompany.appname" value={form.bundleId} onChange={(event) => setForm((current) => ({ ...current, bundleId: event.target.value }))} required />
          </div>
          <div>
            <label className="mb-2 block text-sm font-medium text-slate-700">Platform</label>
            <select className="w-full rounded-2xl border border-slate-200 px-4 py-3 text-sm" value={form.platform} onChange={(event) => setForm((current) => ({ ...current, platform: event.target.value }))}>
              <option>Android</option>
              <option>iOS</option>
            </select>
          </div>
          <div>
            <label className="mb-2 block text-sm font-medium text-slate-700">Starter ad unit name</label>
            <input className="w-full rounded-2xl border border-slate-200 px-4 py-3 text-sm" placeholder="Home Banner" value={form.adUnitName} onChange={(event) => setForm((current) => ({ ...current, adUnitName: event.target.value }))} required />
          </div>
          <div>
            <label className="mb-2 block text-sm font-medium text-slate-700">Placement</label>
            <input className="w-full rounded-2xl border border-slate-200 px-4 py-3 text-sm" placeholder="Bottom dock" value={form.placement} onChange={(event) => setForm((current) => ({ ...current, placement: event.target.value }))} required />
          </div>
          <button type="submit" disabled={submitting} className="w-full rounded-2xl bg-ink px-4 py-3 text-sm font-semibold text-white transition hover:bg-slate-800 disabled:opacity-70">
            {submitting ? 'Registering app...' : 'Register app'}
          </button>
        </form>
      </section>

      <section className="space-y-4">
        <div className="rounded-[28px] border border-slate-200 bg-white p-6 shadow-soft">
          <h2 className="font-display text-2xl text-ink">Apps and ad units</h2>
          <p className="mt-2 text-sm text-slate-500">Use the copy buttons to grab SDK keys and ad unit IDs for your app integration.</p>
        </div>

        {loading ? <Spinner label="Loading apps..." /> : null}

        {!loading && !apps.length ? (
          <EmptyState title="No apps yet" description="Register your first app to start generating ad unit IDs and track monetization." />
        ) : null}

        {apps.map((app) => {
          const hasMetrics = app.metrics.impressions > 0 || app.metrics.clicks > 0 || app.metrics.revenue > 0;

          return (
            <article key={app.id} className="rounded-[28px] border border-slate-200 bg-white p-6 shadow-soft">
              <div className="flex flex-col gap-4 lg:flex-row lg:items-start lg:justify-between">
                <div>
                  <div className="flex flex-wrap items-center gap-3">
                    <h3 className="font-display text-2xl text-ink">{app.name}</h3>
                    <span
                      title={app.status === 'pending' ? 'Awaiting admin approval' : undefined}
                      className={`rounded-full px-3 py-1 text-xs font-semibold capitalize ${app.status === 'approved' ? 'bg-emerald-100 text-emerald-700' : app.status === 'pending' ? 'bg-amber-100 text-amber-700' : 'bg-rose-100 text-rose-700'}`}
                    >
                      {app.status}
                    </span>
                  </div>
                  <p className="mt-2 text-sm text-slate-500">{app.platform} • {app.bundleId}</p>
                </div>
                <div className="grid gap-2 sm:grid-cols-2">
                  <button type="button" onClick={() => copyValue(app.sdkKey, 'SDK key')} className="rounded-2xl bg-slate-900 px-4 py-3 text-sm font-semibold text-white">
                    Copy SDK key
                  </button>
                  <div className="rounded-2xl border border-slate-200 px-4 py-3 text-sm text-slate-600">
                    Revenue: <span className="font-semibold text-ink">{formatUsd(app.metrics.revenue)}</span>
                  </div>
                </div>
              </div>

              <div className="mt-5 grid gap-4 md:grid-cols-4">
                <div className="rounded-2xl bg-slate-50 p-4"><p className="text-sm text-slate-500">Impressions</p><p className="mt-2 text-2xl font-semibold text-ink">{app.metrics.impressions}</p></div>
                <div className="rounded-2xl bg-slate-50 p-4"><p className="text-sm text-slate-500">Clicks</p><p className="mt-2 text-2xl font-semibold text-ink">{app.metrics.clicks}</p></div>
                <div className="rounded-2xl bg-slate-50 p-4"><p className="text-sm text-slate-500">CTR</p><p className="mt-2 text-2xl font-semibold text-ink">{app.metrics.ctr}%</p></div>
                <div className="rounded-2xl bg-slate-50 p-4"><p className="text-sm text-slate-500">Ad units</p><p className="mt-2 text-2xl font-semibold text-ink">{app.adUnits.length}</p></div>
              </div>

              {!hasMetrics ? (
                <div className="mt-4 rounded-2xl border border-dashed border-slate-200 bg-slate-50 px-4 py-4 text-sm text-slate-500">
                  No delivery metrics yet. After approval and integration, impressions and revenue will appear here.
                </div>
              ) : null}

              <div className="mt-6 overflow-hidden rounded-3xl border border-slate-200">
                <table className="min-w-full divide-y divide-slate-200 text-sm">
                  <thead className="bg-slate-50 text-left text-slate-500">
                    <tr>
                      <th className="px-4 py-3 font-medium">Ad Unit</th>
                      <th className="px-4 py-3 font-medium">Placement</th>
                      <th className="px-4 py-3 font-medium">Format</th>
                      <th className="px-4 py-3 font-medium">ID</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-100 bg-white">
                    {app.adUnits.map((adUnit) => (
                      <tr key={adUnit.id}>
                        <td className="px-4 py-3 font-medium text-ink">{adUnit.name}</td>
                        <td className="px-4 py-3 text-slate-600">{adUnit.placement}</td>
                        <td className="px-4 py-3 text-slate-600 capitalize">{adUnit.format}</td>
                        <td className="px-4 py-3"><button type="button" onClick={() => copyValue(adUnit.adUnitKey, 'Ad unit ID')} className="rounded-xl border border-slate-200 px-3 py-2 text-left text-xs text-slate-600 transition hover:border-brand hover:text-brand">{adUnit.adUnitKey}</button></td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>

              <div className="mt-6 rounded-3xl bg-slate-50 p-5">
                <h4 className="font-semibold text-ink">Add another ad unit</h4>
                <div className="mt-4 grid gap-3 md:grid-cols-[1fr_1fr_auto]">
                  <input className="rounded-2xl border border-slate-200 px-4 py-3 text-sm" placeholder="Ad unit name" value={adUnitForms[app.id]?.name || ''} onChange={(event) => setAdUnitForms((current) => ({ ...current, [app.id]: { ...(current[app.id] || {}), name: event.target.value } }))} />
                  <input className="rounded-2xl border border-slate-200 px-4 py-3 text-sm" placeholder="Placement" value={adUnitForms[app.id]?.placement || ''} onChange={(event) => setAdUnitForms((current) => ({ ...current, [app.id]: { ...(current[app.id] || {}), placement: event.target.value } }))} />
                  <button type="button" onClick={() => handleCreateAdUnit(app.id)} disabled={adUnitSubmitting === app.id} className="rounded-2xl bg-brand px-5 py-3 text-sm font-semibold text-white disabled:opacity-70">{adUnitSubmitting === app.id ? 'Saving...' : 'Create'}</button>
                </div>
              </div>
            </article>
          );
        })}
      </section>
    </div>
  );
}

