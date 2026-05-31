/**
 * Dashboard - Main application page
 * Assembles all panels into the quantum simulation interface
 */

import React from 'react';
import { motion } from 'framer-motion';
import useQuantumState from '../hooks/useQuantumState.js';
import usePhysicsComputation from '../hooks/usePhysicsComputation.js';
import Header from '../components/Header.jsx';
import ControlPanel from '../components/ControlPanel.jsx';
import VisualizationPanel from '../components/VisualizationPanel.jsx';
import PhysicsReadout from '../components/PhysicsReadout.jsx';
import StatusBar from '../components/StatusBar.jsx';
import QuantumBackground from '../components/QuantumBackground.jsx';

export default function Dashboard() {
  const quantum = useQuantumState();
  const { state, derivedValues } = quantum;
  const { n, l, m, r, theta, phi, visualizationMode, transitionN1, transitionN2, cloudDensity, showProbabilityCloud } = state;

  const physics = usePhysicsComputation(n, l, m, r, theta, phi);

  return (
    <div className="flex flex-col h-screen overflow-hidden" style={{ background: '#020818' }}>
      <QuantumBackground />

      {/* Header */}
      <div className="relative z-10">
        <Header
          n={n} l={l} m={m}
          energy={physics.currentEnergy}
        />
      </div>

      {/* Main Layout */}
      <div className="flex flex-1 overflow-hidden relative z-10">

        {/* Left Panel - Controls */}
        <motion.aside
          initial={{ x: -300 }}
          animate={{ x: 0 }}
          transition={{ type: 'spring', stiffness: 100, damping: 20 }}
          className="w-56 flex-shrink-0 border-r border-quantum-border overflow-hidden flex flex-col"
          style={{ background: 'rgba(5, 15, 46, 0.85)', backdropFilter: 'blur(20px)' }}
        >
          <div className="flex-1 overflow-y-auto p-3">
            <ControlPanel
              state={state}
              setN={quantum.setN}
              setL={quantum.setL}
              setM={quantum.setM}
              setR={quantum.setR}
              setTheta={quantum.setTheta}
              setPhi={quantum.setPhi}
              setVisualizationMode={quantum.setVisualizationMode}
              setTransitionN1={quantum.setTransitionN1}
              setTransitionN2={quantum.setTransitionN2}
              setCloudDensity={quantum.setCloudDensity}
              setIsoValue={quantum.setIsoValue}
              derivedValues={derivedValues}
            />
          </div>
        </motion.aside>

        {/* Center - Main Visualization */}
        <main className="flex-1 overflow-hidden flex flex-col p-4 min-w-0">
          <VisualizationPanel
            mode={visualizationMode}
            n={n} l={l} m={m}
            radialChartData={physics.radialChartData}
            probabilityChartData={physics.probabilityChartData}
            allTransitions={physics.allTransitions}
            transitionN1={transitionN1}
            transitionN2={transitionN2}
            cloudDensity={cloudDensity}
            showCloud={showProbabilityCloud}
          />
        </main>

        {/* Right Panel - Physics Readout */}
        <motion.aside
          initial={{ x: 300 }}
          animate={{ x: 0 }}
          transition={{ type: 'spring', stiffness: 100, damping: 20 }}
          className="w-56 flex-shrink-0 border-l border-quantum-border overflow-hidden flex flex-col"
          style={{ background: 'rgba(5, 15, 46, 0.85)', backdropFilter: 'blur(20px)' }}
        >
          <div className="flex-1 overflow-y-auto p-3">
            <PhysicsReadout
              n={n} l={l} m={m}
              r={r} theta={theta} phi={phi}
              psiValue={physics.psiValue}
              rhoValue={physics.rhoValue}
              currentEnergy={physics.currentEnergy}
              rMostProbable={physics.rMostProbable}
              rExpected={physics.rExpected}
              transitionN1={transitionN1}
              transitionN2={transitionN2}
              allTransitions={physics.allTransitions}
            />
          </div>
        </motion.aside>
      </div>

      {/* Status Bar */}
      <div className="relative z-10">
        <StatusBar
          n={n} l={l} m={m}
          psiValue={physics.psiValue}
          rhoValue={physics.rhoValue}
          energy={physics.currentEnergy}
        />
      </div>
    </div>
  );
}
