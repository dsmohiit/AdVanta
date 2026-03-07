'use client';

import { useEffect, useMemo, useState } from 'react';
import PerformanceChart from '@/components/charts/performance-chart';
import RevenueChart from '@/components/charts/revenue-chart';
import { StatCard } from '@/components/dashboard/stat-card';
import EmptyState from '@/components/ui/empty-state';
import Spinner from '@/components/ui/spinner';
import { useAuth } from '@/lib/auth-context';
import { formatUsd } from '@/lib/formatters';
import { apiRequest } from '@/lib/api';

function ChecklistCard({ title, description, steps }) {
  return (
    <div className="rounded-3xl border border-slate-200 bg-white p-5 shadow-soft">
      <h3 className="font-display text-lg text-ink">{title}</h3>
      <p className="mt-2 text-sm text-slate-500">{description}</p>
      <ol className="mt-5 space-y-3">
        {steps.map((step, index) => (
          <li key={step} className="flex items-start gap-3 rounded-2xl bg-slate-50 px-4 py-3">
            <span className="flex h-7 w-7 shrink-0 items-center justify-center rounded-full bg-brand-100 text-sm font-semibold text-brand-700">
              {index + 1}
            </span>
            <span className="text-sm font-medium text-ink">{step}</span>
          </li>
        ))}
      </ol>
    </div>
  );
}

function DeveloperOverview({ data }) {
  const hasMetrics = data.summary.impressions > 0 || data.summary.clicks > 0 || data.summary.revenue > 0;

  return (
    <div className="space-y-6">
      <div className="grid gap-4 md:grid-cols-2 xl:grid-cols-5">
        <StatCard title="Apps" value={data.summary.totalApps} helper="Registered apps" />
        <StatCard title="Ad Units" value={data.summary.totalAdUnits} helper="Live placements" tone="accent" />
        <StatCard title="Impressions" value={data.summary.impressions.toLocaleString()} helper="Impressions" tone="success" />
        <StatCard title="Clicks" value={data.summary.clicks.toLocaleString()} helper={`CTR ${data.summary.ctr}%`} tone="warning" />
        <StatCard title="Revenue" value={formatUsd(data.summary.revenue)} helper="Developer earnings" />
      </div>
      {hasMetrics ? (
        <div className="grid gap-6 xl:grid-cols-2">
          <RevenueChart data={data.charts.revenueTrend} />
          <PerformanceChart data={data.charts.topApps} />
        </div>
      ) : (
        <EmptyState title="No monetization data yet" description="Your charts will populate after approved apps start serving impressions and clicks." />
      )}
      <ChecklistCard
        title="Getting Started"
        description="Follow these steps to launch your first monetized placement."
        steps={['Register app', 'Create ad unit', 'Copy SDK', 'Integrate', 'Start earning']}
      />
    </div>
  );
}

function AdvertiserOverview({ data }) {
  return (
    <div className="space-y-6">
      <div className="grid gap-4 md:grid-cols-2 xl:grid-cols-5">
        <StatCard title="Campaigns" value={data.summary.totalCampaigns} helper="Created campaigns" />
        <StatCard title="Spend" value={formatUsd(data.summary.spend)} helper="Amount already used" tone="warning" />
        <StatCard title="Avg CPC" value={formatUsd(data.summary.avgCpc)} helper="Average click bid" tone="accent" />
        <StatCard title="Impressions" value={data.summary.impressions.toLocaleString()} helper="Ad views" tone="success" />
        <StatCard title="Clicks" value={data.summary.clicks.toLocaleString()} helper="Traffic generated" />
      </div>
      <div className="grid gap-6 xl:grid-cols-2">
        <RevenueChart data={data.trend.map((item) => ({ ...item, revenue: item.campaigns }))} dataKey="campaigns" />
        <PerformanceChart data={data.performance.map((item) => ({ name: item.name, impressions: item.impressions, clicks: item.clicks }))} />
      </div>
      <ChecklistCard
        title="Launch First Campaign"
        description="Set up your first campaign and start driving traffic with live delivery."
        steps={['Create campaign', 'Upload banner', 'Set CPC & budget', 'Activate', 'Track performance']}
      />
    </div>
  );
}

