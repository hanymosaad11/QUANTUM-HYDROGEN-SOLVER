/**
 * PhysicsReadout - Real-time physics values display panel
 */

import React from 'react';
import { motion } from 'framer-motion';

function ReadoutRow({ label, value, unit, color = '#94a3b8', highlight = false }) {
  return (
    <motion.div
      layout
      className={`flex justify-between items-center py-1.5 px-2 rounded text-xs font-mono ${
        highlight ? 'bg-quantum-accent/10 border border-quantum-accent/30' : ''
      }`}
    >
      <span className="text-slate-500">{label}</span>
      <span style={{ color }} className="font-semibold tabular-nums">
        {value} <span className="text-slate-600 font-normal">{unit}</span>
      </span>
    </motion.div>
  );
}

function Section({ title, children }) {
  return (
    <div className="mb-3">
      <div className="text-xs font-display text-slate-600 uppercase tracking-widest mb-1 px-1">
        {title}
      </div>
      <div className="border border-quantum-border rounded bg-quantum-dark/50 divide-y divide-quantum-border/30">
        {children}
      </div>
    </div>
  );
}

export default function PhysicsReadout({
  n, l, m, r, theta, phi,
  psiValue, rhoValue,
  currentEnergy,
  rMostProbable, rExpected,
  transitionN1, transitionN2,
  allTransitions,
}) {
  const currentTransition = allTransitions?.find(
    t => t.n1 === transitionN1 && t.n2 === transitionN2
  );

  const formatSci = (v, digits = 4) => {
    if (v === 0) return '0';
    if (Math.abs(v) < 0.001 || Math.abs(v) > 9999) return v.toExponential(digits);
    return v.toFixed(digits);
  };

  return (
    <motion.div
      initial={{ x: 20, opacity: 0 }}
      animate={{ x: 0, opacity: 1 }}
      transition={{ duration: 0.5 }}
      className="flex flex-col gap-2 h-full overflow-y-auto pr-1"
      style={{ scrollbarWidth: 'thin', scrollbarColor: '#0d2a6e transparent' }}
    >
      <Section title="Quantum State">
        <ReadoutRow label="n (principal)" value={n} color="#00d4ff" highlight />
        <ReadoutRow label="l (azimuthal)" value={l} color="#ff6600" />
        <ReadoutRow label="m (magnetic)" value={m} color="#39ff14" />
        <ReadoutRow label="Orbital" value={`${n}${['s','p','d','f','g'][l]}`} color="#00d4ff" />
        <ReadoutRow label="Degeneracy" value={2 * l + 1} color="#9b59b6" />
      </Section>

      <Section title="Energy">
        <ReadoutRow
          label="E_n"
          value={formatSci(currentEnergy)}
          unit="eV"
          color="#ffaa00"
          highlight
        />
        <ReadoutRow
          label="E_n"
          value={formatSci(currentEnergy * 1.602e-19)}
          unit="J"
          color="#ff8800"
        />
        <ReadoutRow
          label="-13.6/n²"
          value={formatSci(-13.6057 / (n * n))}
          unit="eV"
          color="#ff6600"
        />
      </Section>

      <Section title="Wave Function at (r,θ,φ)">
        <ReadoutRow label="r" value={r.toFixed(3)} unit="a₀" color="#00d4ff" />
        <ReadoutRow label="θ" value={theta.toFixed(4)} unit="rad" color="#ff00ff" />
        <ReadoutRow label="φ" value={phi.toFixed(4)} unit="rad" color="#ffaa00" />
        <ReadoutRow
          label="Ψ(r,θ,φ)"
          value={formatSci(psiValue)}
          unit="a₀^(-3/2)"
          color="#00d4ff"
          highlight
        />
        <ReadoutRow
          label="|Ψ|²"
          value={formatSci(rhoValue)}
          unit="a₀^(-3)"
          color="#39ff14"
          highlight
        />
      </Section>

      <Section title="Radial Properties">
        <ReadoutRow
          label="r_mp (most probable)"
          value={formatSci(rMostProbable, 3)}
          unit="a₀"
          color="#00d4ff"
        />
        <ReadoutRow
          label="⟨r⟩ (expected)"
          value={formatSci(rExpected, 3)}
          unit="a₀"
          color="#0099ff"
        />
        <ReadoutRow
          label="Bohr radius"
          value="0.529"
          unit="Å"
          color="#475569"
        />
      </Section>

      {currentTransition && (
        <Section title="Active Transition">
          <ReadoutRow
            label="Transition"
            value={`${transitionN2} → ${transitionN1}`}
            color="#ffaa00"
            highlight
          />
          <ReadoutRow
            label="λ (wavelength)"
            value={currentTransition.wavelength.toFixed(2)}
            unit="nm"
            color="#ffaa00"
          />
          <ReadoutRow
            label="ΔE"
            value={currentTransition.energy.toFixed(4)}
            unit="eV"
            color="#ff8800"
          />
          <ReadoutRow
            label="ν (frequency)"
            value={currentTransition.frequency.toExponential(3)}
            unit="Hz"
            color="#ff6600"
          />
          <ReadoutRow
            label="Series"
            value={currentTransition.series}
            color="#9b59b6"
          />
          <ReadoutRow
            label="Region"
            value={currentTransition.region}
            color="#1abc9c"
          />
        </Section>
      )}

      <Section title="Constants Used">
        <ReadoutRow label="a₀ (Bohr)" value="5.292×10⁻¹¹" unit="m" color="#334155" />
        <ReadoutRow label="R_H (Rydberg)" value="1.097×10⁷" unit="m⁻¹" color="#334155" />
        <ReadoutRow label="ℏ" value="1.055×10⁻³⁴" unit="J·s" color="#334155" />
        <ReadoutRow label="E_∞" value="13.606" unit="eV" color="#334155" />
      </Section>
    </motion.div>
  );
}
