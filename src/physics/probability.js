/**
 * Probability Density Calculations
 * |Ψ(r,θ,φ)|² - probability of finding electron at position (r,θ,φ)
 */

import { waveFunction, radialWaveFunction, sphericalHarmonic } from './waveFunction.js';

/**
 * Probability density at a point
 * ρ(r,θ,φ) = |Ψ_nlm(r,θ,φ)|²
 * @param {number} n
 * @param {number} l
 * @param {number} m
 * @param {number} r - Bohr radii
 * @param {number} theta
 * @param {number} phi
 * @returns {number}
 */
export function probabilityDensity(n, l, m, r, theta, phi) {
  const psi = waveFunction(n, l, m, r, theta, phi);
  return psi * psi;
}

/**
 * Generate 2D probability density map in the xz-plane (φ=0)
 * Returns a grid of |Ψ|² values for visualization
 * @param {number} n
 * @param {number} l
 * @param {number} m
 * @param {number} gridSize - number of points per axis
 * @param {number} extent - spatial extent in Bohr radii
 * @returns {{grid: Float32Array, max: number, extent}}
 */
export function probabilityDensityMap2D(n, l, m, gridSize = 100, extent = null) {
  const maxExtent = extent || Math.max(20, 5 * n * n);
  const grid = new Float32Array(gridSize * gridSize);
  let maxVal = 0;

  for (let ix = 0; ix < gridSize; ix++) {
    for (let iz = 0; iz < gridSize; iz++) {
      const x = (ix / (gridSize - 1) - 0.5) * 2 * maxExtent;
      const z = (iz / (gridSize - 1) - 0.5) * 2 * maxExtent;

      const r = Math.sqrt(x * x + z * z);
      const theta = r > 0 ? Math.acos(Math.max(-1, Math.min(1, z / r))) : 0;
      const phi = Math.atan2(0, x); // xz-plane: y=0

      const rho = probabilityDensity(n, l, m, r, theta, phi);
      grid[ix * gridSize + iz] = rho;
      if (rho > maxVal) maxVal = rho;
    }
  }

  return { grid, max: maxVal, extent: maxExtent, gridSize };
}

/**
 * Generate 3D probability density point cloud for Three.js
 * Uses Monte Carlo sampling weighted by |Ψ|²
 * @param {number} n
 * @param {number} l
 * @param {number} m
 * @param {number} numPoints - number of sample points
 * @returns {Float32Array} Flat array of [x,y,z, density, ...] positions
 */
export function probabilityCloud3D(n, l, m, numPoints = 8000) {
  const extent = Math.max(15, 4 * n * n);
  const positions = [];
  const densities = [];

  // First pass: compute max density for rejection sampling
  let maxDensity = 0;
  const samples = 2000;
  for (let i = 0; i < samples; i++) {
    const r = Math.random() * extent;
    const theta = Math.random() * Math.PI;
    const phi = Math.random() * 2 * Math.PI;
    const rho = probabilityDensity(n, l, m, r, theta, phi) * r * r * Math.sin(theta);
    if (rho > maxDensity) maxDensity = rho;
  }

  // Rejection sampling
  let accepted = 0;
  let attempts = 0;
  const maxAttempts = numPoints * 100;

  while (accepted < numPoints && attempts < maxAttempts) {
    attempts++;
    const r = Math.random() * extent;
    const theta = Math.random() * Math.PI;
    const phi = Math.random() * 2 * Math.PI;

    const rho = probabilityDensity(n, l, m, r, theta, phi) * r * r * Math.sin(theta);
    const acceptance = rho / (maxDensity * 1.1);

    if (Math.random() < acceptance) {
      // Convert to Cartesian
      const x = r * Math.sin(theta) * Math.cos(phi);
      const y = r * Math.sin(theta) * Math.sin(phi);
      const z = r * Math.cos(theta);

      positions.push(x, y, z);
      densities.push(rho / maxDensity);
      accepted++;
    }
  }

  return {
    positions: new Float32Array(positions),
    densities: new Float32Array(densities),
    count: accepted,
  };
}

/**
 * Compute radial probability distribution P(r) = r² |R_nl|²
 * Normalized so ∫P(r)dr = 1
 * @param {number} n
 * @param {number} l
 * @param {number} points
 * @returns {{r: number[], P: number[], normalized: number[]}}
 */
export function radialProbabilityDistribution(n, l, points = 300) {
  const rMax = Math.max(30, 6 * n * n);
  const dr = rMax / points;
  const rArr = [];
  const PArr = [];

  for (let i = 0; i <= points; i++) {
    const r = i * dr;
    const R = radialWaveFunction(n, l, r);
    const P = r * r * R * R;
    rArr.push(r);
    PArr.push(P);
  }

  // Numerical normalization check
  let integral = 0;
  for (let i = 0; i < PArr.length - 1; i++) {
    integral += 0.5 * (PArr[i] + PArr[i + 1]) * dr;
  }

  const normalized = PArr.map(p => (integral > 0 ? p / integral : p));

  return { r: rArr, P: PArr, normalized, integral };
}

/**
 * Angular probability distribution |Y_lm(θ,φ)|² at fixed r
 * @param {number} l
 * @param {number} m
 * @param {number} thetaPoints
 * @returns {{theta: number[], Y2: number[]}}
 */
export function angularProbabilityDistribution(l, m, thetaPoints = 180) {
  const theta = [];
  const Y2 = [];

  for (let i = 0; i <= thetaPoints; i++) {
    const t = (i / thetaPoints) * Math.PI;
    const Y = sphericalHarmonic(l, m, t, 0);
    theta.push(t);
    Y2.push(Y * Y);
  }

  return { theta, Y2 };
}

export default {
  probabilityDensity,
  probabilityDensityMap2D,
  probabilityCloud3D,
  radialProbabilityDistribution,
  angularProbabilityDistribution,
};
