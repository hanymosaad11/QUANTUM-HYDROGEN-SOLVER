/**
 * Physical Constants - Real SI and atomic units
 * All values from NIST CODATA 2018 recommendations
 */

// Planck constant (J·s)
export const PLANCK_H = 6.62607015e-34;

// Reduced Planck constant ℏ (J·s)
export const HBAR = 1.054571817e-34;

// Speed of light in vacuum (m/s)
export const SPEED_OF_LIGHT = 2.99792458e8;

// Elementary charge (C)
export const ELECTRON_CHARGE = 1.602176634e-19;

// Electron mass (kg)
export const ELECTRON_MASS = 9.1093837015e-31;

// Vacuum permittivity ε₀ (F/m)
export const EPSILON_0 = 8.8541878128e-12;

// Bohr radius a₀ (m)
export const BOHR_RADIUS = 5.29177210903e-11;

// Rydberg constant R_∞ (m⁻¹)
export const RYDBERG_CONSTANT = 1.0973731568539e7;

// Rydberg energy (eV)
export const RYDBERG_ENERGY_EV = 13.605693122994;

// Fine structure constant α
export const FINE_STRUCTURE = 7.2973525693e-3;

// Boltzmann constant (J/K)
export const BOLTZMANN = 1.380649e-23;

// Avogadro number
export const AVOGADRO = 6.02214076e23;

// Conversion factors
export const EV_TO_JOULE = 1.602176634e-19;
export const JOULE_TO_EV = 1 / EV_TO_JOULE;
export const NM_TO_M = 1e-9;
export const M_TO_NM = 1e9;
export const ANGSTROM_TO_M = 1e-10;
export const M_TO_ANGSTROM = 1e10;

// Hydrogen-specific constants
export const HYDROGEN_MASS = 1.67262192369e-27; // proton mass (kg)
export const REDUCED_MASS = (ELECTRON_MASS * HYDROGEN_MASS) / (ELECTRON_MASS + HYDROGEN_MASS);

// Spectral series limits (nm)
export const SERIES = {
  LYMAN: { n1: 1, name: 'Lyman', region: 'UV', color: '#9b59b6' },
  BALMER: { n1: 2, name: 'Balmer', region: 'Visible', color: '#3498db' },
  PASCHEN: { n1: 3, name: 'Paschen', region: 'Near-IR', color: '#e74c3c' },
  BRACKETT: { n1: 4, name: 'Brackett', region: 'Mid-IR', color: '#e67e22' },
  PFUND: { n1: 5, name: 'Pfund', region: 'Far-IR', color: '#1abc9c' },
};

export default {
  PLANCK_H,
  HBAR,
  SPEED_OF_LIGHT,
  ELECTRON_CHARGE,
  ELECTRON_MASS,
  EPSILON_0,
  BOHR_RADIUS,
  RYDBERG_CONSTANT,
  RYDBERG_ENERGY_EV,
  FINE_STRUCTURE,
  EV_TO_JOULE,
  JOULE_TO_EV,
  NM_TO_M,
  M_TO_NM,
  SERIES,
};
