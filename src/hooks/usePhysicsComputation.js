/**
 * usePhysicsComputation - Memoized physics calculations
 * Recomputes only when quantum numbers change
 */

import { useMemo } from 'react';
import { radialProbabilityDistribution } from '../physics/probability.js';
import { radialWaveFunctionGrid, waveFunction } from '../physics/waveFunction.js';
import { generateAllHydrogenTransitions } from '../physics/transitions.js';
import { generateBroadenedSpectrum, generateEnergyLevelDiagramData } from '../physics/spectrum.js';
import { energyLevel, generateEnergyLevels } from '../physics/energy.js';
import { mostProbableRadius, expectedRadius } from '../physics/waveFunction.js';

export function usePhysicsComputation(n, l, m, r, theta, phi) {
  // Radial wave function grid
  const radialData = useMemo(() => {
    return radialWaveFunctionGrid(n, l, m, null, 250);
  }, [n, l, m]);

  // Radial probability density
  const radialProbability = useMemo(() => {
    return radialProbabilityDistribution(n, l, 300);
  }, [n, l]);

  // Point value of wave function
  const psiValue = useMemo(() => {
    return waveFunction(n, l, m, r, theta, phi);
  }, [n, l, m, r, theta, phi]);

  // Probability density at point
  const rhoValue = useMemo(() => {
    return psiValue * psiValue;
  }, [psiValue]);

  // Energy levels
  const energyLevels = useMemo(() => {
    return generateEnergyLevels(7);
  }, []);

  // Current energy
  const currentEnergy = useMemo(() => {
    return energyLevel(n);
  }, [n]);

  // All transitions
  const allTransitions = useMemo(() => {
    return generateAllHydrogenTransitions(7);
  }, []);

  // Broadened spectrum
  const spectrum = useMemo(() => {
    return generateBroadenedSpectrum(7, 50, 2500, 800, 4);
  }, []);

  // Energy level diagram data
  const energyDiagramData = useMemo(() => {
    return generateEnergyLevelDiagramData(7);
  }, []);

  // Most probable radius
  const rMostProbable = useMemo(() => {
    return mostProbableRadius(n, l);
  }, [n, l]);

  // Expected radius
  const rExpected = useMemo(() => {
    return expectedRadius(n, l);
  }, [n, l]);

  // Chart data for radial wave function
  const radialChartData = useMemo(() => {
    const labels = radialData.map(d => d.r.toFixed(2));
    const psiData = radialData.map(d => d.psi);
    const psi2Data = radialData.map(d => d.psi * d.psi);

    return {
      labels,
      psi: {
        labels,
        datasets: [{
          label: 'Ψ(r)',
          data: psiData,
          borderColor: '#00d4ff',
          backgroundColor: 'rgba(0, 212, 255, 0.1)',
          borderWidth: 2,
          pointRadius: 0,
          tension: 0.4,
          fill: true,
        }],
      },
      psi2: {
        labels,
        datasets: [{
          label: '|Ψ(r)|²',
          data: psi2Data,
          borderColor: '#ff6600',
          backgroundColor: 'rgba(255, 102, 0, 0.1)',
          borderWidth: 2,
          pointRadius: 0,
          tension: 0.4,
          fill: true,
        }],
      },
    };
  }, [radialData]);

  // Chart data for radial probability
  const probabilityChartData = useMemo(() => {
    const labels = radialProbability.r.map(r => r.toFixed(2));
    return {
      labels,
      datasets: [{
        label: 'P(r) = r²|R_nl|²',
        data: radialProbability.P,
        borderColor: '#39ff14',
        backgroundColor: 'rgba(57, 255, 20, 0.1)',
        borderWidth: 2,
        pointRadius: 0,
        tension: 0.4,
        fill: true,
      }],
    };
  }, [radialProbability]);

  // Spectrum chart data
  const spectrumChartData = useMemo(() => {
    const { wavelengths, intensities, colors } = spectrum;
    return {
      labels: wavelengths.map(w => w.toFixed(0)),
      datasets: [{
        label: 'Spectral Intensity',
        data: intensities,
        borderColor: colors,
        backgroundColor: colors.map(c => c.replace('rgb', 'rgba').replace(')', ', 0.7)')),
        borderWidth: 1,
        pointRadius: 0,
        tension: 0,
        fill: true,
      }],
    };
  }, [spectrum]);

  return {
    radialData,
    radialProbability,
    psiValue,
    rhoValue,
    energyLevels,
    currentEnergy,
    allTransitions,
    spectrum,
    energyDiagramData,
    rMostProbable,
    rExpected,
    radialChartData,
    probabilityChartData,
    spectrumChartData,
  };
}

export default usePhysicsComputation;
