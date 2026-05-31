/**
 * OrbitalScene - Main Three.js quantum orbital visualization
 * Uses React Three Fiber for declarative 3D rendering
 */

import React, { useRef, useMemo, useEffect, Suspense } from 'react';
import { Canvas, useFrame, useThree } from '@react-three/fiber';
import { OrbitControls, Stars, Sphere, Trail } from '@react-three/drei';
import * as THREE from 'three';
import { probabilityCloud3D } from '../physics/probability.js';
import { getOrbitalColor } from '../physics/orbitalShapes.js';

// ─── Probability Cloud Points ────────────────────────────────────────────────

function ProbabilityCloud({ n, l, m, numPoints = 5000 }) {
  const pointsRef = useRef();

  const { positions, densities, count } = useMemo(() => {
    return probabilityCloud3D(n, l, m, numPoints);
  }, [n, l, m, numPoints]);

  const geometry = useMemo(() => {
    const geo = new THREE.BufferGeometry();
    // Scale from Bohr radii to scene units
    const scale = 0.4;
    const scaledPositions = new Float32Array(positions.length);
    for (let i = 0; i < positions.length; i++) {
      scaledPositions[i] = positions[i] * scale;
    }
    geo.setAttribute('position', new THREE.BufferAttribute(scaledPositions, 3));
    geo.setAttribute('density', new THREE.BufferAttribute(densities, 1));
    return geo;
  }, [positions, densities]);

  const material = useMemo(() => {
    const color = new THREE.Color(getOrbitalColor(n, l));
    return new THREE.PointsMaterial({
      color,
      size: 0.08,
      transparent: true,
      opacity: 0.7,
      sizeAttenuation: true,
      blending: THREE.AdditiveBlending,
      depthWrite: false,
    });
  }, [n, l]);

  useFrame((state) => {
    if (pointsRef.current) {
      pointsRef.current.rotation.y = state.clock.elapsedTime * 0.1;
    }
  });

  return <points ref={pointsRef} geometry={geometry} material={material} />;
}

// ─── Nucleus ─────────────────────────────────────────────────────────────────

function Nucleus() {
  const meshRef = useRef();
  const glowRef = useRef();

  useFrame((state) => {
    const t = state.clock.elapsedTime;
    if (meshRef.current) {
      meshRef.current.scale.setScalar(1 + 0.05 * Math.sin(t * 3));
    }
    if (glowRef.current) {
      glowRef.current.material.opacity = 0.3 + 0.1 * Math.sin(t * 2);
    }
  });

  return (
    <group>
      {/* Core nucleus */}
      <mesh ref={meshRef}>
        <sphereGeometry args={[0.15, 32, 32]} />
        <meshStandardMaterial
          color="#ff4400"
          emissive="#ff2200"
          emissiveIntensity={2}
          roughness={0.1}
          metalness={0.8}
        />
      </mesh>
      {/* Glow sphere */}
      <mesh ref={glowRef}>
        <sphereGeometry args={[0.35, 16, 16]} />
        <meshBasicMaterial
          color="#ff6600"
          transparent
          opacity={0.2}
          side={THREE.BackSide}
          blending={THREE.AdditiveBlending}
          depthWrite={false}
        />
      </mesh>
      {/* Point light from nucleus */}
      <pointLight color="#ff4400" intensity={2} distance={8} decay={2} />
    </group>
  );
}

// ─── Orbital Rings (Bohr model reference) ────────────────────────────────────

function OrbitalRing({ radius, opacity = 0.15 }) {
  const points = useMemo(() => {
    const pts = [];
    for (let i = 0; i <= 128; i++) {
      const angle = (i / 128) * Math.PI * 2;
      pts.push(new THREE.Vector3(
        Math.cos(angle) * radius,
        0,
        Math.sin(angle) * radius
      ));
    }
    return pts;
  }, [radius]);

  const geometry = useMemo(() => {
    const geo = new THREE.BufferGeometry().setFromPoints(points);
    return geo;
  }, [points]);

  return (
    <line geometry={geometry}>
      <lineBasicMaterial
        color="#0066ff"
        transparent
        opacity={opacity}
        blending={THREE.AdditiveBlending}
        depthWrite={false}
      />
    </line>
  );
}

// ─── Coordinate Axes ─────────────────────────────────────────────────────────

