/**
 * Rydberg Formula Implementation
 * 1/λ = R_H * (1/n1² - 1/n2²)
 * Computes spectral lines for hydrogen atom transitions
 */

import { RYDBERG_CONSTANT, M_TO_NM, SPEED_OF_LIGHT, PLANCK_H, EV_TO_JOULE } from './constants.js';

/**
 * Rydberg formula: compute wavelength of emitted photon
 * 1/λ = R_∞ * (1/n1² - 1/n2²)
 * @param {number} n1 - Lower energy level
 * @param {number} n2 - Upper energy level (n2 > n1)
 * @returns {number} Wavelength in nm
 */
export function rydbergWavelength(n1, n2) {
  if (n2 <= n1) return Infinity;
  const invLambda = RYDBERG_CONSTANT * (1 / (n1 * n1) - 1 / (n2 * n2));
  return M_TO_NM / invLambda;
}

/**
 * Rydberg formula: compute wavenumber (1/λ in m⁻¹)
 * @param {number} n1
 * @param {number} n2
 * @returns {number} Wavenumber in m⁻¹
 */
export function rydbergWavenumber(n1, n2) {
  if (n2 <= n1) return 0;
  return RYDBERG_CONSTANT * (1 / (n1 * n1) - 1 / (n2 * n2));
}

/**
 * Compute photon frequency from Rydberg wavelength
 * f = c / λ
 * @param {number} n1
 * @param {number} n2
 * @returns {number} Frequency in Hz
 */
export function rydbergFrequency(n1, n2) {
  const lambdaM = rydbergWavelength(n1, n2) / M_TO_NM;
  return SPEED_OF_LIGHT / lambdaM;
}

/**
 * Photon energy from Rydberg formula
 * E = h * f = h * c / λ
 * @param {number} n1
 * @param {number} n2
 * @returns {number} Energy in eV
 */
export function rydbergPhotonEnergy(n1, n2) {
  const f = rydbergFrequency(n1, n2);
  return (PLANCK_H * f) / EV_TO_JOULE;
}

/**
 * Map wavelength (nm) to visible RGB color
 * Covers 380nm (violet) to 750nm (deep red)
 * @param {number} wavelength - in nm
 * @returns {string} CSS rgb() color string
 */
export function wavelengthToColor(wavelength) {
  let r = 0, g = 0, b = 0;
  const wl = wavelength;

  if (wl < 380) {
    // UV - deep violet
    r = 0.5; g = 0; b = 0.5;
  } else if (wl < 440) {
    r = -(wl - 440) / (440 - 380);
    g = 0;
    b = 1.0;
  } else if (wl < 490) {
    r = 0;
    g = (wl - 440) / (490 - 440);
    b = 1.0;
  } else if (wl < 510) {
    r = 0;
    g = 1.0;
    b = -(wl - 510) / (510 - 490);
  } else if (wl < 580) {
    r = (wl - 510) / (580 - 510);
    g = 1.0;
    b = 0;
  } else if (wl < 645) {
    r = 1.0;
    g = -(wl - 645) / (645 - 580);
    b = 0;
  } else if (wl <= 750) {
    r = 1.0;
    g = 0;
    b = 0;
  } else {
    // IR - deep red
    r = 0.5; g = 0; b = 0;
  }

  // Intensity falloff at edges of visible spectrum
  let factor = 1.0;
  if (wl < 420) factor = 0.3 + 0.7 * (wl - 380) / (420 - 380);
  else if (wl > 700) factor = 0.3 + 0.7 * (750 - wl) / (750 - 700);

  const toInt = (v) => Math.round(255 * Math.max(0, Math.min(1, v * factor)));
  return `rgb(${toInt(r)}, ${toInt(g)}, ${toInt(b)})`;
}

/**
 * Get hex color for wavelength
 * @param {number} wavelength - nm
 * @returns {string} hex color
 */
export function wavelengthToHex(wavelength) {
  const rgb = wavelengthToColor(wavelength);
  const match = rgb.match(/\d+/g);
  if (!match) return '#ffffff';
  const [r, g, b] = match.map(Number);
  return `#${r.toString(16).padStart(2, '0')}${g.toString(16).padStart(2, '0')}${b.toString(16).padStart(2, '0')}`;
}

/**
 * Generate spectral series lines
 * @param {number} n1 - Series lower level
 * @param {number} nMax - Maximum upper level
 * @returns {Array<{n1, n2, wavelength, color, energy, frequency}>}
 */
export function generateSeriesLines(n1, nMax = 10) {
  const lines = [];
  for (let n2 = n1 + 1; n2 <= nMax; n2++) {
    const wavelength = rydbergWavelength(n1, n2);
    const energy = rydbergPhotonEnergy(n1, n2);
    const frequency = rydbergFrequency(n1, n2);
    const color = wavelengthToColor(wavelength);
    const hex = wavelengthToHex(wavelength);
    lines.push({ n1, n2, wavelength, energy, frequency, color, hex });
  }
  return lines;
}

/**
 * Generate complete hydrogen emission spectrum
 * @returns {Array} All spectral lines across all series
 */
export function generateFullSpectrum() {
  const allLines = [];
  for (let n1 = 1; n1 <= 6; n1++) {
    const lines = generateSeriesLines(n1, n1 + 8);
    allLines.push(...lines);
  }
  return allLines.sort((a, b) => a.wavelength - b.wavelength);
}

export default {
  rydbergWavelength,
  rydbergWavenumber,
  rydbergFrequency,
  rydbergPhotonEnergy,
  wavelengthToColor,
  wavelengthToHex,
  generateSeriesLines,
  generateFullSpectrum,
};
