/**
 * Hydrogen Emission Spectrum Generator
 * Generates complete spectral data for Chart.js visualization
 */

import { generateAllHydrogenTransitions, generateSeriesTransitions } from './transitions.js';
import { wavelengthToColor, wavelengthToHex } from './rydberg.js';

/**
 * Generate spectrum data for Chart.js bar/line chart
 * @param {number} nMax
 * @returns {Object} Chart.js compatible dataset
 */
export function generateSpectrumChartData(nMax = 7) {
  const transitions = generateAllHydrogenTransitions(nMax);

  // Filter to visible + near-UV range for display
  const allLines = transitions.filter(t => t.wavelength > 50 && t.wavelength < 2500);

  const labels = allLines.map(t => `${t.wavelength.toFixed(1)} nm`);
  const data = allLines.map(t => t.energy);
  const colors = allLines.map(t => t.hex);
  const borderColors = allLines.map(t => t.hex);

  return {
    labels,
    datasets: [{
      label: 'Photon Energy (eV)',
      data,
      backgroundColor: colors.map(c => c + 'cc'),
      borderColor: borderColors,
      borderWidth: 2,
    }],
    transitions: allLines,
  };
}

/**
 * Generate wavelength spectrum as continuous bar chart
 * Maps wavelengths to their spectral colors
 * @param {number} nMax
 * @returns {Object}
 */
export function generateWavelengthSpectrum(nMax = 7) {
  const transitions = generateAllHydrogenTransitions(nMax);

  return transitions.map(t => ({
    wavelength: t.wavelength,
    energy: t.energy,
    color: t.hex,
    rgbColor: t.color,
    label: t.label,
    series: t.series,
    region: t.region,
    n1: t.n1,
    n2: t.n2,
  }));
}

/**
 * Generate Balmer series data (visible spectrum)
 * @returns {Array}
 */
export function generateBalmerSeries() {
  return generateSeriesTransitions(2, 10).map(t => ({
    ...t,
    name: getBalmerLineName(t.n2),
  }));
}

/**
 * Balmer line names (Hα, Hβ, etc.)
 * @param {number} n2
 * @returns {string}
 */
function getBalmerLineName(n2) {
  const names = { 3: 'Hα', 4: 'Hβ', 5: 'Hγ', 6: 'Hδ', 7: 'Hε' };
  return names[n2] || `H(${n2})`;
}

/**
 * Generate spectrum intensity profile (Gaussian-broadened lines)
 * @param {number} nMax
 * @param {number} lambdaMin - nm
 * @param {number} lambdaMax - nm
 * @param {number} resolution - points
 * @param {number} lineWidth - nm (FWHM)
 * @returns {{wavelengths: number[], intensities: number[], colors: string[]}}
 */
export function generateBroadenedSpectrum(
  nMax = 7,
  lambdaMin = 50,
  lambdaMax = 2500,
  resolution = 1000,
  lineWidth = 3
) {
  const transitions = generateAllHydrogenTransitions(nMax)
    .filter(t => t.wavelength >= lambdaMin && t.wavelength <= lambdaMax);

  const wavelengths = [];
  const intensities = [];
  const colors = [];

  const sigma = lineWidth / (2 * Math.sqrt(2 * Math.log(2)));
  const dlambda = (lambdaMax - lambdaMin) / resolution;

  for (let i = 0; i <= resolution; i++) {
    const lambda = lambdaMin + i * dlambda;
    let intensity = 0;

    for (const t of transitions) {
      const diff = lambda - t.wavelength;
      intensity += Math.exp(-(diff * diff) / (2 * sigma * sigma));
    }

    wavelengths.push(lambda);
    intensities.push(intensity);
    colors.push(wavelengthToColor(lambda));
  }

  return { wavelengths, intensities, colors, transitions };
}

/**
 * Generate Chart.js data for energy level diagram
 * @param {number} nMax
 * @returns {Object}
 */
export function generateEnergyLevelDiagramData(nMax = 7) {
  const levels = [];
  for (let n = 1; n <= nMax; n++) {
    const energy = -13.6057 / (n * n);
    levels.push({
      n,
      energy,
      label: `n=${n}`,
      y: energy,
    });
  }
  return levels;
}

export default {
  generateSpectrumChartData,
  generateWavelengthSpectrum,
  generateBalmerSeries,
  generateBroadenedSpectrum,
  generateEnergyLevelDiagramData,
};
