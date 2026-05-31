/**
 * VisualizationPanel - Main content area switching between visualization modes
 */

import React, { Suspense, lazy } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { VISUALIZATION_MODES } from '../hooks/useQuantumState.js';
import { WaveFunctionChart, ProbabilityDensityChart, RadialProbabilityChart } from '../charts/WaveFunctionChart.jsx';
import { EmissionLinesChart, ContinuousSpectrumBar } from '../charts/SpectrumChart.jsx';
import EnergyLevelDiagram from '../charts/EnergyLevelDiagram.jsx';

const OrbitalScene = lazy(() => import('../three/OrbitalScene.jsx'));

function LoadingSpinner() {
  return (
    <div className="flex flex-col items-center justify-center h-full gap-4">
      <motion.div
        animate={{ rotate: 360 }}
        transition={{ duration: 1.5, repeat: Infinity, ease: 'linear' }}
        className="text-5xl"
      >
        ⚛
      </motion.div>
      <div className="text-quantum-accent font-mono text-sm">
        Initializing Quantum Engine...
      </div>
      <div className="flex gap-1">
        {[0, 1, 2].map(i => (
          <motion.div
            key={i}
            animate={{ opacity: [0.3, 1, 0.3] }}
            transition={{ duration: 1, repeat: Infinity, delay: i * 0.3 }}
            className="w-2 h-2 rounded-full bg-quantum-accent"
          />
        ))}
      </div>
    </div>
  );
}

function PanelTitle({ title, subtitle }) {
  return (
    <div className="flex items-center justify-between mb-3 pb-2 border-b border-quantum-border">
      <div>
        <h2 className="font-display text-sm font-semibold text-quantum-accent tracking-wider">{title}</h2>
        {subtitle && <p className="text-xs font-mono text-slate-500 mt-0.5">{subtitle}</p>}
      </div>
      <motion.div
        animate={{ opacity: [0.5, 1, 0.5] }}
        transition={{ duration: 2, repeat: Infinity }}
        className="w-2 h-2 rounded-full bg-quantum-accent"
      />
    </div>
  );
}

