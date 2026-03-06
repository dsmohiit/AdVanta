'use client';

import { useEffect, useState } from 'react';
import toast from 'react-hot-toast';
import Spinner from '@/components/ui/spinner';
import { apiRequest } from '@/lib/api';

export default function AdminPage() {
  const [loading, setLoading] = useState(true);
  const [overview, setOverview] = useState(null);
  const [developers, setDevelopers] = useState([]);
  const [advertisers, setAdvertisers] = useState([]);
  const [apps, setApps] = useState([]);
  const [campaigns, setCampaigns] = useState([]);

  async function loadAdminData() {
    setLoading(true);
    try {
      const [overviewPayload, developersPayload, advertisersPayload, appsPayload, campaignsPayload] = await Promise.all([
        apiRequest('/api/admin/overview'),
        apiRequest('/api/admin/developers'),
        apiRequest('/api/admin/advertisers'),
        apiRequest('/api/admin/apps'),
        apiRequest('/api/admin/campaigns'),
      ]);

      setOverview(overviewPayload);
      setDevelopers(developersPayload.developers);
      setAdvertisers(advertisersPayload.advertisers);
      setApps(appsPayload.apps);
      setCampaigns(campaignsPayload.campaigns);
    } catch (error) {
      toast.error(error.message);
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    loadAdminData();
  }, []);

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
        <div className="rounded-3xl border border-slate-200 bg-white p-5 shadow-soft"><p className="text-sm text-slate-500">Platform revenue</p><p className="mt-3 text-3xl font-semibold text-ink">${overview?.platformRevenue || 0}</p></div>
        <div className="rounded-3xl border border-slate-200 bg-white p-5 shadow-soft"><p className="text-sm text-slate-500">Developers</p><p className="mt-3 text-3xl font-semibold text-ink">{developers.length}</p></div>
        <div className="rounded-3xl border border-slate-200 bg-white p-5 shadow-soft"><p className="text-sm text-slate-500">Advertisers</p><p className="mt-3 text-3xl font-semibold text-ink">{advertisers.length}</p></div>
        <div className="rounded-3xl border border-slate-200 bg-white p-5 shadow-soft"><p className="text-sm text-slate-500">Campaigns</p><p className="mt-3 text-3xl font-semibold text-ink">{campaigns.length}</p></div>
      </section>

      <section className="grid gap-6 xl:grid-cols-2">
        <div className="overflow-hidden rounded-[28px] border border-slate-200 bg-white shadow-soft">
          <div className="border-b border-slate-200 px-6 py-5"><h2 className="font-display text-2xl text-ink">Developers</h2></div>
          <table className="min-w-full divide-y divide-slate-200 text-sm">
            <thead className="bg-slate-50 text-left text-slate-500"><tr><th className="px-4 py-3">Name</th><th className="px-4 py-3">Apps</th><th className="px-4 py-3">Revenue</th></tr></thead>
            <tbody className="divide-y divide-slate-100">
              {developers.map((item) => <tr key={item.id}><td className="px-4 py-3"><p className="font-medium text-ink">{item.name}</p><p className="text-xs text-slate-500">{item.email}</p></td><td className="px-4 py-3 text-slate-600">{item.total_apps}</td><td className="px-4 py-3 text-slate-600">${item.revenue}</td></tr>)}
            </tbody>
          </table>
        </div>

        <div className="overflow-hidden rounded-[28px] border border-slate-200 bg-white shadow-soft">
          <div className="border-b border-slate-200 px-6 py-5"><h2 className="font-display text-2xl text-ink">Advertisers</h2></div>
          <table className="min-w-full divide-y divide-slate-200 text-sm">
            <thead className="bg-slate-50 text-left text-slate-500"><tr><th className="px-4 py-3">Name</th><th className="px-4 py-3">Campaigns</th><th className="px-4 py-3">Spend</th></tr></thead>
            <tbody className="divide-y divide-slate-100">
              {advertisers.map((item) => <tr key={item.id}><td className="px-4 py-3"><p className="font-medium text-ink">{item.name}</p><p className="text-xs text-slate-500">{item.email}</p></td><td className="px-4 py-3 text-slate-600">{item.total_campaigns}</td><td className="px-4 py-3 text-slate-600">${item.spend}</td></tr>)}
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
                    <td className="px-4 py-3"><p className="font-medium text-ink">{item.name}</p><p className="text-xs text-slate-500">{item.target_country} • {item.status}</p></td>
                    <td className="px-4 py-3 text-slate-600">{item.advertiser_name}</td>
                    <td className="px-4 py-3 text-slate-600">${item.spent}</td>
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

