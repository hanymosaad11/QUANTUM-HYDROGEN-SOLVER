/**
 * useQuantumState - Central state management for quantum simulation
 * Manages quantum numbers and triggers recomputation of all physics
 */

import { useState, useCallback, useMemo } from 'react';
import { validateQuantumNumbers, getValidStates } from '../physics/orbitalShapes.js';
import { energyLevel } from '../physics/energy.js';
import { rydbergWavelength } from '../physics/rydberg.js';

export const VISUALIZATION_MODES = {
  WAVE_FUNCTION: 'wave_function',
  PROBABILITY_DENSITY: 'probability_density',
  SPECTRUM: 'spectrum',
  ENERGY_LEVELS: 'energy_levels',
  ORBITAL_3D: 'orbital_3d',
};

const DEFAULT_STATE = {
  n: 2,
  l: 1,
  m: 0,
  r: 5.0,
  theta: Math.PI / 2,
  phi: 0,
  visualizationMode: VISUALIZATION_MODES.ORBITAL_3D,
  transitionN1: 2,
  transitionN2: 4,
  showProbabilityCloud: true,
  showNodes: true,
  animateTransition: false,
  cloudDensity: 6000,
  isoValue: 0.05,
};

export function useQuantumState() {
  const [state, setState] = useState(DEFAULT_STATE);

  const setN = useCallback((n) => {
    setState(prev => {
      const newN = Math.max(1, Math.min(7, parseInt(n)));
      const newL = Math.min(prev.l, newN - 1);
      const newM = Math.max(-newL, Math.min(newL, prev.m));
      return { ...prev, n: newN, l: newL, m: newM };
    });
  }, []);

  const setL = useCallback((l) => {
    setState(prev => {
      const newL = Math.max(0, Math.min(prev.n - 1, parseInt(l)));
      const newM = Math.max(-newL, Math.min(newL, prev.m));
      return { ...prev, l: newL, m: newM };
    });
  }, []);

  const setM = useCallback((m) => {
    setState(prev => {
      const newM = Math.max(-prev.l, Math.min(prev.l, parseInt(m)));
      return { ...prev, m: newM };
    });
  }, []);

  const setR = useCallback((r) => {
    setState(prev => ({ ...prev, r: parseFloat(r) }));
  }, []);

  const setTheta = useCallback((theta) => {
    setState(prev => ({ ...prev, theta: parseFloat(theta) }));
  }, []);

  const setPhi = useCallback((phi) => {
    setState(prev => ({ ...prev, phi: parseFloat(phi) }));
  }, []);

  const setVisualizationMode = useCallback((mode) => {
    setState(prev => ({ ...prev, visualizationMode: mode }));
  }, []);

  const setTransitionN1 = useCallback((n1) => {
    setState(prev => {
      const newN1 = Math.max(1, Math.min(6, parseInt(n1)));
      const newN2 = Math.max(newN1 + 1, prev.transitionN2);
      return { ...prev, transitionN1: newN1, transitionN2: newN2 };
    });
  }, []);

  const setTransitionN2 = useCallback((n2) => {
    setState(prev => {
      const newN2 = Math.max(prev.transitionN1 + 1, Math.min(7, parseInt(n2)));
      return { ...prev, transitionN2: newN2 };
    });
  }, []);

  const setCloudDensity = useCallback((density) => {
    setState(prev => ({ ...prev, cloudDensity: parseInt(density) }));
  }, []);

  const setIsoValue = useCallback((val) => {
    setState(prev => ({ ...prev, isoValue: parseFloat(val) }));
  }, []);

  const toggleProbabilityCloud = useCallback(() => {
    setState(prev => ({ ...prev, showProbabilityCloud: !prev.showProbabilityCloud }));
  }, []);

  const toggleAnimateTransition = useCallback(() => {
    setState(prev => ({ ...prev, animateTransition: !prev.animateTransition }));
  }, []);

  // Derived physics values
  const derivedValues = useMemo(() => {
    const { n, l, m, r, theta, phi, transitionN1, transitionN2 } = state;

    const energy = energyLevel(n);
    const transitionWl = transitionN2 > transitionN1
      ? rydbergWavelength(transitionN1, transitionN2)
      : null;

    const validStates = getValidStates(n);
    const isValid = validateQuantumNumbers(n, l, m);

    return {
      energy,
      transitionWavelength: transitionWl,
      validStates,
      isValid,
      orbitalLabel: `${n}${['s', 'p', 'd', 'f', 'g'][l]}`,
      degeneracy: 2 * l + 1,
    };
  }, [state]);

  return {
    state,
    setN, setL, setM,
    setR, setTheta, setPhi,
    setVisualizationMode,
    setTransitionN1, setTransitionN2,
    setCloudDensity, setIsoValue,
    toggleProbabilityCloud,
    toggleAnimateTransition,
    derivedValues,
    VISUALIZATION_MODES,
  };
}

export default useQuantumState;
