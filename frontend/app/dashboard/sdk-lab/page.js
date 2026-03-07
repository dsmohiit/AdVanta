'use client';

import { useEffect, useMemo, useState } from 'react';
import toast from 'react-hot-toast';
import Spinner from '@/components/ui/spinner';
import { getApiBaseUrl } from '@/lib/api';

const defaultSnippet = `<script src="http://localhost:5000/sdk/bidflux-media-sdk.js"></script>
<div id="bidflux-banner"></div>
<script>
  window.BidFluxMediaSDK.requestAd({
    containerId: 'bidflux-banner',
    adUnitId: 'adunit_focusflow_home_banner',
    country: 'IN',
    apiUrl: 'http://localhost:5000'
  });
</script>`;

export default function SdkLabPage() {
  const apiUrl = getApiBaseUrl();
  const [adUnitId, setAdUnitId] = useState('adunit_focusflow_home_banner');
  const [country, setCountry] = useState('IN');
  const [loading, setLoading] = useState(false);
  const [ad, setAd] = useState(null);
  const [sdkReady, setSdkReady] = useState(false);

  useEffect(() => {
    const script = document.createElement('script');
    script.src = `${apiUrl}/sdk/bidflux-media-sdk.js`;
    script.async = true;
    script.onload = () => setSdkReady(true);
    document.body.appendChild(script);

    return () => {
      document.body.removeChild(script);
    };
  }, [apiUrl]);

  const snippet = useMemo(
    () => defaultSnippet.replaceAll('http://localhost:5000', apiUrl).replace('adunit_focusflow_home_banner', adUnitId).replace("country: 'IN'", `country: '${country}'`),
    [adUnitId, apiUrl, country]
  );

  async function loadSampleAd() {
    if (!sdkReady || !window.BidFluxMediaSDK) {
      toast.error('SDK script is still loading. Please try again.');
      return;
    }

    setLoading(true);
    try {
      const response = await fetch(`${apiUrl}/api/serve-ad?adUnitId=${encodeURIComponent(adUnitId)}&country=${encodeURIComponent(country)}`);
      const payload = await response.json();
      if (!response.ok) {
        throw new Error(payload.message || 'Unable to fetch ad.');
      }
      setAd(payload.ad);
      await window.BidFluxMediaSDK.requestAd({
        containerId: 'sdk-preview-container',
        adUnitId,
        country,
        apiUrl,
      });
      toast.success('Ad loaded and impression tracked.');
    } catch (error) {
      setAd(null);
      toast.error(error.message);
    } finally {
      setLoading(false);
    }
  }

  function copySnippet() {
    navigator.clipboard.writeText(snippet);
    toast.success('SDK snippet copied.');
  }

  return (
    <div className="grid gap-6 xl:grid-cols-[0.95fr_1.05fr]">
      <section className="rounded-[28px] border border-slate-200 bg-white p-6 shadow-soft">
        <h2 className="font-display text-2xl text-ink">SDK simulator</h2>
        <p className="mt-2 text-sm text-slate-500">This simulates how a mobile SDK would request a banner, render it, track an impression, and track clicks.</p>

        <div className="mt-6 space-y-4">
          <div>
            <label className="mb-2 block text-sm font-medium text-slate-700">Ad Unit ID</label>
            <input className="w-full rounded-2xl border border-slate-200 px-4 py-3 text-sm" value={adUnitId} onChange={(event) => setAdUnitId(event.target.value)} />
          </div>
          <div>
            <label className="mb-2 block text-sm font-medium text-slate-700">Country code</label>
            <input className="w-full rounded-2xl border border-slate-200 px-4 py-3 text-sm" value={country} onChange={(event) => setCountry(event.target.value.toUpperCase())} />
          </div>
          <div className="flex flex-wrap gap-3">
            <button type="button" onClick={loadSampleAd} disabled={loading} className="rounded-2xl bg-ink px-5 py-3 text-sm font-semibold text-white disabled:opacity-70">
              {loading ? 'Loading ad...' : 'Load sample ad'}
            </button>
            <button type="button" onClick={copySnippet} className="rounded-2xl border border-slate-200 px-5 py-3 text-sm font-semibold text-slate-700">
              Copy snippet
            </button>
          </div>
        </div>

        <div className="mt-6 rounded-3xl bg-slate-950 p-5 text-sm text-slate-100">
          <pre className="overflow-x-auto whitespace-pre-wrap">{snippet}</pre>
        </div>
      </section>

      <section className="space-y-4">
        <div className="rounded-[28px] border border-slate-200 bg-white p-6 shadow-soft">
          <h2 className="font-display text-2xl text-ink">Live preview</h2>
          <p className="mt-2 text-sm text-slate-500">Use the seeded ad unit ID `adunit_focusflow_home_banner` for a working preview.</p>
          <div id="sdk-preview-container" className="mt-6 rounded-3xl bg-slate-50 p-4" />
        </div>

        <div className="rounded-[28px] border border-slate-200 bg-white p-6 shadow-soft">
          <h3 className="font-display text-xl text-ink">Ad response details</h3>
          {loading ? <div className="mt-4"><Spinner label="Requesting ad from backend..." /></div> : null}
          {!loading && ad ? (
            <dl className="mt-4 grid gap-3 text-sm text-slate-600">
              <div className="rounded-2xl bg-slate-50 p-4"><dt className="font-semibold text-ink">Advertiser ID</dt><dd className="mt-1 break-all">{ad.advertiserId}</dd></div>
              <div className="rounded-2xl bg-slate-50 p-4"><dt className="font-semibold text-ink">Campaign ID</dt><dd className="mt-1 break-all">{ad.campaignId}</dd></div>
              <div className="rounded-2xl bg-slate-50 p-4"><dt className="font-semibold text-ink">Click URL</dt><dd className="mt-1 break-all">{ad.clickUrl}</dd></div>
              <div className="rounded-2xl bg-slate-50 p-4"><dt className="font-semibold text-ink">Banner image</dt><dd className="mt-1 break-all">{ad.imageUrl}</dd></div>
            </dl>
          ) : null}
        </div>
      </section>
    </div>
  );
}

