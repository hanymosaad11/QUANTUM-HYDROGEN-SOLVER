/**
 * Utility functions for the Quantum Hydrogen Solver
 */

/**
 * Clamp a value between min and max
 */
export const clamp = (val, min, max) => Math.max(min, Math.min(max, val));

/**
 * Linear interpolation
 */
export const lerp = (a, b, t) => a + (b - a) * t;

/**
 * Map value from one range to another
 */
export const mapRange = (val, inMin, inMax, outMin, outMax) =>
  outMin + ((val - inMin) / (inMax - inMin)) * (outMax - outMin);

/**
 * Format number in scientific notation
 */
export const toSci = (val, digits = 3) => {
  if (val === 0) return '0';
  return val.toExponential(digits);
};

/**
 * Format energy value
 */
export const formatEnergy = (eV) => {
  if (Math.abs(eV) < 0.001) return `${toSci(eV)} eV`;
  return `${eV.toFixed(4)} eV`;
};

/**
 * Format wavelength
 */
export const formatWavelength = (nm) => {
  if (nm < 1) return `${(nm * 1000).toFixed(2)} pm`;
  if (nm > 10000) return `${(nm / 1000).toFixed(2)} μm`;
  return `${nm.toFixed(2)} nm`;
};

/**
 * Debounce function
 */
export const debounce = (fn, delay) => {
  let timer;
  return (...args) => {
    clearTimeout(timer);
    timer = setTimeout(() => fn(...args), delay);
  };
};

/**
 * Generate color gradient stops for spectrum
 */
export const spectrumGradient = (ctx, x1, x2, y) => {
  const grad = ctx.createLinearGradient(x1, y, x2, y);
  const colors = [
    [0, '#7b00ff'],
    [0.1, '#4400ff'],
    [0.2, '#0000ff'],
    [0.3, '#0088ff'],
    [0.4, '#00ffff'],
    [0.5, '#00ff00'],
    [0.6, '#ffff00'],
    [0.7, '#ff8800'],
    [0.85, '#ff0000'],
    [1, '#880000'],
  ];
  colors.forEach(([stop, color]) => grad.addColorStop(stop, color));
  return grad;
};

/**
 * Convert radians to degrees
 */
export const toDeg = (rad) => (rad * 180) / Math.PI;

/**
 * Convert degrees to radians
 */
export const toRad = (deg) => (deg * Math.PI) / 180;

/**
 * Spherical to Cartesian coordinates
 */
export const sphericalToCartesian = (r, theta, phi) => ({
  x: r * Math.sin(theta) * Math.cos(phi),
  y: r * Math.sin(theta) * Math.sin(phi),
  z: r * Math.cos(theta),
});

/**
 * Cartesian to Spherical coordinates
 */
export const cartesianToSpherical = (x, y, z) => {
  const r = Math.sqrt(x * x + y * y + z * z);
  return {
    r,
    theta: r > 0 ? Math.acos(Math.max(-1, Math.min(1, z / r))) : 0,
    phi: Math.atan2(y, x),
  };
};

export default {
  clamp, lerp, mapRange, toSci, formatEnergy, formatWavelength,
  debounce, toDeg, toRad, sphericalToCartesian, cartesianToSpherical,
};
