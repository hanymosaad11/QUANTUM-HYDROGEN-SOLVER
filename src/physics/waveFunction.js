/**
 * Hydrogen Atom Wave Functions
 * Ψ(r,θ,φ) = R_nl(r) * Y_lm(θ,φ)
 *
 * Exact analytical solutions to the Schrödinger equation for hydrogen.
 * Radial functions use associated Laguerre polynomials.
 * Angular functions use real spherical harmonics.
 */

import { BOHR_RADIUS } from './constants.js';

// ─── Associated Laguerre Polynomials ────────────────────────────────────────

/**
 * Generalized Laguerre polynomial L_n^α(x)
 * Computed via recurrence relation for numerical stability
 * @param {number} n - degree
 * @param {number} alpha - order
 * @param {number} x - argument
 * @returns {number}
 */
export function laguerreAssociated(n, alpha, x) {
  if (n === 0) return 1;
  if (n === 1) return 1 + alpha - x;

  let L_prev2 = 1;
  let L_prev1 = 1 + alpha - x;
  let L_curr = 0;

  for (let k = 2; k <= n; k++) {
    L_curr = ((2 * k - 1 + alpha - x) * L_prev1 - (k - 1 + alpha) * L_prev2) / k;
    L_prev2 = L_prev1;
    L_prev1 = L_curr;
  }
  return L_curr;
}

// ─── Factorial and Combinatorial Helpers ────────────────────────────────────

function factorial(n) {
  if (n <= 1) return 1;
  let result = 1;
  for (let i = 2; i <= n; i++) result *= i;
  return result;
}

// ─── Radial Wave Functions R_nl(r) ──────────────────────────────────────────

/**
 * Hydrogen radial wave function R_nl(r)
 * R_nl(r) = -sqrt((2/na₀)³ * (n-l-1)! / (2n * (n+l)!³)) * e^(-r/na₀) * (2r/na₀)^l * L_{n-l-1}^{2l+1}(2r/na₀)
 *
 * @param {number} n - principal quantum number
 * @param {number} l - azimuthal quantum number (0 ≤ l < n)
 * @param {number} r - radial distance in Bohr radii (a₀)
 * @returns {number} R_nl(r) in units of a₀^(-3/2)
 */
export function radialWaveFunction(n, l, r) {
  if (l >= n || l < 0) return 0;
  if (r < 0) return 0;

  const a0 = 1; // working in units of Bohr radius
  const rho = (2 * r) / (n * a0);

  // Normalization constant
  const norm = Math.sqrt(
    Math.pow(2 / (n * a0), 3) *
    factorial(n - l - 1) /
    (2 * n * Math.pow(factorial(n + l), 3))
  );

  // Exponential decay
  const expTerm = Math.exp(-r / (n * a0));

  // Power term
  const powerTerm = Math.pow(rho, l);

  // Associated Laguerre polynomial L_{n-l-1}^{2l+1}(ρ)
  const laguerre = laguerreAssociated(n - l - 1, 2 * l + 1, rho);

  return norm * expTerm * powerTerm * laguerre;
}

// ─── Real Spherical Harmonics Y_lm(θ,φ) ────────────────────────────────────

/**
 * Associated Legendre polynomial P_l^m(x) (without Condon-Shortley phase)
 * @param {number} l
 * @param {number} m - |m| ≤ l
 * @param {number} x - cos(θ)
 * @returns {number}
 */
export function legendreAssociated(l, m, x) {
  const absM = Math.abs(m);

  // P_m^m(x) = (-1)^m * (2m-1)!! * (1-x²)^(m/2)
  let pmm = 1.0;
  if (absM > 0) {
    const somx2 = Math.sqrt((1 - x) * (1 + x));
    let fact = 1.0;
    for (let i = 1; i <= absM; i++) {
      pmm *= -fact * somx2;
      fact += 2.0;
    }
  }
  if (l === absM) return pmm;

  // P_{m+1}^m(x) = x * (2m+1) * P_m^m(x)
  let pmmp1 = x * (2 * absM + 1) * pmm;
  if (l === absM + 1) return pmmp1;

  // Recurrence
  let pll = 0;
  for (let ll = absM + 2; ll <= l; ll++) {
    pll = (x * (2 * ll - 1) * pmmp1 - (ll + absM - 1) * pmm) / (ll - absM);
    pmm = pmmp1;
    pmmp1 = pll;
  }
  return pll;
}

