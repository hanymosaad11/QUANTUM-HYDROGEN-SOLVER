/**
 * ControlPanel - Quantum number controls and visualization mode selector
 */

import React from 'react';
import { motion } from 'framer-motion';
import { FiSliders, FiZap, FiEye, FiActivity } from 'react-icons/fi';
import { VISUALIZATION_MODES } from '../hooks/useQuantumState.js';

function QuantumSlider({ label, value, min, max, step = 1, onChange, unit = '', color = '#00d4ff' }) {
  return (
    <div className="mb-3">
      <div className="flex justify-between items-center mb-1">
        <span className="text-xs font-mono text-slate-400">{label}</span>
        <span className="text-xs font-mono px-2 py-0.5 rounded" style={{ color, background: color + '22', border: `1px solid ${color}44` }}>
          {typeof value === 'number' && !Number.isInteger(value) ? value.toFixed(3) : value}{unit}
        </span>
      </div>
      <div className="relative">
        <input
          type="range"
          min={min}
          max={max}
          step={step}
          value={value}
          onChange={(e) => onChange(e.target.value)}
          className="w-full h-1.5 rounded-full appearance-none cursor-pointer"
          style={{
            background: `linear-gradient(to right, ${color} 0%, ${color} ${((value - min) / (max - min)) * 100}%, #1a2a4a ${((value - min) / (max - min)) * 100}%, #1a2a4a 100%)`,
          }}
        />
      </div>
    </div>
  );
}

function SectionHeader({ icon: Icon, title }) {
  return (
    <div className="flex items-center gap-2 mb-3 pb-2 border-b border-quantum-border">
      <Icon className="text-quantum-accent" size={14} />
      <span className="text-xs font-display font-semibold text-quantum-accent tracking-wider uppercase">
        {title}
      </span>
    </div>
  );
}

const MODE_BUTTONS = [
  { mode: VISUALIZATION_MODES.ORBITAL_3D, label: '3D Orbital', icon: '⚛' },
  { mode: VISUALIZATION_MODES.WAVE_FUNCTION, label: 'Wave Fn', icon: '∿' },
  { mode: VISUALIZATION_MODES.PROBABILITY_DENSITY, label: 'Probability', icon: '◉' },
  { mode: VISUALIZATION_MODES.SPECTRUM, label: 'Spectrum', icon: '🌈' },
  { mode: VISUALIZATION_MODES.ENERGY_LEVELS, label: 'Energy', icon: '⚡' },
];

export default function ControlPanel({
  state,
  setN, setL, setM,
  setR, setTheta, setPhi,
  setVisualizationMode,
  setTransitionN1, setTransitionN2,
  setCloudDensity, setIsoValue,
  derivedValues,
}) {
  const { n, l, m, r, theta, phi, visualizationMode, transitionN1, transitionN2, cloudDensity, isoValue } = state;
  const { energy, orbitalLabel, degeneracy } = derivedValues;

  return (
    <motion.div
      initial={{ x: -20, opacity: 0 }}
      animate={{ x: 0, opacity: 1 }}
      transition={{ duration: 0.5 }}
      className="flex flex-col gap-3 h-full overflow-y-auto pr-1"
      style={{ scrollbarWidth: 'thin', scrollbarColor: '#0d2a6e transparent' }}
    >
      {/* Visualization Mode */}
      <div className="glass-panel p-3">
        <SectionHeader icon={FiEye} title="View Mode" />
        <div className="grid grid-cols-1 gap-1.5">
          {MODE_BUTTONS.map(({ mode, label, icon }) => (
            <button
              key={mode}
              onClick={() => setVisualizationMode(mode)}
              className={`flex items-center gap-2 px-3 py-2 rounded text-xs font-mono transition-all duration-200 ${
                visualizationMode === mode
                  ? 'bg-quantum-accent/20 border border-quantum-accent text-quantum-accent shadow-neon-blue'
                  : 'bg-quantum-panel border border-quantum-border text-slate-400 hover:border-quantum-accent/50 hover:text-slate-300'
              }`}
            >
              <span>{icon}</span>
              <span>{label}</span>
            </button>
          ))}
        </div>
      </div>

      {/* Quantum Numbers */}
      <div className="glass-panel p-3">
        <SectionHeader icon={FiSliders} title="Quantum Numbers" />

        <QuantumSlider
          label="n — Principal"
          value={n}
          min={1} max={7}
          onChange={setN}
          color="#00d4ff"
        />
        <QuantumSlider
          label="l — Azimuthal"
          value={l}
          min={0} max={n - 1}
          onChange={setL}
          color="#ff6600"
        />
        <QuantumSlider
          label="m — Magnetic"
          value={m}
          min={-l} max={l}
          onChange={setM}
          color="#39ff14"
        />

        {/* Orbital info */}
        <div className="mt-3 p-2 rounded bg-quantum-dark border border-quantum-border">
          <div className="grid grid-cols-2 gap-1 text-xs font-mono">
            <div className="text-slate-500">Orbital:</div>
            <div className="text-quantum-accent font-bold">{orbitalLabel}</div>
            <div className="text-slate-500">Energy:</div>
            <div className="text-quantum-energy">{energy.toFixed(4)} eV</div>
            <div className="text-slate-500">Degeneracy:</div>
            <div className="text-quantum-neon">{degeneracy}</div>
          </div>
        </div>
      </div>

      {/* Spatial Coordinates */}
      <div className="glass-panel p-3">
        <SectionHeader icon={FiActivity} title="Coordinates" />
        <QuantumSlider
          label="r (Bohr radii)"
          value={r}
          min={0.1} max={30}
          step={0.1}
          onChange={setR}
          color="#00d4ff"
          unit=" a₀"
        />
        <QuantumSlider
          label="θ (polar)"
          value={theta}
          min={0} max={Math.PI}
          step={0.01}
          onChange={setTheta}
          color="#ff00ff"
          unit=" rad"
        />
        <QuantumSlider
          label="φ (azimuthal)"
          value={phi}
          min={0} max={2 * Math.PI}
          step={0.01}
          onChange={setPhi}
          color="#ffaa00"
          unit=" rad"
        />
      </div>

      {/* Transition Controls */}
      <div className="glass-panel p-3">
        <SectionHeader icon={FiZap} title="Transitions" />
        <QuantumSlider
          label="n₁ (lower level)"
          value={transitionN1}
          min={1} max={6}
          onChange={setTransitionN1}
          color="#ffaa00"
        />
        <QuantumSlider
          label="n₂ (upper level)"
          value={transitionN2}
          min={transitionN1 + 1} max={7}
          onChange={setTransitionN2}
          color="#ff6600"
        />
        {derivedValues.transitionWavelength && (
          <div className="mt-2 p-2 rounded bg-quantum-dark border border-quantum-border text-xs font-mono">
            <div className="flex justify-between">
              <span className="text-slate-500">λ =</span>
              <span className="text-quantum-energy font-bold">
                {derivedValues.transitionWavelength.toFixed(2)} nm
              </span>
            </div>
          </div>
        )}
      </div>

      {/* Render Settings */}
      <div className="glass-panel p-3">
        <SectionHeader icon={FiEye} title="Render" />
        <QuantumSlider
          label="Cloud Points"
          value={cloudDensity}
          min={1000} max={12000}
          step={500}
          onChange={setCloudDensity}
          color="#9b59b6"
        />
        <QuantumSlider
          label="Iso Value"
          value={isoValue}
          min={0.01} max={0.3}
          step={0.01}
          onChange={setIsoValue}
          color="#1abc9c"
        />
      </div>
    </motion.div>
  );
}
