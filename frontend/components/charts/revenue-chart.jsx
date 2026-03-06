'use client';

import {
  CategoryScale,
  Chart as ChartJS,
  Filler,
  Legend,
  LinearScale,
  LineElement,
  PointElement,
  Tooltip,
} from 'chart.js';
import { Line } from 'react-chartjs-2';

ChartJS.register(CategoryScale, LinearScale, PointElement, LineElement, Tooltip, Legend, Filler);

export default function RevenueChart({ data, dataKey = 'revenue', color = '#4f46e5' }) {
  const chartData = {
    labels: data.map((item) => item.label),
    datasets: [
      {
        label: 'Revenue',
        data: data.map((item) => Number(item[dataKey] || 0)),
        borderColor: color,
        backgroundColor: 'rgba(79, 70, 229, 0.15)',
        fill: true,
        tension: 0.35,
        pointRadius: 4,
        pointHoverRadius: 5,
      },
    ],
  };

  const options = {
    responsive: true,
    maintainAspectRatio: false,
    plugins: {
      legend: { display: false },
    },
    scales: {
      x: { grid: { display: false }, ticks: { color: '#64748b' } },
      y: { grid: { color: '#e2e8f0' }, ticks: { color: '#64748b' } },
    },
  };

  return (
    <div className="h-72 rounded-3xl border border-slate-200 bg-white p-5 shadow-soft">
      <div className="mb-4 flex items-center justify-between">
        <div>
          <h3 className="font-display text-lg text-ink">Revenue Over Time</h3>
          <p className="text-sm text-slate-500">Last 7 days</p>
        </div>
      </div>
      <div className="h-[220px]">
        <Line data={chartData} options={options} />
      </div>
    </div>
  );
}