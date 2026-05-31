/**
 * Quantum orbital shaders for Three.js
 * Used for glow and probability density visualization
 */

export const orbitalVertexShader = `
  attribute float density;
  varying float vDensity;
  varying vec3 vPosition;

  void main() {
    vDensity = density;
    vPosition = position;
    vec4 mvPosition = modelViewMatrix * vec4(position, 1.0);
    gl_PointSize = mix(2.0, 6.0, density) * (300.0 / -mvPosition.z);
    gl_Position = projectionMatrix * mvPosition;
  }
`;

export const orbitalFragmentShader = `
  uniform vec3 uColor;
  uniform float uTime;
  varying float vDensity;
  varying vec3 vPosition;

  void main() {
    // Circular point shape
    vec2 uv = gl_PointCoord - vec2(0.5);
    float dist = length(uv);
    if (dist > 0.5) discard;

    // Soft edge
    float alpha = smoothstep(0.5, 0.1, dist);

    // Density-based color
    vec3 color = mix(uColor * 0.3, uColor, vDensity);

    // Pulsing glow
    float pulse = 0.8 + 0.2 * sin(uTime * 2.0 + vDensity * 10.0);

    gl_FragColor = vec4(color * pulse, alpha * vDensity * 0.8 + 0.1);
  }
`;

export const nucleusVertexShader = `
  varying vec3 vNormal;
  varying vec3 vPosition;

  void main() {
    vNormal = normalize(normalMatrix * normal);
    vPosition = position;
    gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
  }
`;

export const nucleusFragmentShader = `
  uniform float uTime;
  varying vec3 vNormal;
  varying vec3 vPosition;

  void main() {
    float fresnel = pow(1.0 - abs(dot(vNormal, vec3(0.0, 0.0, 1.0))), 2.0);
    vec3 coreColor = vec3(1.0, 0.3, 0.0);
    vec3 glowColor = vec3(1.0, 0.6, 0.0);
    vec3 color = mix(coreColor, glowColor, fresnel);
    float pulse = 0.8 + 0.2 * sin(uTime * 4.0);
    gl_FragColor = vec4(color * pulse, 1.0);
  }
`;

export default {
  orbitalVertexShader,
  orbitalFragmentShader,
  nucleusVertexShader,
  nucleusFragmentShader,
};
