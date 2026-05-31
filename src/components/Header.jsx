/**
 * Header - Application header with title and live status
 */

import React, { useState, useEffect } from 'react';
import { motion } from 'framer-motion';
import { FiActivity, FiCpu, FiZap } from 'react-icons/fi';

function LiveIndicator() {
  const [tick, setTick] = useState(0);

  useEffect(() => {
    const id = setInterval(() => setTick(t => t + 1), 1000);
    return () => clearInterval(id);
  }, []);

  return (
    <div className="flex items-center gap-1.5">
      <motion.div
        animate={{ opacity: [1, 0.2, 1] }}
        transition={{ duration: 1, repeat: Infinity }}
        className="w-2 h-2 rounded-full bg-quantum-neon"
      />
      <span className="text-xs font-mono text-quantum-neon">LIVE</span>
    </div>
  );
}

export default function Header({ n, l, m, energy }) {
  return (
    <motion.header
      initial={{ y: -20, opacity: 0 }}
      animate={{ y: 0, opacity: 1 }}
      transition={{ duration: 0.6 }}
      className="flex items-center justify-between px-6 py-3 border-b border-quantum-border"
      style={{
        background: 'linear-gradient(90deg, rgba(2,8,24,0.98) 0%, rgba(5,15,46,0.95) 50%, rgba(2,8,24,0.98) 100%)',
        backdropFilter: 'blur(20px)',
      }}
    >
      {/* Logo + Title */}
      <div className="flex items-center gap-4">
        <motion.div
          animate={{ rotate: 360 }}
          transition={{ duration: 20, repeat: Infinity, ease: 'linear' }}
          className="text-2xl"
        >
          ⚛
        </motion.div>
        <div>
          <h1 className="font-display font-bold text-lg tracking-widest text-quantum-accent"
            style={{ textShadow: '0 0 20px rgba(0,212,255,0.5)' }}>
            QUANTUM HYDROGEN SOLVER
          </h1>
          <p className="text-xs font-mono text-slate-500 tracking-wider">
            Real-time Schrödinger Equation Solver · Hydrogen Atom Simulator
          </p>
        </div>
      </div>

      {/* Center: Current State */}
      <div className="hidden md:flex items-center gap-6">
        <div className="flex items-center gap-3 px-4 py-2 rounded border border-quantum-border bg-quantum-panel/50">
          <div className="text-center">
            <div className="text-xs text-slate-500 font-mono">STATE</div>
            <div className="text-sm font-display font-bold text-quantum-accent">
              |{n},{l},{m}⟩
            </div>
          </div>
          <div className="w-px h-8 bg-quantum-border" />
          <div className="text-center">
            <div className="text-xs text-slate-500 font-mono">ENERGY</div>
            <div className="text-sm font-mono font-bold text-quantum-energy">
              {energy?.toFixed(4)} eV
            </div>
          </div>
          <div className="w-px h-8 bg-quantum-border" />
          <div className="text-center">
            <div className="text-xs text-slate-500 font-mono">ORBITAL</div>
            <div className="text-sm font-mono font-bold text-quantum-neon">
              {n}{['s','p','d','f','g'][l]}
            </div>
          </div>
        </div>
      </div>

      {/* Right: Status */}
      <div className="flex items-center gap-4">
        <div className="hidden sm:flex items-center gap-2 text-xs font-mono text-slate-500">
          <FiCpu size={12} className="text-quantum-accent" />
          <span>Schrödinger Engine</span>
        </div>
        <div className="hidden sm:flex items-center gap-2 text-xs font-mono text-slate-500">
          <FiActivity size={12} className="text-quantum-neon" />
          <span>Real-time</span>
        </div>
        <LiveIndicator />
      </div>
    </motion.header>
  );
}
