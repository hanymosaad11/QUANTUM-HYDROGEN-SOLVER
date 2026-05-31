/**
 * SpectrumChart - Hydrogen emission spectrum visualization
 * Renders broadened spectral lines with wavelength-accurate colors
 */

import React, { useMemo, useRef, useEffect } from 'react';
import {
  Chart as ChartJS,
  CategoryScale,
  LinearScale,
  BarElement,
  LineElement,
  PointElement,
  Title,
  Tooltip,
  Legend,
  Filler,
} from 'chart.js';
import { Bar, Line } from 'react-chartjs-2';
import { generateAllHydrogenTransitions } from '../physics/transitions.js';
import { wavelengthToColor, wavelengthToHex } from '../physics/rydberg.js';

ChartJS.register(
  CategoryScale, LinearScale, BarElement, LineElement,
  PointElement, Title, Tooltip, Legend, Filler
);

// ─── Emission Lines Chart ─────────────────────────────────────────────────────

export function EmissionLinesChart({ nMax = 7, highlightN1, highlightN2 }) {
  const transitions = useMemo(() => generateAllHydrogenTransitions(nMax), [nMax]);

  const visibleTransitions = useMemo(() =>
    transitions.filter(t => t.wavelength > 50 && t.wavelength < 2500),
    [transitions]
  );

  const data = useMemo(() => ({
    labels: visibleTransitions.map(t => `${t.wavelength.toFixed(1)}`),
    datasets: [{
      label: 'Emission Lines',
      data: visibleTransitions.map(t => t.energy),
      backgroundColor: visibleTransitions.map(t => {
        const isHighlighted = t.n1 === highlightN1 && t.n2 === highlightN2;
        return isHighlighted ? '#ffffff' : t.hex + 'dd';
      }),
      borderColor: visibleTransitions.map(t => t.hex),
      borderWidth: visibleTransitions.map(t =>
        t.n1 === highlightN1 && t.n2 === highlightN2 ? 3 : 1
      ),
      borderRadius: 2,
    }],
  }), [visibleTransitions, highlightN1, highlightN2]);

  const options = {
    responsive: true,
    maintainAspectRatio: false,
    animation: { duration: 400 },
    plugins: {
      legend: { display: false },
      title: {
        display: true,
        text: 'Hydrogen Emission Spectrum',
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
          title: (items) => `λ = ${items[0].label} nm`,
          label: (ctx) => {
            const t = visibleTransitions[ctx.dataIndex];
            return [
              ` E = ${t.energy.toFixed(4)} eV`,
              ` ${t.n2} → ${t.n1} (${t.series})`,
              ` Region: ${t.region}`,
            ];
          },
        },
      },
    },
    scales: {
      x: {
        ticks: {
          color: '#475569',
          font: { family: 'JetBrains Mono', size: 8 },
          maxRotation: 45,
          maxTicksLimit: 15,
        },
        grid: { color: 'rgba(13, 42, 110, 0.2)' },
        title: {
          display: true,
          text: 'Wavelength (nm)',
          color: '#475569',
          font: { family: 'JetBrains Mono', size: 10 },
        },
      },
      y: {
        ticks: {
          color: '#475569',
          font: { family: 'JetBrains Mono', size: 9 },
          callback: (v) => `${v.toFixed(1)} eV`,
        },
        grid: { color: 'rgba(13, 42, 110, 0.2)' },
        title: {
          display: true,
          text: 'Photon Energy (eV)',
          color: '#475569',
          font: { family: 'JetBrains Mono', size: 10 },
        },
      },
    },
  };

  return (
    <div style={{ height: '260px' }}>
      <Bar data={data} options={options} />
    </div>
  );
}

// ─── Continuous Spectrum Visualization ───────────────────────────────────────

export function ContinuousSpectrumBar({ transitions }) {
  const canvasRef = useRef();

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    const W = canvas.width;
    const H = canvas.height;

    // Draw visible spectrum background
    const gradient = ctx.createLinearGradient(0, 0, W, 0);
    const visibleStart = 380;
    const visibleEnd = 750;

    for (let wl = 380; wl <= 750; wl += 5) {
      const pos = (wl - 380) / (750 - 380);
      gradient.addColorStop(pos, wavelengthToColor(wl));
    }

    ctx.fillStyle = '#000011';
    ctx.fillRect(0, 0, W, H);

    // Draw spectrum background (dim)
    ctx.globalAlpha = 0.15;
    ctx.fillStyle = gradient;
    ctx.fillRect(0, 0, W, H);
    ctx.globalAlpha = 1;

    // Draw emission lines
    const lambdaMin = 200;
    const lambdaMax = 800;

    if (transitions) {
      for (const t of transitions) {
        if (t.wavelength < lambdaMin || t.wavelength > lambdaMax) continue;
        const x = ((t.wavelength - lambdaMin) / (lambdaMax - lambdaMin)) * W;
        const lineGrad = ctx.createLinearGradient(x, 0, x, H);
        lineGrad.addColorStop(0, t.hex + 'ff');
        lineGrad.addColorStop(0.5, t.hex + 'aa');
        lineGrad.addColorStop(1, t.hex + '00');

        ctx.strokeStyle = lineGrad;
        ctx.lineWidth = 2;
        ctx.shadowColor = t.hex;
        ctx.shadowBlur = 8;
        ctx.beginPath();
        ctx.moveTo(x, H);
        ctx.lineTo(x, 0);
        ctx.stroke();
        ctx.shadowBlur = 0;
      }
    }

    // Wavelength labels
    ctx.fillStyle = '#475569';
    ctx.font = '9px JetBrains Mono';
    ctx.textAlign = 'center';
    for (let wl = 200; wl <= 800; wl += 100) {
      const x = ((wl - lambdaMin) / (lambdaMax - lambdaMin)) * W;
      ctx.fillText(`${wl}nm`, x, H - 3);
    }
  }, [transitions]);

  return (
    <canvas
      ref={canvasRef}
      width={600}
      height={80}
      style={{ width: '100%', height: '80px', borderRadius: '4px' }}
    />
  );
}

export default EmissionLinesChart;