function QuantumAxes() {
  const axisLength = 6;

  const createAxis = (dir, color) => {
    const points = [new THREE.Vector3(0, 0, 0), dir.clone().multiplyScalar(axisLength)];
    const geo = new THREE.BufferGeometry().setFromPoints(points);
    return (
      <line key={color} geometry={geo}>
        <lineBasicMaterial color={color} transparent opacity={0.3} />
      </line>
    );
  };

  return (
    <group>
      {createAxis(new THREE.Vector3(1, 0, 0), '#ff4444')}
      {createAxis(new THREE.Vector3(0, 1, 0), '#44ff44')}
      {createAxis(new THREE.Vector3(0, 0, 1), '#4444ff')}
    </group>
  );
}

// ─── Animated Electron ───────────────────────────────────────────────────────

function AnimatedElectron({ n }) {
  const electronRef = useRef();
  const radius = Math.min(n * n * 0.4, 8);

  useFrame((state) => {
    const t = state.clock.elapsedTime;
    const speed = 1 / (n * n);
    if (electronRef.current) {
      electronRef.current.position.x = Math.cos(t * speed * 2) * radius;
      electronRef.current.position.z = Math.sin(t * speed * 2) * radius;
      electronRef.current.position.y = Math.sin(t * speed * 3) * radius * 0.3;
    }
  });

  return (
    <group ref={electronRef}>
      <mesh>
        <sphereGeometry args={[0.08, 16, 16]} />
        <meshStandardMaterial
          color="#00d4ff"
          emissive="#00aaff"
          emissiveIntensity={3}
        />
      </mesh>
      <pointLight color="#00d4ff" intensity={0.5} distance={2} />
    </group>
  );
}

// ─── Grid Floor ──────────────────────────────────────────────────────────────

function QuantumGrid() {
  const gridRef = useRef();

  useFrame((state) => {
    if (gridRef.current) {
      gridRef.current.material.opacity = 0.05 + 0.02 * Math.sin(state.clock.elapsedTime);
    }
  });

  return (
    <gridHelper
      ref={gridRef}
      args={[30, 30, '#0033ff', '#001166']}
      position={[0, -8, 0]}
      material-transparent={true}
      material-opacity={0.07}
    />
  );
}

// ─── Scene Lighting ───────────────────────────────────────────────────────────

function SceneLighting() {
  return (
    <>
      <ambientLight intensity={0.1} color="#001133" />
      <directionalLight position={[10, 10, 5]} intensity={0.3} color="#0066ff" />
      <directionalLight position={[-10, -10, -5]} intensity={0.2} color="#ff4400" />
      <hemisphereLight skyColor="#000033" groundColor="#000000" intensity={0.2} />
    </>
  );
}

// ─── Main Scene ───────────────────────────────────────────────────────────────

function Scene({ n, l, m, numPoints, showCloud }) {
  return (
    <>
      <SceneLighting />
      <Stars radius={80} depth={50} count={3000} factor={3} saturation={0.5} fade speed={0.5} />
      <QuantumGrid />
      <QuantumAxes />
      <Nucleus />
      {/* Bohr orbit reference rings */}
      {[1, 2, 3, 4].map(ni => (
        <OrbitalRing key={ni} radius={ni * ni * 0.4} opacity={ni === n ? 0.3 : 0.08} />
      ))}
      {/* Probability cloud */}
      {showCloud && (
        <ProbabilityCloud n={n} l={l} m={m} numPoints={numPoints} />
      )}
      <AnimatedElectron n={n} />
      <OrbitControls
        enablePan={true}
        enableZoom={true}
        enableRotate={true}
        minDistance={2}
        maxDistance={40}
        autoRotate={false}
        autoRotateSpeed={0.5}
        dampingFactor={0.05}
        enableDamping={true}
      />
    </>
  );
}

// ─── Main Export ─────────────────────────────────────────────────────────────

export default function OrbitalScene({ n, l, m, numPoints = 5000, showCloud = true }) {
  return (
    <Canvas
      camera={{ position: [8, 5, 8], fov: 60, near: 0.1, far: 200 }}
      gl={{
        antialias: true,
        alpha: true,
        powerPreference: 'high-performance',
        toneMapping: THREE.ACESFilmicToneMapping,
        toneMappingExposure: 1.2,
      }}
      style={{ background: 'transparent' }}
      dpr={[1, 2]}
    >
      <Suspense fallback={null}>
        <Scene n={n} l={l} m={m} numPoints={numPoints} showCloud={showCloud} />
      </Suspense>
    </Canvas>
  );
}
