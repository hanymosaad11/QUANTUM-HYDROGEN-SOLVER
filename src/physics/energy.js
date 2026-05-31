/**
 * Hydrogen Atom Energy Levels
 * E_n = -13.6 eV / n²
 * Based on exact solution of Schrödinger equation for hydrogen
 */

import { RYDBERG_ENERGY_EV, EV_TO_JOULE, PLANCK_H, SPEED_OF_LIGHT, M_TO_NM } from './constants.js';

/**
 * Compute energy of hydrogen level n in eV
 * E_n = -R_H / n² where R_H = 13.6057 eV
 * @param {number} n - Principal quantum number (1, 2, 3, ...)
 * @returns {number} Energy in eV (negative, bound state)
 */
export function energyLevel(n) {
  if (n < 1 || !Number.isInteger(n)) throw new Error(`Invalid principal quantum number: ${n}`);
  return -RYDBERG_ENERGY_EV / (n * n);
}

/**
 * Energy in Joules
 * @param {number} n
 * @returns {number} Energy in Joules
 */
export function energyLevelJoules(n) {
  return energyLevel(n) * EV_TO_JOULE;
}

/**
 * Transition energy between levels n2 → n1 (emission: n2 > n1)
 * ΔE = E_n1 - E_n2 = 13.6 * (1/n1² - 1/n2²) eV
 * @param {number} n1 - Lower level
 * @param {number} n2 - Upper level
 * @returns {number} Photon energy in eV (positive for emission)
 */
export function transitionEnergy(n1, n2) {
  if (n2 <= n1) throw new Error('n2 must be greater than n1 for emission');
  return energyLevel(n1) - energyLevel(n2);
}

/**
 * Transition energy in Joules
 */
export function transitionEnergyJoules(n1, n2) {
  return transitionEnergy(n1, n2) * EV_TO_JOULE;
}

/**
 * Photon frequency from transition
 * E = h*f → f = E/h
 * @param {number} n1
 * @param {number} n2
 * @returns {number} Frequency in Hz
 */
export function transitionFrequency(n1, n2) {
  return transitionEnergyJoules(n1, n2) / PLANCK_H;
}

/**
 * Photon wavelength from transition
 * λ = c/f = h*c/E
 * @param {number} n1
 * @param {number} n2
 * @returns {number} Wavelength in nm
 */
export function transitionWavelength(n1, n2) {
  const f = transitionFrequency(n1, n2);
  return (SPEED_OF_LIGHT / f) * M_TO_NM;
}

/**
 * Generate all energy levels from n=1 to n=nMax
 * @param {number} nMax
 * @returns {Array<{n, energy, energyJ}>}
 */
export function generateEnergyLevels(nMax = 7) {
  return Array.from({ length: nMax }, (_, i) => {
    const n = i + 1;
    return {
      n,
      energy: energyLevel(n),
      energyJ: energyLevelJoules(n),
      label: `n = ${n}`,
    };
  });
}

/**
 * Generate all possible transitions up to nMax
 * @param {number} nMax
 * @returns {Array<{n1, n2, energy, wavelength, frequency}>}
 */
export function generateAllTransitions(nMax = 7) {
  const transitions = [];
  for (let n1 = 1; n1 < nMax; n1++) {
    for (let n2 = n1 + 1; n2 <= nMax; n2++) {
      const energy = transitionEnergy(n1, n2);
      const wavelength = transitionWavelength(n1, n2);
      const frequency = transitionFrequency(n1, n2);
      transitions.push({ n1, n2, energy, wavelength, frequency });
    }
  }
  return transitions;
}

/**
 * Ionization energy from level n (energy to remove electron)
 * @param {number} n
 * @returns {number} Ionization energy in eV (positive)
 */
export function ionizationEnergy(n) {
  return Math.abs(energyLevel(n));
}

/**
 * Orbital radius (expectation value ⟨r⟩ for circular orbit approximation)
 * ⟨r⟩_n = n² * a₀ (for l = n-1, Bohr model)
 * @param {number} n
 * @returns {number} Radius in Bohr radii
 */
export function orbitalRadius(n) {
  return n * n;
}

export default {
  energyLevel,
  energyLevelJoules,
  transitionEnergy,
  transitionEnergyJoules,
  transitionFrequency,
  transitionWavelength,
  generateEnergyLevels,
  generateAllTransitions,
  ionizationEnergy,
  orbitalRadius,
};
