'use client';

import {
  BarElement,
  CategoryScale,
  Chart as ChartJS,
  Legend,
  LinearScale,
  Tooltip,
} from 'chart.js';
import { Bar } from 'react-chartjs-2';

ChartJS.register(CategoryScale, LinearScale, BarElement, Tooltip, Legend);

export default function PerformanceChart({ data }) {
  const chartData = {
    labels: data.map((item) => item.name),
    datasets: [
      {
        label: 'Impressions',
        data: data.map((item) => Number(item.impressions || 0)),
        backgroundColor: '#4f46e5',
        borderRadius: 10,
      },
      {
        label: 'Clicks',
        data: data.map((item) => Number(item.clicks || 0)),
        backgroundColor: '#0f766e',
        borderRadius: 10,
      },
    ],
  };

  const options = {
    responsive: true,
    maintainAspectRatio: false,
    plugins: {
      legend: {
        position: 'top',
        labels: { color: '#334155' },
      },
    },
    scales: {
      x: { grid: { display: false }, ticks: { color: '#64748b' } },
      y: { grid: { color: '#e2e8f0' }, ticks: { color: '#64748b' } },
    },
  };

  return (
    <div className="h-72 rounded-3xl border border-slate-200 bg-white p-5 shadow-soft">
      <div className="mb-4">
        <h3 className="font-display text-lg text-ink">Impressions vs Clicks</h3>
        <p className="text-sm text-slate-500">Campaign and app performance snapshot</p>
      </div>
      <div className="h-[220px]">
        <Bar data={chartData} options={options} />
      </div>
    </div>
  );
}