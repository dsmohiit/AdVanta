'use client';

import { useEffect, useState } from 'react';
import toast from 'react-hot-toast';
import Spinner from '@/components/ui/spinner';
import { apiRequest, getAppEnvironment } from '@/lib/api';
import { formatUsd } from '@/lib/formatters';

const initialUserForm = {
  name: '',
  email: '',
  password: '',
  companyName: '',
  role: 'developer',
};

export default function AdminPage() {
  const [loading, setLoading] = useState(true);
  const [overview, setOverview] = useState(null);
  const [developers, setDevelopers] = useState([]);
  const [advertisers, setAdvertisers] = useState([]);
  const [apps, setApps] = useState([]);
  const [campaigns, setCampaigns] = useState([]);
  const [monitoring, setMonitoring] = useState(null);
  const [userForm, setUserForm] = useState(initialUserForm);
  const [creatingUser, setCreatingUser] = useState(false);

  async function loadAdminData() {
    setLoading(true);
    try {
      const [overviewPayload, developersPayload, advertisersPayload, appsPayload, campaignsPayload, monitoringPayload] = await Promise.all([
        apiRequest('/api/admin/overview'),
        apiRequest('/api/admin/developers'),
        apiRequest('/api/admin/advertisers'),
        apiRequest('/api/admin/apps'),
        apiRequest('/api/admin/campaigns'),
        apiRequest('/api/admin/monitoring'),
      ]);

      setOverview(overviewPayload);
      setDevelopers(developersPayload.developers);
      setAdvertisers(advertisersPayload.advertisers);
      setApps(appsPayload.apps);
      setCampaigns(campaignsPayload.campaigns);
      setMonitoring(monitoringPayload);
    } catch (error) {
      toast.error(error.message);
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    loadAdminData();
  }, []);

  async function createUser(event) {
    event.preventDefault();
    setCreatingUser(true);

    try {
      await apiRequest('/api/admin/users', {
        method: 'POST',
        body: JSON.stringify(userForm),
      });
      toast.success('Account created successfully.');
      setUserForm(initialUserForm);
      loadAdminData();
    } catch (error) {
      toast.error(error.message);
    } finally {
      setCreatingUser(false);
    }
  }

  async function updateAppStatus(id, status) {
    try {
      await apiRequest(`/api/admin/apps/${id}/status`, {
        method: 'PATCH',
        body: JSON.stringify({ status }),
      });
      toast.success('App status updated.');
      loadAdminData();
    } catch (error) {
      toast.error(error.message);
    }
  }

  async function updateCampaignStatus(id, status) {
    try {
      await apiRequest(`/api/admin/campaigns/${id}/status`, {
        method: 'PATCH',
        body: JSON.stringify({ status }),
      });
      toast.success('Campaign status updated.');
      loadAdminData();
    } catch (error) {
      toast.error(error.message);
    }
  }

  if (loading) {
    return <Spinner label="Loading admin controls..." />;
  }

  return (
    <div className="space-y-6">
      <section className="grid gap-4 md:grid-cols-2 xl:grid-cols-4">
        <div className="rounded-3xl border border-slate-200 bg-white p-5 shadow-soft"><p className="text-sm text-slate-500">Platform revenue</p><p className="mt-3 text-3xl font-semibold text-ink">{formatUsd(overview?.platformRevenue || 0)}</p></div>
        <div className="rounded-3xl border border-slate-200 bg-white p-5 shadow-soft"><p className="text-sm text-slate-500">Developers</p><p className="mt-3 text-3xl font-semibold text-ink">{developers.length}</p></div>
        <div className="rounded-3xl border border-slate-200 bg-white p-5 shadow-soft"><p className="text-sm text-slate-500">Advertisers</p><p className="mt-3 text-3xl font-semibold text-ink">{advertisers.length}</p></div>
        <div className="rounded-3xl border border-slate-200 bg-white p-5 shadow-soft"><p className="text-sm text-slate-500">Environment</p><p className="mt-3 text-3xl font-semibold capitalize text-ink">{getAppEnvironment()}</p></div>
      </section>

      <section className="grid gap-6 xl:grid-cols-[0.95fr_1.05fr]">
        <form onSubmit={createUser} className="rounded-[28px] border border-slate-200 bg-white p-6 shadow-soft">
          <h2 className="font-display text-2xl text-ink">Create account</h2>
          <p className="mt-2 text-sm text-slate-500">Production-safe account creation for developers and advertisers.</p>
          <div className="mt-6 grid gap-4 md:grid-cols-2">
            <input className="rounded-2xl border border-slate-200 px-4 py-3 text-sm" placeholder="Full name" value={userForm.name} onChange={(event) => setUserForm((current) => ({ ...current, name: event.target.value }))} required />
            <input className="rounded-2xl border border-slate-200 px-4 py-3 text-sm" placeholder="Company name" value={userForm.companyName} onChange={(event) => setUserForm((current) => ({ ...current, companyName: event.target.value }))} />
            <input className="rounded-2xl border border-slate-200 px-4 py-3 text-sm" type="email" placeholder="Email" value={userForm.email} onChange={(event) => setUserForm((current) => ({ ...current, email: event.target.value }))} required />
            <input className="rounded-2xl border border-slate-200 px-4 py-3 text-sm" type="password" placeholder="Temporary password" value={userForm.password} onChange={(event) => setUserForm((current) => ({ ...current, password: event.target.value }))} required />
            <div className="md:col-span-2 grid gap-3 sm:grid-cols-2">
              {['developer', 'advertiser'].map((role) => (
                <button
                  type="button"
                  key={role}
                  onClick={() => setUserForm((current) => ({ ...current, role }))}
                  className={`rounded-2xl border px-4 py-4 text-left text-sm transition ${userForm.role === role ? 'border-brand bg-brand/5 text-brand' : 'border-slate-200 bg-white text-slate-600'}`}
                >
                  <p className="font-semibold capitalize">{role}</p>
                  <p className="mt-1 text-xs text-slate-500">{role === 'developer' ? 'Publisher account' : 'Brand account'}</p>
                </button>
              ))}
            </div>
          </div>
          <button type="submit" disabled={creatingUser} className="mt-5 w-full rounded-2xl bg-ink px-4 py-3 text-sm font-semibold text-white transition hover:bg-slate-800 disabled:opacity-70">
            {creatingUser ? 'Creating account...' : 'Create account'}
          </button>
        </form>

        <div className="rounded-[28px] border border-slate-200 bg-white p-6 shadow-soft">
          <h2 className="font-display text-2xl text-ink">Monitoring</h2>
          <p className="mt-2 text-sm text-slate-500">Lightweight runtime visibility for production support.</p>
          <div className="mt-6 grid gap-4 md:grid-cols-2">
            <div className="rounded-2xl bg-slate-50 p-4"><p className="text-sm text-slate-500">Uptime</p><p className="mt-2 text-2xl font-semibold text-ink">{monitoring?.uptimeSeconds || 0}s</p></div>
            <div className="rounded-2xl bg-slate-50 p-4"><p className="text-sm text-slate-500">Memory RSS</p><p className="mt-2 text-2xl font-semibold text-ink">{monitoring?.memory?.rssMb || 0} MB</p></div>
            <div className="rounded-2xl bg-slate-50 p-4"><p className="text-sm text-slate-500">Public signup</p><p className="mt-2 text-2xl font-semibold text-ink">{monitoring?.settings?.publicSignupEnabled ? 'On' : 'Off'}</p></div>
            <div className="rounded-2xl bg-slate-50 p-4"><p className="text-sm text-slate-500">Cloudinary</p><p className="mt-2 text-2xl font-semibold text-ink">{monitoring?.settings?.cloudinaryEnabled ? 'On' : 'Off'}</p></div>
          </div>
          <div className="mt-6 overflow-hidden rounded-3xl border border-slate-200">
            <table className="min-w-full divide-y divide-slate-200 text-sm">
              <thead className="bg-slate-50 text-left text-slate-500"><tr><th className="px-4 py-3">Method</th><th className="px-4 py-3">Path</th><th className="px-4 py-3">Status</th><th className="px-4 py-3">Time</th></tr></thead>
              <tbody className="divide-y divide-slate-100 bg-white">
                {(monitoring?.recentRequests || []).slice(0, 8).map((item) => (
                  <tr key={item.requestId}>
                    <td className="px-4 py-3 font-medium text-ink">{item.method}</td>
                    <td className="px-4 py-3 text-slate-600">{item.path}</td>
                    <td className="px-4 py-3 text-slate-600">{item.statusCode}</td>
                    <td className="px-4 py-3 text-slate-600">{item.durationMs}ms</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      </section>

      <section className="grid gap-6 xl:grid-cols-2">
        <div className="overflow-hidden rounded-[28px] border border-slate-200 bg-white shadow-soft">
          <div className="border-b border-slate-200 px-6 py-5"><h2 className="font-display text-2xl text-ink">Developers</h2></div>
          <table className="min-w-full divide-y divide-slate-200 text-sm">
            <thead className="bg-slate-50 text-left text-slate-500"><tr><th className="px-4 py-3">Name</th><th className="px-4 py-3">Apps</th><th className="px-4 py-3">Revenue</th></tr></thead>
            <tbody className="divide-y divide-slate-100">
              {developers.map((item) => <tr key={item.id}><td className="px-4 py-3"><p className="font-medium text-ink">{item.name}</p><p className="text-xs text-slate-500">{item.email}</p></td><td className="px-4 py-3 text-slate-600">{item.total_apps}</td><td className="px-4 py-3 text-slate-600">{formatUsd(item.revenue)}</td></tr>)}
            </tbody>
          </table>
        </div>

        <div className="overflow-hidden rounded-[28px] border border-slate-200 bg-white shadow-soft">
          <div className="border-b border-slate-200 px-6 py-5"><h2 className="font-display text-2xl text-ink">Advertisers</h2></div>
          <table className="min-w-full divide-y divide-slate-200 text-sm">
            <thead className="bg-slate-50 text-left text-slate-500"><tr><th className="px-4 py-3">Name</th><th className="px-4 py-3">Campaigns</th><th className="px-4 py-3">Spend</th></tr></thead>
            <tbody className="divide-y divide-slate-100">
              {advertisers.map((item) => <tr key={item.id}><td className="px-4 py-3"><p className="font-medium text-ink">{item.name}</p><p className="text-xs text-slate-500">{item.email}</p></td><td className="px-4 py-3 text-slate-600">{item.total_campaigns}</td><td className="px-4 py-3 text-slate-600">{formatUsd(item.spend)}</td></tr>)}
            </tbody>
          </table>
        </div>
      </section>

      <section className="grid gap-6 xl:grid-cols-2">
        <div className="overflow-hidden rounded-[28px] border border-slate-200 bg-white shadow-soft">
          <div className="border-b border-slate-200 px-6 py-5"><h2 className="font-display text-2xl text-ink">App approvals</h2></div>
          <div className="overflow-x-auto">
            <table className="min-w-full divide-y divide-slate-200 text-sm">
              <thead className="bg-slate-50 text-left text-slate-500"><tr><th className="px-4 py-3">App</th><th className="px-4 py-3">Developer</th><th className="px-4 py-3">Status</th><th className="px-4 py-3">Action</th></tr></thead>
              <tbody className="divide-y divide-slate-100">
                {apps.map((item) => (
                  <tr key={item.id}>
                    <td className="px-4 py-3"><p className="font-medium text-ink">{item.name}</p><p className="text-xs text-slate-500">{item.bundle_id}</p></td>
                    <td className="px-4 py-3 text-slate-600">{item.developer_name}</td>
                    <td className="px-4 py-3"><span className="rounded-full bg-slate-100 px-3 py-1 text-xs font-semibold capitalize text-slate-700">{item.status}</span></td>
                    <td className="px-4 py-3"><div className="flex flex-wrap gap-2"><button type="button" onClick={() => updateAppStatus(item.id, 'approved')} className="rounded-xl bg-emerald-100 px-3 py-2 text-xs font-semibold text-emerald-700">Approve</button><button type="button" onClick={() => updateAppStatus(item.id, 'rejected')} className="rounded-xl bg-rose-100 px-3 py-2 text-xs font-semibold text-rose-700">Reject</button><button type="button" onClick={() => updateAppStatus(item.id, 'pending')} className="rounded-xl bg-amber-100 px-3 py-2 text-xs font-semibold text-amber-700">Pending</button></div></td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>

        <div className="overflow-hidden rounded-[28px] border border-slate-200 bg-white shadow-soft">
          <div className="border-b border-slate-200 px-6 py-5"><h2 className="font-display text-2xl text-ink">Campaign controls</h2></div>
          <div className="overflow-x-auto">
            <table className="min-w-full divide-y divide-slate-200 text-sm">
              <thead className="bg-slate-50 text-left text-slate-500"><tr><th className="px-4 py-3">Campaign</th><th className="px-4 py-3">Advertiser</th><th className="px-4 py-3">Spend</th><th className="px-4 py-3">Action</th></tr></thead>
              <tbody className="divide-y divide-slate-100">
                {campaigns.map((item) => (
                  <tr key={item.id}>
                    <td className="px-4 py-3"><p className="font-medium text-ink">{item.name}</p><p className="text-xs text-slate-500">{item.target_country} | {item.status}</p></td>
                    <td className="px-4 py-3 text-slate-600">{item.advertiser_name}</td>
                    <td className="px-4 py-3 text-slate-600">{formatUsd(item.spent)}</td>
                    <td className="px-4 py-3"><div className="flex flex-wrap gap-2"><button type="button" onClick={() => updateCampaignStatus(item.id, 'active')} className="rounded-xl bg-emerald-100 px-3 py-2 text-xs font-semibold text-emerald-700">Active</button><button type="button" onClick={() => updateCampaignStatus(item.id, 'paused')} className="rounded-xl bg-amber-100 px-3 py-2 text-xs font-semibold text-amber-700">Pause</button><button type="button" onClick={() => updateCampaignStatus(item.id, 'draft')} className="rounded-xl bg-slate-100 px-3 py-2 text-xs font-semibold text-slate-700">Draft</button></div></td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      </section>
    </div>
  );
}