function AdminOverview({ data }) {
  const userTotals = data.users.reduce((acc, item) => ({ ...acc, [item.role]: Number(item.total) }), {});
  const appTotals = data.apps.reduce((acc, item) => ({ ...acc, [item.status]: Number(item.total) }), {});
  const campaignTotals = data.campaigns.reduce((acc, item) => ({ ...acc, [item.status]: Number(item.total) }), {});

  return (
    <div className="space-y-6">
      <div className="grid gap-4 md:grid-cols-2 xl:grid-cols-5">
        <StatCard title="Developers" value={userTotals.developer || 0} helper="Publisher accounts" />
        <StatCard title="Advertisers" value={userTotals.advertiser || 0} helper="Brand accounts" tone="accent" />
        <StatCard title="Pending Apps" value={appTotals.pending || 0} helper="Need review" tone="warning" />
        <StatCard title="Active Campaigns" value={campaignTotals.active || 0} helper="Currently serving" tone="success" />
        <StatCard title="Platform Revenue" value={formatUsd(data.platformRevenue)} helper="Current platform share" />
      </div>
      <div className="grid gap-6 xl:grid-cols-2">
        <PerformanceChart data={data.topApps} />
        <div className="rounded-3xl border border-slate-200 bg-white p-5 shadow-soft">
          <h3 className="font-display text-lg text-ink">Platform health</h3>
          <div className="mt-5 grid gap-4 md:grid-cols-2">
            <div className="rounded-2xl bg-slate-50 p-4">
              <p className="text-sm text-slate-500">Approved apps</p>
              <p className="mt-2 text-3xl font-semibold text-ink">{appTotals.approved || 0}</p>
            </div>
            <div className="rounded-2xl bg-slate-50 p-4">
              <p className="text-sm text-slate-500">Paused campaigns</p>
              <p className="mt-2 text-3xl font-semibold text-ink">{campaignTotals.paused || 0}</p>
            </div>
            <div className="rounded-2xl bg-slate-50 p-4">
              <p className="text-sm text-slate-500">Rejected apps</p>
              <p className="mt-2 text-3xl font-semibold text-ink">{appTotals.rejected || 0}</p>
            </div>
            <div className="rounded-2xl bg-slate-50 p-4">
              <p className="text-sm text-slate-500">Draft campaigns</p>
              <p className="mt-2 text-3xl font-semibold text-ink">{campaignTotals.draft || 0}</p>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

export default function DashboardPage() {
  const { user } = useAuth();
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  const endpoint = useMemo(() => {
    if (user?.role === 'developer') return '/api/developer/overview';
    if (user?.role === 'advertiser') return '/api/advertiser/overview';
    if (user?.role === 'admin') return '/api/admin/overview';
    return '';
  }, [user?.role]);

  useEffect(() => {
    async function loadData() {
      if (!endpoint) return;
      setLoading(true);
      setError('');
      try {
        const payload = await apiRequest(endpoint);
        setData(payload);
      } catch (loadError) {
        setError(loadError.message);
      } finally {
        setLoading(false);
      }
    }

    loadData();
  }, [endpoint]);

  if (loading) {
    return <Spinner label="Loading dashboard analytics..." />;
  }

  if (error) {
    return <EmptyState title="Unable to load dashboard" description={error} />;
  }

  if (!data) {
    return <EmptyState title="No dashboard data" description="Your role does not have overview data yet." />;
  }

  if (user?.role === 'developer') {
    return <DeveloperOverview data={data} />;
  }

  if (user?.role === 'advertiser') {
    return <AdvertiserOverview data={data} />;
  }

  return <AdminOverview data={data} />;
}