export default function VisualizationPanel({
  mode,
  n, l, m,
  radialChartData,
  probabilityChartData,
  allTransitions,
  transitionN1, transitionN2,
  cloudDensity,
  showCloud,
}) {
  return (
    <div className="h-full flex flex-col">
      <AnimatePresence mode="wait">
        <motion.div
          key={mode}
          initial={{ opacity: 0, y: 10 }}
          animate={{ opacity: 1, y: 0 }}
          exit={{ opacity: 0, y: -10 }}
          transition={{ duration: 0.3 }}
          className="flex-1 flex flex-col"
        >
          {/* 3D Orbital */}
          {mode === VISUALIZATION_MODES.ORBITAL_3D && (
            <div className="flex-1 flex flex-col">
              <PanelTitle
                title="3D Quantum Orbital"
                subtitle={`Ψ_{${n},${l},${m}} — Probability density cloud`}
              />
              <div className="flex-1 rounded-lg overflow-hidden border border-quantum-border"
                style={{ minHeight: '400px', background: 'radial-gradient(ellipse at center, #020c2e 0%, #010510 100%)' }}>
                <Suspense fallback={<LoadingSpinner />}>
                  <OrbitalScene n={n} l={l} m={m} numPoints={cloudDensity} showCloud={showCloud} />
                </Suspense>
              </div>
              <div className="mt-2 flex gap-2 text-xs font-mono text-slate-500">
                <span className="flex items-center gap-1">
                  <span className="w-2 h-2 rounded-full bg-red-500 inline-block" /> Nucleus
                </span>
                <span className="flex items-center gap-1">
                  <span className="w-2 h-2 rounded-full bg-cyan-400 inline-block" /> Electron cloud
                </span>
                <span className="ml-auto">Drag to rotate · Scroll to zoom</span>
              </div>
            </div>
          )}

          {/* Wave Function */}
          {mode === VISUALIZATION_MODES.WAVE_FUNCTION && (
            <div className="flex-1 flex flex-col gap-4">
              <PanelTitle
                title="Radial Wave Function"
                subtitle={`Ψ_{${n},${l},${m}}(r) — Cross-section at θ=π/2, φ=0`}
              />
              <div className="glass-panel p-3">
                <WaveFunctionChart chartData={radialChartData.psi} n={n} l={l} m={m} />
              </div>
              <div className="glass-panel p-3">
                <ProbabilityDensityChart chartData={radialChartData.psi2} n={n} l={l} />
              </div>
            </div>
          )}

          {/* Probability Density */}
          {mode === VISUALIZATION_MODES.PROBABILITY_DENSITY && (
            <div className="flex-1 flex flex-col gap-4">
              <PanelTitle
                title="Radial Probability Distribution"
                subtitle={`P(r) = r²|R_{${n},${l}}(r)|² — Probability of finding electron at radius r`}
              />
              <div className="glass-panel p-3">
                <RadialProbabilityChart chartData={probabilityChartData} n={n} l={l} />
              </div>
              <div className="glass-panel p-3">
                <ProbabilityDensityChart chartData={radialChartData.psi2} n={n} l={l} />
              </div>
            </div>
          )}

          {/* Spectrum */}
          {mode === VISUALIZATION_MODES.SPECTRUM && (
            <div className="flex-1 flex flex-col gap-4">
              <PanelTitle
                title="Hydrogen Emission Spectrum"
                subtitle="1/λ = R_H(1/n₁² - 1/n₂²) — Rydberg formula"
              />
              <div className="glass-panel p-3">
                <div className="mb-2 text-xs font-mono text-slate-500">Spectral Lines (200–800 nm)</div>
                <ContinuousSpectrumBar transitions={allTransitions} />
              </div>
              <div className="glass-panel p-3">
                <EmissionLinesChart
                  nMax={7}
                  highlightN1={transitionN1}
                  highlightN2={transitionN2}
                />
              </div>
            </div>
          )}

          {/* Energy Levels */}
          {mode === VISUALIZATION_MODES.ENERGY_LEVELS && (
            <div className="flex-1 flex flex-col gap-4">
              <PanelTitle
                title="Energy Level Diagram"
                subtitle={`E_n = -13.606/n² eV — Click a level to select`}
              />
              <div className="flex gap-4">
                <div className="glass-panel p-3 flex-1">
                  <EnergyLevelDiagram
                    n={n}
                    transitionN1={transitionN1}
                    transitionN2={transitionN2}
                  />
                </div>
                <div className="glass-panel p-3 flex-1">
                  <div className="text-xs font-mono text-slate-400 mb-3">Transition Table</div>
                  <div className="overflow-y-auto" style={{ maxHeight: '320px' }}>
                    <table className="w-full text-xs font-mono">
                      <thead>
                        <tr className="text-slate-500 border-b border-quantum-border">
                          <th className="text-left pb-1">n₂→n₁</th>
                          <th className="text-right pb-1">λ (nm)</th>
                          <th className="text-right pb-1">E (eV)</th>
                          <th className="text-right pb-1">Series</th>
                        </tr>
                      </thead>
                      <tbody>
                        {allTransitions?.filter(t => t.wavelength < 2500).map((t, i) => (
                          <tr
                            key={i}
                            className={`border-b border-quantum-border/30 ${
                              t.n1 === transitionN1 && t.n2 === transitionN2
                                ? 'bg-quantum-accent/10'
                                : 'hover:bg-quantum-panel/50'
                            }`}
                          >
                            <td className="py-1 text-slate-300">{t.n2}→{t.n1}</td>
                            <td className="py-1 text-right" style={{ color: t.hex }}>
                              {t.wavelength.toFixed(1)}
                            </td>
                            <td className="py-1 text-right text-quantum-energy">
                              {t.energy.toFixed(3)}
                            </td>
                            <td className="py-1 text-right text-slate-500">{t.series}</td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>
                </div>
              </div>
            </div>
          )}
        </motion.div>
      </AnimatePresence>
    </div>
  );
}
