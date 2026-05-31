/**
 * EnergyLevelChart - Interactive energy level diagram
 * Shows hydrogen energy levels n=1 to n=7 with transition arrows
 */

import React, { useRef, useEffect, useMemo } from 'react';
import { energyLevel } from '../physics/energy.js';
import { transitionWavelength } from '../physics/energy.js';
import { wavelengthToHex } from '../physics/rydberg.js';

const N_MAX = 7;

export default function EnergyLevelDiagram({ n, transitionN1, transitionN2, onLevelClick }) {
  const canvasRef = useRef();

  const levels = useMemo(() => {
    return Array.from({ length: N_MAX }, (_, i) => ({
      n: i + 1,
      energy: energyLevel(i + 1),
    }));
  }, []);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    const W = canvas.width;
    const H = canvas.height;

    ctx.clearRect(0, 0, W, H);

    // Background
    ctx.fillStyle = '#020818';
    ctx.fillRect(0, 0, W, H);

    const paddingLeft = 55;
    const paddingRight = 20;
    const paddingTop = 20;
    const paddingBottom = 30;
    const drawH = H - paddingTop - paddingBottom;
    const drawW = W - paddingLeft - paddingRight;

    const eMin = energyLevel(N_MAX); // most negative (highest n)
    const eMax = 0; // ionization limit
    const eRange = eMax - eMin;

    const energyToY = (e) => paddingTop + drawH * (1 - (e - eMin) / eRange);

    // Draw ionization limit
    ctx.strokeStyle = '#1a3a6e';
    ctx.lineWidth = 1;
    ctx.setLineDash([4, 4]);
    ctx.beginPath();
    ctx.moveTo(paddingLeft, paddingTop);
    ctx.lineTo(W - paddingRight, paddingTop);
    ctx.stroke();
    ctx.setLineDash([]);
    ctx.fillStyle = '#475569';
    ctx.font = '9px JetBrains Mono';
    ctx.fillText('E = 0 (ionized)', paddingLeft + 2, paddingTop - 4);

    // Draw energy levels
    for (const level of levels) {
      const y = energyToY(level.energy);
      const isActive = level.n === n;
      const isTransN1 = level.n === transitionN1;
      const isTransN2 = level.n === transitionN2;

      // Level line
      ctx.strokeStyle = isActive ? '#00d4ff' : isTransN1 || isTransN2 ? '#ffaa00' : '#1a3a6e';
      ctx.lineWidth = isActive ? 2.5 : isTransN1 || isTransN2 ? 2 : 1;
      ctx.shadowColor = isActive ? '#00d4ff' : 'transparent';
      ctx.shadowBlur = isActive ? 8 : 0;
      ctx.beginPath();
      ctx.moveTo(paddingLeft, y);
      ctx.lineTo(W - paddingRight, y);
      ctx.stroke();
      ctx.shadowBlur = 0;

      // n label
      ctx.fillStyle = isActive ? '#00d4ff' : '#475569';
      ctx.font = isActive ? 'bold 11px JetBrains Mono' : '10px JetBrains Mono';
      ctx.textAlign = 'right';
      ctx.fillText(`n=${level.n}`, paddingLeft - 4, y + 4);

      // Energy label
      ctx.fillStyle = '#334155';
      ctx.font = '8px JetBrains Mono';
      ctx.textAlign = 'left';
      ctx.fillText(`${level.energy.toFixed(2)}eV`, W - paddingRight + 2, y + 3);
    }

    // Draw transition arrow
    if (transitionN2 > transitionN1) {
      const y1 = energyToY(energyLevel(transitionN1));
      const y2 = energyToY(energyLevel(transitionN2));
      const arrowX = paddingLeft + drawW * 0.5;

      const wl = transitionWavelength(transitionN1, transitionN2);
      const color = wavelengthToHex(wl);

      // Arrow line
      ctx.strokeStyle = color;
      ctx.lineWidth = 2;
      ctx.shadowColor = color;
      ctx.shadowBlur = 10;
      ctx.beginPath();
      ctx.moveTo(arrowX, y2);
      ctx.lineTo(arrowX, y1 + 8);
      ctx.stroke();

      // Arrowhead
      ctx.fillStyle = color;
      ctx.beginPath();
      ctx.moveTo(arrowX, y1);
      ctx.lineTo(arrowX - 5, y1 + 10);
      ctx.lineTo(arrowX + 5, y1 + 10);
      ctx.closePath();
      ctx.fill();
      ctx.shadowBlur = 0;

      // Wavelength label
      ctx.fillStyle = color;
      ctx.font = 'bold 10px JetBrains Mono';
      ctx.textAlign = 'center';
      ctx.fillText(`${wl.toFixed(1)} nm`, arrowX + 30, (y1 + y2) / 2);
    }

    // Axis label
    ctx.fillStyle = '#334155';
    ctx.font = '9px JetBrains Mono';
    ctx.textAlign = 'center';
    ctx.save();
    ctx.translate(10, H / 2);
    ctx.rotate(-Math.PI / 2);
    ctx.fillText('Energy (eV)', 0, 0);
    ctx.restore();

  }, [levels, n, transitionN1, transitionN2]);

  return (
    <canvas
      ref={canvasRef}
      width={280}
      height={340}
      style={{ width: '100%', height: '340px', cursor: 'pointer' }}
      onClick={(e) => {
        if (!onLevelClick) return;
        const rect = e.currentTarget.getBoundingClientRect();
        const y = e.clientY - rect.top;
        const H = rect.height;
        const paddingTop = 20;
        const paddingBottom = 30;
        const drawH = H - paddingTop - paddingBottom;
        const eMin = energyLevel(N_MAX);
        const eMax = 0;
        const eRange = eMax - eMin;
        const clickedE = eMin + eRange * (1 - (y - paddingTop) / drawH);

        let closest = 1;
        let minDist = Infinity;
        for (let ni = 1; ni <= N_MAX; ni++) {
          const dist = Math.abs(energyLevel(ni) - clickedE);
          if (dist < minDist) { minDist = dist; closest = ni; }
        }
        onLevelClick(closest);
      }}
    />
  );
}
