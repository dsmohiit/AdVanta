'use client';

import Image from 'next/image';
import { useEffect, useState } from 'react';
import toast from 'react-hot-toast';
import EmptyState from '@/components/ui/empty-state';
import Spinner from '@/components/ui/spinner';
import { apiRequest } from '@/lib/api';
import { formatUsd } from '@/lib/formatters';

const COUNTRY_OPTIONS = [
  { value: 'GLOBAL', label: 'Global' },
  { value: 'US', label: 'United States' },
  { value: 'IN', label: 'India' },
  { value: 'GB', label: 'United Kingdom' },
  { value: 'CA', label: 'Canada' },
  { value: 'AU', label: 'Australia' },
  { value: 'DE', label: 'Germany' },
  { value: 'FR', label: 'France' },
  { value: 'SG', label: 'Singapore' },
  { value: 'AE', label: 'United Arab Emirates' },
];

function isValidUrl(value) {
  try {
    const parsed = new URL(value);
    return parsed.protocol === 'https:' || parsed.protocol === 'http:';
  } catch (_error) {
    return false;
  }
}

export default function CampaignsPage() {
  const [campaigns, setCampaigns] = useState([]);
  const [loading, setLoading] = useState(true);
  const [submitting, setSubmitting] = useState(false);
  const [form, setForm] = useState({
    name: '',
    clickUrl: 'https://example.com',
    targetCountry: 'IN',
    budget: '',
    cpcBid: '',
    headline: '',
    description: '',
    bannerImage: null,
  });

  async function loadCampaigns() {
    setLoading(true);
    try {
      const payload = await apiRequest('/api/advertiser/campaigns');
      setCampaigns(payload.campaigns);
    } catch (error) {
      toast.error(error.message);
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    loadCampaigns();
  }, []);

  async function handleCreateCampaign(event) {
    event.preventDefault();

    if (!form.bannerImage) {
      toast.error('Please choose a banner image.');
      return;
    }

    if (Number(form.budget) < 10) {
      toast.error('Budget must be at least $10.00.');
      return;
    }

    if (Number(form.cpcBid) < 0.01) {
      toast.error('CPC bid must be at least $0.01.');
      return;
    }

    if (!isValidUrl(form.clickUrl)) {
      toast.error('Please enter a valid destination URL.');
      return;
    }

    const allowedTypes = ['image/jpeg', 'image/png', 'image/webp'];
    if (!allowedTypes.includes(form.bannerImage.type)) {
      toast.error('Banner image must be JPG, PNG, or WebP.');
      return;
    }

    if (form.bannerImage.size > 2 * 1024 * 1024) {
      toast.error('Banner image must be 2MB or smaller.');
      return;
    }

    const body = new FormData();
    Object.entries(form).forEach(([key, value]) => {
      if (value !== null) {
        body.append(key, value);
      }
    });

    setSubmitting(true);
    try {
      await apiRequest('/api/advertiser/campaigns', {
        method: 'POST',
        body,
      });
      toast.success('Campaign created successfully.');
      setForm({
        name: '',
        clickUrl: 'https://example.com',
        targetCountry: 'IN',
        budget: '',
        cpcBid: '',
        headline: '',
        description: '',
        bannerImage: null,
      });
      loadCampaigns();
    } catch (error) {
      toast.error(error.message);
    } finally {
      setSubmitting(false);
    }
  }

  async function updateStatus(id, status) {
    try {
      await apiRequest(`/api/advertiser/campaigns/${id}/status`, {
        method: 'PATCH',
        body: JSON.stringify({ status }),
      });
      toast.success('Campaign status updated.');
      loadCampaigns();
    } catch (error) {
      toast.error(error.message);
    }
  }

  return (
    <div className="grid gap-6 xl:grid-cols-[0.92fr_1.08fr]">
      <section className="rounded-[28px] border border-slate-200 bg-white p-6 shadow-soft">
        <h2 className="font-display text-2xl text-ink">Create ad campaign</h2>
        <p className="mt-2 text-sm text-slate-500">Upload a banner, set budget and CPC in USD, then launch or pause it anytime.</p>

        <form className="mt-6 space-y-4" onSubmit={handleCreateCampaign}>
          <div>
            <label className="mb-2 block text-sm font-medium text-slate-700">Campaign Name</label>
            <input className="w-full rounded-2xl border border-slate-200 px-4 py-3 text-sm" placeholder="Campaign name" value={form.name} onChange={(event) => setForm((current) => ({ ...current, name: event.target.value }))} required />
          </div>
          <div>
            <label className="mb-2 block text-sm font-medium text-slate-700">Destination URL</label>
            <input className="w-full rounded-2xl border border-slate-200 px-4 py-3 text-sm" type="url" placeholder="https://example.com" value={form.clickUrl} onChange={(event) => setForm((current) => ({ ...current, clickUrl: event.target.value }))} required />
          </div>
          <div>
            <label className="mb-2 block text-sm font-medium text-slate-700">Target Country</label>
            <select className="w-full rounded-2xl border border-slate-200 px-4 py-3 text-sm" value={form.targetCountry} onChange={(event) => setForm((current) => ({ ...current, targetCountry: event.target.value }))}>
              {COUNTRY_OPTIONS.map((country) => (
                <option key={country.value} value={country.value}>{country.label} ({country.value})</option>
              ))}
            </select>
          </div>
          <div className="grid gap-4 md:grid-cols-2">
            <div>
              <label className="mb-2 block text-sm font-medium text-slate-700">Budget (USD)</label>
              <input className="w-full rounded-2xl border border-slate-200 px-4 py-3 text-sm" type="number" min="10" step="0.01" placeholder="10.00" value={form.budget} onChange={(event) => setForm((current) => ({ ...current, budget: event.target.value }))} required />
            </div>
            <div>
              <label className="mb-2 block text-sm font-medium text-slate-700">CPC Bid (USD)</label>
              <input className="w-full rounded-2xl border border-slate-200 px-4 py-3 text-sm" type="number" min="0.01" step="0.01" placeholder="0.01" value={form.cpcBid} onChange={(event) => setForm((current) => ({ ...current, cpcBid: event.target.value }))} required />
            </div>
          </div>
          <div>
            <label className="mb-2 block text-sm font-medium text-slate-700">Headline</label>
            <input className="w-full rounded-2xl border border-slate-200 px-4 py-3 text-sm" placeholder="Headline" value={form.headline} onChange={(event) => setForm((current) => ({ ...current, headline: event.target.value }))} required />
          </div>
          <div>
            <label className="mb-2 block text-sm font-medium text-slate-700">Description</label>
            <textarea className="w-full rounded-2xl border border-slate-200 px-4 py-3 text-sm" rows={4} placeholder="Short description" value={form.description} onChange={(event) => setForm((current) => ({ ...current, description: event.target.value }))} />
          </div>
          <div className="rounded-2xl border border-dashed border-slate-300 bg-slate-50 p-4 text-sm text-slate-500">
            <label className="block font-medium text-slate-700">Banner Upload</label>
            <p className="mt-1 text-xs text-slate-500">Accepted: JPG, PNG, WebP. Maximum size: 2MB.</p>
            <input className="mt-3 block w-full text-sm" type="file" accept="image/jpeg,image/png,image/webp" onChange={(event) => setForm((current) => ({ ...current, bannerImage: event.target.files?.[0] || null }))} />
          </div>
          <button type="submit" disabled={submitting} className="w-full rounded-2xl bg-ink px-4 py-3 text-sm font-semibold text-white transition hover:bg-slate-800 disabled:opacity-70">
            {submitting ? 'Creating campaign...' : 'Create campaign'}
          </button>
        </form>
      </section>

      <section className="space-y-4">
        <div className="rounded-[28px] border border-slate-200 bg-white p-6 shadow-soft">
          <h2 className="font-display text-2xl text-ink">Campaign performance</h2>
          <p className="mt-2 text-sm text-slate-500">Monitor impressions, clicks, CTR, spend, and status in one place.</p>
        </div>

        {loading ? <Spinner label="Loading campaigns..." /> : null}

        {!loading && !campaigns.length ? (
          <EmptyState title="No campaigns yet" description="Create your first campaign to start serving banners through the ad delivery API." />
        ) : null}

        {campaigns.map((campaign) => (
          <article key={campaign.id} className="overflow-hidden rounded-[28px] border border-slate-200 bg-white shadow-soft">
            <div className="grid gap-0 md:grid-cols-[240px_1fr]">
              <div className="relative min-h-[220px] bg-slate-100">
                <Image src={campaign.bannerImageUrl} alt={campaign.name} fill className="object-cover" />
              </div>
              <div className="p-6">
                <div className="flex flex-col gap-4 lg:flex-row lg:items-start lg:justify-between">
                  <div>
                    <div className="flex flex-wrap items-center gap-3">
                      <h3 className="font-display text-2xl text-ink">{campaign.name}</h3>
                      <span className={`rounded-full px-3 py-1 text-xs font-semibold capitalize ${campaign.status === 'active' ? 'bg-emerald-100 text-emerald-700' : campaign.status === 'paused' ? 'bg-amber-100 text-amber-700' : 'bg-slate-100 text-slate-600'}`}>
                        {campaign.status}
                      </span>
                    </div>
                    <p className="mt-2 text-sm text-slate-500">{campaign.headline}</p>
                    <p className="mt-3 text-sm text-slate-500">{campaign.description}</p>
                  </div>
                  <div className="flex gap-2">
                    <button type="button" onClick={() => updateStatus(campaign.id, campaign.status === 'active' ? 'paused' : 'active')} className="rounded-2xl border border-slate-200 px-4 py-3 text-sm font-semibold text-slate-700 transition hover:border-brand hover:text-brand">
                      {campaign.status === 'active' ? 'Pause' : 'Activate'}
                    </button>
                    <button type="button" onClick={() => updateStatus(campaign.id, 'draft')} className="rounded-2xl border border-slate-200 px-4 py-3 text-sm font-semibold text-slate-700 transition hover:border-brand hover:text-brand">
                      Move to draft
                    </button>
                  </div>
                </div>

                <div className="mt-6 grid gap-4 md:grid-cols-5">
                  <div className="rounded-2xl bg-slate-50 p-4"><p className="text-sm text-slate-500">Budget</p><p className="mt-2 text-2xl font-semibold text-ink">{formatUsd(campaign.budget)}</p></div>
                  <div className="rounded-2xl bg-slate-50 p-4"><p className="text-sm text-slate-500">Spend</p><p className="mt-2 text-2xl font-semibold text-ink">{formatUsd(campaign.spent)}</p></div>
                  <div className="rounded-2xl bg-slate-50 p-4"><p className="text-sm text-slate-500">CPC</p><p className="mt-2 text-2xl font-semibold text-ink">{formatUsd(campaign.cpcBid)}</p></div>
                  <div className="rounded-2xl bg-slate-50 p-4"><p className="text-sm text-slate-500">Impressions</p><p className="mt-2 text-2xl font-semibold text-ink">{campaign.impressions}</p></div>
                  <div className="rounded-2xl bg-slate-50 p-4"><p className="text-sm text-slate-500">Clicks</p><p className="mt-2 text-2xl font-semibold text-ink">{campaign.clicks}</p></div>
                </div>

                <div className="mt-5 flex flex-wrap gap-3 text-sm text-slate-500">
                  <span className="rounded-full bg-slate-100 px-3 py-2">CTR: {campaign.ctr}%</span>
                  <span className="rounded-full bg-slate-100 px-3 py-2">Country: {campaign.targetCountry}</span>
                  <a href={campaign.clickUrl} target="_blank" rel="noreferrer" className="rounded-full bg-slate-100 px-3 py-2 text-brand">Open click URL</a>
                </div>
              </div>
            </div>
          </article>
        ))}
      </section>
    </div>
  );
}

