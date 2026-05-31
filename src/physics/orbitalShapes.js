/**
 * Orbital Shape Generation
 * Generates 3D geometry data for s, p, d orbital visualizations
 * driven by actual probability density computations
 */

import { probabilityDensity } from './probability.js';
import { sphericalHarmonic } from './waveFunction.js';

/**
 * Orbital type descriptor
 */
export const ORBITAL_TYPES = {
  '1s': { n: 1, l: 0, m: 0, name: '1s', shape: 'sphere', color: '#00d4ff' },
  '2s': { n: 2, l: 0, m: 0, name: '2s', shape: 'sphere', color: '#00aaff' },
  '2p0': { n: 2, l: 1, m: 0, name: '2p_z', shape: 'dumbbell', color: '#ff6600' },
  '2p1': { n: 2, l: 1, m: 1, name: '2p_x', shape: 'dumbbell', color: '#ff8800' },
  '2pm1': { n: 2, l: 1, m: -1, name: '2p_y', shape: 'dumbbell', color: '#ffaa00' },
  '3s': { n: 3, l: 0, m: 0, name: '3s', shape: 'sphere', color: '#00ffaa' },
  '3p0': { n: 3, l: 1, m: 0, name: '3p_z', shape: 'dumbbell', color: '#ff4444' },
  '3d0': { n: 3, l: 2, m: 0, name: '3d_z²', shape: 'clover', color: '#ff00ff' },
  '3d2': { n: 3, l: 2, m: 2, name: '3d_x²-y²', shape: 'clover', color: '#cc00ff' },
};

/**
 * Generate isosurface points for orbital visualization
 * Samples |Ψ|² on a 3D grid and returns points above threshold
 * @param {number} n
 * @param {number} l
 * @param {number} m
 * @param {number} resolution - grid resolution per axis
 * @param {number} isoValue - fraction of max density for isosurface (0-1)
 * @returns {{positions: Float32Array, normals: Float32Array, count: number}}
 */
export function generateOrbitalPoints(n, l, m, resolution = 40, isoValue = 0.05) {
  const extent = Math.max(12, 4 * n * n);
  const step = (2 * extent) / resolution;

  // First pass: find max density
  let maxDensity = 0;
  for (let ix = 0; ix < resolution; ix++) {
    for (let iy = 0; iy < resolution; iy++) {
      for (let iz = 0; iz < resolution; iz++) {
        const x = -extent + ix * step;
        const y = -extent + iy * step;
        const z = -extent + iz * step;
        const r = Math.sqrt(x * x + y * y + z * z);
        if (r < 0.01) continue;
        const theta = Math.acos(Math.max(-1, Math.min(1, z / r)));
        const phi = Math.atan2(y, x);
        const rho = probabilityDensity(n, l, m, r, theta, phi);
        if (rho > maxDensity) maxDensity = rho;
      }
    }
  }

  const threshold = maxDensity * isoValue;
  const positions = [];

  // Second pass: collect points above threshold
  for (let ix = 0; ix < resolution; ix++) {
    for (let iy = 0; iy < resolution; iy++) {
      for (let iz = 0; iz < resolution; iz++) {
        const x = -extent + ix * step;
        const y = -extent + iy * step;
        const z = -extent + iz * step;
        const r = Math.sqrt(x * x + y * y + z * z);
        if (r < 0.01) continue;
        const theta = Math.acos(Math.max(-1, Math.min(1, z / r)));
        const phi = Math.atan2(y, x);
        const rho = probabilityDensity(n, l, m, r, theta, phi);

        if (rho >= threshold) {
          positions.push(x, y, z, rho / maxDensity);
        }
      }
    }
  }

  return {
    positions: new Float32Array(positions),
    count: positions.length / 4,
    maxDensity,
    threshold,
    extent,
  };
}

/**
 * Generate angular shape of orbital (polar plot data)
 * Returns points on unit sphere weighted by |Y_lm|²
 * @param {number} l
 * @param {number} m
 * @param {number} thetaSteps
 * @param {number} phiSteps
 * @returns {Float32Array} [x,y,z, intensity, ...]
 */
export function generateAngularShape(l, m, thetaSteps = 60, phiSteps = 60) {
  const points = [];

  for (let it = 0; it <= thetaSteps; it++) {
    for (let ip = 0; ip <= phiSteps; ip++) {
      const theta = (it / thetaSteps) * Math.PI;
      const phi = (ip / phiSteps) * 2 * Math.PI;

      const Y = sphericalHarmonic(l, m, theta, phi);
      const r = Y * Y; // |Y_lm|² as radius

      const x = r * Math.sin(theta) * Math.cos(phi);
      const y = r * Math.sin(theta) * Math.sin(phi);
      const z = r * Math.cos(theta);

      points.push(x, y, z, r);
    }
  }

  return new Float32Array(points);
}

/**
 * Get orbital description
 * @param {number} l
 * @returns {string}
 */
export function getOrbitalType(l) {
  return ['s', 'p', 'd', 'f', 'g'][l] || `l=${l}`;
}

/**
 * Get orbital color based on quantum numbers
 * @param {number} n
 * @param {number} l
 * @returns {string} hex color
 */
export function getOrbitalColor(n, l) {
  const colors = [
    ['#00d4ff', '#0099ff', '#0066ff', '#0033ff'],
    ['#ff6600', '#ff8800', '#ffaa00', '#ffcc00'],
    ['#ff00ff', '#cc00ff', '#9900ff', '#6600ff'],
    ['#00ff88', '#00ffaa', '#00ffcc', '#00ffee'],
  ];
  return colors[l % colors.length]?.[n % 4] || '#ffffff';
}

/**
 * Quantum number validation
 * @param {number} n
 * @param {number} l
 * @param {number} m
 * @returns {boolean}
 */
export function validateQuantumNumbers(n, l, m) {
  return (
    Number.isInteger(n) && n >= 1 &&
    Number.isInteger(l) && l >= 0 && l < n &&
    Number.isInteger(m) && Math.abs(m) <= l
  );
}

/**
 * Get all valid (l, m) combinations for given n
 * @param {number} n
 * @returns {Array<{l, m, label}>}
 */
export function getValidStates(n) {
  const states = [];
  for (let l = 0; l < n; l++) {
    for (let m = -l; m <= l; m++) {
      states.push({
        l, m,
        label: `${n}${getOrbitalType(l)} (m=${m})`,
      });
    }
  }
  return states;
}

export default {
  ORBITAL_TYPES,
  generateOrbitalPoints,
  generateAngularShape,
  getOrbitalType,
  getOrbitalColor,
  validateQuantumNumbers,
  getValidStates,
};
