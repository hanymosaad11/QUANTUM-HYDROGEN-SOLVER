/**
 * WaveFunctionChart - Renders Ψ(r) and |Ψ(r)|² using Chart.js
 */

import React, { useMemo } from 'react';
import { Line } from 'react-chartjs-2';
import {
  Chart as ChartJS,
  CategoryScale,
  LinearScale,
  PointElement,
  LineElement,
  Title,
  Tooltip,
  Legend,
  Filler,
} from 'chart.js';

ChartJS.register(
  CategoryScale, LinearScale, PointElement, LineElement,
  Title, Tooltip, Legend, Filler
);

const CHART_OPTIONS = (title, yLabel) => ({
  responsive: true,
  maintainAspectRatio: false,
  animation: { duration: 300 },
  plugins: {
    legend: {
      labels: {
        color: '#94a3b8',
        font: { family: 'JetBrains Mono', size: 11 },
      },
    },
    title: {
      display: true,
      text: title,
      color: '#00d4ff',
      font: { family: 'Orbitron', size: 13, weight: '600' },
    },
    tooltip: {
      backgroundColor: 'rgba(5, 15, 46, 0.95)',
      borderColor: '#0d2a6e',
      borderWidth: 1,
      titleColor: '#00d4ff',
      bodyColor: '#94a3b8',
      callbacks: {
        label: (ctx) => ` ${ctx.dataset.label}: ${ctx.parsed.y.toExponential(4)}`,
        title: (items) => `r = ${parseFloat(items[0].label).toFixed(2)} a₀`,
      },
    },
  },
  scales: {
    x: {
      ticks: {
        color: '#475569',
        font: { family: 'JetBrains Mono', size: 9 },
        maxTicksLimit: 10,
        callback: (val, idx, ticks) => {
          if (idx % Math.floor(ticks.length / 8) === 0) return parseFloat(ticks[idx]?.label || val).toFixed(0);
          return '';
        },
      },
      grid: { color: 'rgba(13, 42, 110, 0.3)' },
      title: {
        display: true,
        text: 'r (Bohr radii a₀)',
        color: '#475569',
        font: { family: 'JetBrains Mono', size: 10 },
      },
    },
    y: {
      ticks: {
        color: '#475569',
        font: { family: 'JetBrains Mono', size: 9 },
        callback: (val) => val.toExponential(1),
      },
      grid: { color: 'rgba(13, 42, 110, 0.3)' },
      title: {
        display: true,
        text: yLabel,
        color: '#475569',
        font: { family: 'JetBrains Mono', size: 10 },
      },
    },
  },
});

export function WaveFunctionChart({ chartData, n, l, m }) {
  const title = `Ψ_{${n},${l},${m}}(r) — Radial Wave Function`;
  const options = useMemo(() => CHART_OPTIONS(title, 'Ψ(r) [a₀^(-3/2)]'), [title]);

  return (
    <div style={{ height: '220px' }}>
      <Line data={chartData} options={options} />
    </div>
  );
}

export function ProbabilityDensityChart({ chartData, n, l }) {
  const title = `|Ψ|²(r) — Probability Density`;
  const options = useMemo(() => CHART_OPTIONS(title, '|Ψ(r)|²'), [title]);

  return (
    <div style={{ height: '220px' }}>
      <Line data={chartData} options={options} />
    </div>
  );
}

export function RadialProbabilityChart({ chartData, n, l }) {
  const title = `P(r) = r²|R_{${n},${l}}|² — Radial Probability`;
  const options = useMemo(() => CHART_OPTIONS(title, 'P(r)'), [title]);

  return (
    <div style={{ height: '220px' }}>
      <Line data={chartData} options={options} />
    </div>
  );
}

export default WaveFunctionChart;
