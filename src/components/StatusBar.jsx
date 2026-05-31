/**
 * StatusBar - Bottom status bar with real-time computation info
 */

import React, { useState, useEffect } from 'react';
import { motion } from 'framer-motion';

export default function StatusBar({ n, l, m, psiValue, rhoValue, energy }) {
  const [fps, setFps] = useState(60);
  const [time, setTime] = useState(new Date());

  useEffect(() => {
    let lastTime = performance.now();
    let frameCount = 0;
    let animId;

    const measure = () => {
      frameCount++;
      const now = performance.now();
      if (now - lastTime >= 1000) {
        setFps(Math.round(frameCount * 1000 / (now - lastTime)));
        frameCount = 0;
        lastTime = now;
      }
      animId = requestAnimationFrame(measure);
    };
    animId = requestAnimationFrame(measure);

    const clockId = setInterval(() => setTime(new Date()), 1000);
    return () => {
      cancelAnimationFrame(animId);
      clearInterval(clockId);
    };
  }, []);

  const items = [
    { label: 'STATE', value: `|${n},${l},${m}⟩`, color: '#00d4ff' },
    { label: 'E_n', value: `${energy?.toFixed(4)} eV`, color: '#ffaa00' },
    { label: 'Ψ(r,θ,φ)', value: psiValue?.toExponential(3), color: '#39ff14' },
    { label: '|Ψ|²', value: rhoValue?.toExponential(3), color: '#ff6600' },
    { label: 'ENGINE', value: 'Schrödinger · Analytical', color: '#9b59b6' },
    { label: 'FPS', value: fps, color: fps > 30 ? '#39ff14' : '#ff4444' },
    { label: 'UTC', value: time.toUTCString().slice(17, 25), color: '#475569' },
  ];

  return (
    <motion.div
      initial={{ y: 20, opacity: 0 }}
      animate={{ y: 0, opacity: 1 }}
      transition={{ duration: 0.5, delay: 0.3 }}
      className="flex items-center gap-0 border-t border-quantum-border overflow-x-auto"
      style={{
        background: 'rgba(2, 8, 24, 0.98)',
        backdropFilter: 'blur(10px)',
        scrollbarWidth: 'none',
      }}
    >
      {items.map((item, i) => (
        <React.Fragment key={item.label}>
          <div className="flex items-center gap-1.5 px-3 py-1.5 whitespace-nowrap">
            <span className="text-xs font-mono text-slate-600">{item.label}:</span>
            <span className="text-xs font-mono font-semibold" style={{ color: item.color }}>
              {item.value}
            </span>
          </div>
          {i < items.length - 1 && (
            <div className="w-px h-4 bg-quantum-border flex-shrink-0" />
          )}
        </React.Fragment>
      ))}
      <div className="ml-auto px-3 py-1.5 flex items-center gap-1.5">
        <motion.div
          animate={{ opacity: [1, 0.3, 1] }}
          transition={{ duration: 0.8, repeat: Infinity }}
          className="w-1.5 h-1.5 rounded-full bg-quantum-neon"
        />
        <span className="text-xs font-mono text-quantum-neon">COMPUTING</span>
      </div>
    </motion.div>
  );
}
