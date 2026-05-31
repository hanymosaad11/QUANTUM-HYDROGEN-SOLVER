/**
 * Electron Transitions Module
 * Handles quantum transitions, selection rules, and transition probabilities
 */

import { transitionEnergy, transitionWavelength, transitionFrequency } from './energy.js';
import { wavelengthToColor, wavelengthToHex } from './rydberg.js';
import { PLANCK_H, SPEED_OF_LIGHT, M_TO_NM } from './constants.js';

/**
 * Electric dipole selection rules for hydrogen
 * Allowed: Δl = ±1, Δm = 0, ±1
 * @param {number} l1 - initial l
 * @param {number} m1 - initial m
 * @param {number} l2 - final l
 * @param {number} m2 - final m
 * @returns {boolean}
 */
export function isAllowedTransition(l1, m1, l2, m2) {
  const deltaL = Math.abs(l2 - l1);
  const deltaM = Math.abs(m2 - m1);
  return deltaL === 1 && deltaM <= 1;
}

/**
 * Spectral series name for transition n2 → n1
 * @param {number} n1
 * @returns {string}
 */
export function getSeriesName(n1) {
  const series = {
    1: 'Lyman',
    2: 'Balmer',
    3: 'Paschen',
    4: 'Brackett',
    5: 'Pfund',
    6: 'Humphreys',
  };
  return series[n1] || `Series n₁=${n1}`;
}

/**
 * Get spectral region for wavelength
 * @param {number} wavelength - nm
 * @returns {string}
 */
export function getSpectralRegion(wavelength) {
  if (wavelength < 10) return 'X-ray';
  if (wavelength < 200) return 'Far UV';
  if (wavelength < 380) return 'Near UV';
  if (wavelength < 750) return 'Visible';
  if (wavelength < 2500) return 'Near IR';
  if (wavelength < 25000) return 'Mid IR';
  return 'Far IR';
}

/**
 * Generate complete transition data for n2 → n1
 * @param {number} n1 - lower level
 * @param {number} n2 - upper level
 * @returns {Object} Full transition data
 */
export function computeTransition(n1, n2) {
  if (n2 <= n1) return null;

  const energy = transitionEnergy(n1, n2);
  const wavelength = transitionWavelength(n1, n2);
  const frequency = transitionFrequency(n1, n2);
  const color = wavelengthToColor(wavelength);
  const hex = wavelengthToHex(wavelength);
  const series = getSeriesName(n1);
  const region = getSpectralRegion(wavelength);

  return {
    n1, n2,
    energy,
    wavelength,
    frequency,
    color,
    hex,
    series,
    region,
    label: `${n2} → ${n1}`,
    seriesLabel: `${series} series`,
  };
}

/**
 * Generate all transitions for a given series (fixed n1)
 * @param {number} n1 - lower level (series)
 * @param {number} nMax - maximum upper level
 * @returns {Array}
 */
export function generateSeriesTransitions(n1, nMax = 8) {
  const transitions = [];
  for (let n2 = n1 + 1; n2 <= nMax; n2++) {
    const t = computeTransition(n1, n2);
    if (t) transitions.push(t);
  }
  return transitions;
}

/**
 * Generate all hydrogen transitions up to nMax
 * @param {number} nMax
 * @returns {Array}
 */
export function generateAllHydrogenTransitions(nMax = 7) {
  const transitions = [];
  for (let n1 = 1; n1 < nMax; n1++) {
    for (let n2 = n1 + 1; n2 <= nMax; n2++) {
      const t = computeTransition(n1, n2);
      if (t) transitions.push(t);
    }
  }
  return transitions.sort((a, b) => a.wavelength - b.wavelength);
}

/**
 * Einstein A coefficient (spontaneous emission rate) approximation
 * A_21 ∝ ω³ |⟨1|r|2⟩|² (simplified)
 * @param {number} n1
 * @param {number} n2
 * @returns {number} Relative transition probability
 */
export function transitionProbability(n1, n2) {
  const omega = 2 * Math.PI * transitionFrequency(n1, n2);
  // Simplified: A ∝ ω³ / n³ (approximate scaling)
  return Math.pow(omega, 3) / Math.pow(n2, 3);
}

/**
 * Lifetime of excited state (approximate)
 * τ ≈ 1 / Σ A_n2→n1
 * @param {number} n2 - excited state
 * @returns {number} Lifetime in seconds (approximate)
 */
export function excitedStateLifetime(n2) {
  // Approximate: τ ∝ n⁵ (scaling from hydrogen 2p lifetime ~1.6ns)
  const tau_2p = 1.596e-9; // 2p lifetime in seconds
  return tau_2p * Math.pow(n2, 5) / 32;
}

export default {
  isAllowedTransition,
  getSeriesName,
  getSpectralRegion,
  computeTransition,
  generateSeriesTransitions,
  generateAllHydrogenTransitions,
  transitionProbability,
  excitedStateLifetime,
};