/**
 * Real spherical harmonic Y_lm(θ,φ)
 * Uses real combinations of complex spherical harmonics
 * @param {number} l - azimuthal quantum number
 * @param {number} m - magnetic quantum number (-l ≤ m ≤ l)
 * @param {number} theta - polar angle [0, π]
 * @param {number} phi - azimuthal angle [0, 2π]
 * @returns {number}
 */
export function sphericalHarmonic(l, m, theta, phi) {
  const cosTheta = Math.cos(theta);
  const absM = Math.abs(m);

  // Normalization
  const norm = Math.sqrt(
    ((2 * l + 1) / (4 * Math.PI)) *
    (factorial(l - absM) / factorial(l + absM))
  );

  const P = legendreAssociated(l, absM, cosTheta);

  if (m === 0) {
    return norm * P;
  } else if (m > 0) {
    return Math.SQRT2 * norm * P * Math.cos(m * phi);
  } else {
    return Math.SQRT2 * norm * P * Math.sin(absM * phi);
  }
}

// ─── Full Wave Function ──────────────────────────────────────────────────────

/**
 * Full hydrogen wave function Ψ_nlm(r,θ,φ)
 * @param {number} n - principal quantum number
 * @param {number} l - azimuthal quantum number
 * @param {number} m - magnetic quantum number
 * @param {number} r - radial distance in Bohr radii
 * @param {number} theta - polar angle [0, π]
 * @param {number} phi - azimuthal angle [0, 2π]
 * @returns {number} Real wave function value
 */
export function waveFunction(n, l, m, r, theta, phi) {
  const R = radialWaveFunction(n, l, r);
  const Y = sphericalHarmonic(l, m, theta, phi);
  return R * Y;
}

/**
 * Compute wave function on a radial grid (θ=π/2, φ=0 cross-section)
 * @param {number} n
 * @param {number} l
 * @param {number} m
 * @param {number} rMax - max radius in Bohr radii
 * @param {number} points - number of grid points
 * @returns {Array<{r, psi}>}
 */
export function radialWaveFunctionGrid(n, l, m, rMax = null, points = 200) {
  const maxR = rMax || Math.max(20, 5 * n * n);
  const dr = maxR / points;
  const result = [];

  for (let i = 0; i <= points; i++) {
    const r = i * dr;
    const psi = waveFunction(n, l, m, r, Math.PI / 2, 0);
    result.push({ r, psi });
  }
  return result;
}

/**
 * Compute radial probability density P(r) = r² |R_nl(r)|²
 * This gives the probability of finding electron at radius r
 * @param {number} n
 * @param {number} l
 * @param {number} rMax
 * @param {number} points
 * @returns {Array<{r, P}>}
 */
export function radialProbabilityDensity(n, l, rMax = null, points = 300) {
  const maxR = rMax || Math.max(30, 6 * n * n);
  const dr = maxR / points;
  const result = [];

  for (let i = 0; i <= points; i++) {
    const r = i * dr;
    const R = radialWaveFunction(n, l, r);
    const P = r * r * R * R;
    result.push({ r, P });
  }
  return result;
}

/**
 * Most probable radius (peak of radial probability density)
 * For 1s: r_mp = a₀ (Bohr radius)
 * @param {number} n
 * @param {number} l
 * @returns {number} Most probable radius in Bohr radii
 */
export function mostProbableRadius(n, l) {
  const grid = radialProbabilityDensity(n, l, 6 * n * n, 1000);
  let maxP = 0, maxR = 0;
  for (const { r, P } of grid) {
    if (P > maxP) { maxP = P; maxR = r; }
  }
  return maxR;
}

/**
 * Expected value of r: ⟨r⟩ = n²a₀[1 + (1/2)(1 - l(l+1)/n²)]
 * @param {number} n
 * @param {number} l
 * @returns {number} ⟨r⟩ in Bohr radii
 */
export function expectedRadius(n, l) {
  return (n * n / 2) * (3 - l * (l + 1) / (n * n));
}

export default {
  radialWaveFunction,
  sphericalHarmonic,
  waveFunction,
  radialWaveFunctionGrid,
  radialProbabilityDensity,
  mostProbableRadius,
  expectedRadius,
  laguerreAssociated,
  legendreAssociated,
};
