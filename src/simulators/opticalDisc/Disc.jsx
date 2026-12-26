import React, { useEffect, useMemo } from "react";
import * as THREE from "three";

// The rainbow on a disc is real physics: the track is so fine that it works
// as a diffraction grating. For each light, this finds which wavelengths add
// up in the direction of the camera.
const rainbow = () =>
  new THREE.ShaderMaterial({
    transparent: true, depthWrite: false, blending: THREE.AdditiveBlending, side: THREE.DoubleSide,
    uniforms: { uStrength: { value: 0.55 } },
    vertexShader: `varying vec3 vW, vT; void main() {
      vec4 w = modelMatrix * vec4(position, 1.0); vW = w.xyz;
      vT = mat3(modelMatrix) * vec3(position.x, 0.0, position.z);
      gl_Position = projectionMatrix * viewMatrix * w; }`,
    fragmentShader: `precision highp float; varying vec3 vW, vT; uniform float uStrength;
      vec3 colour(float w) {
        float r = exp(-pow((w - 612.0) / 44.0, 2.0)) + 0.3 * exp(-pow((w - 425.0) / 22.0, 2.0));
        float g = exp(-pow((w - 545.0) / 40.0, 2.0));
        float b = exp(-pow((w - 460.0) / 30.0, 2.0));
        return vec3(r, g, b);
      }
      vec3 grating(vec3 light, vec3 view, vec3 across) {
        float u = abs(dot(normalize(light - vW), across) + dot(view, across));
        vec3 c = vec3(0.0);
        for (int n = 1; n <= 3; n++) c += colour(u * 1600.0 / float(n)) / float(n);
        return c;
      }
      void main() {
        vec3 view = normalize(cameraPosition - vW), across = normalize(vT);
        vec3 c = grating(vec3(3.0, 9.0, 4.0), view, across) + 0.7 * grating(vec3(-6.0, 5.0, -3.0), view, across) + 0.5 * grating(vec3(2.0, -7.0, 5.0), view, across);
        gl_FragColor = vec4(c * uStrength, 1.0);
      }`,
  });

export function ringGeometry(inner, outer, thick) {
  const t = thick / 2;
  return new THREE.LatheGeometry([[inner, -t], [outer - t, -t], [outer, 0], [outer - t, t], [inner, t], [inner, -t]].map(([x, y]) => new THREE.Vector2(x, y)), 128);
}

/** A disc of radius `r`, lying flat, with its data band and clear centre. */
export default function Disc({ r = 1.5, bind = {}, look = {}, strength = 0.55 }) {
  const parts = useMemo(() => ({
    body: ringGeometry(r * 0.38, r, 0.03),
    hub: ringGeometry(r * 0.125, r * 0.38, 0.03),
    band: new THREE.RingGeometry(r * 0.4, r * 0.975, 160, 1).rotateX(-Math.PI / 2),
    glow: rainbow(),
  }), [r]);
  useEffect(() => () => Object.values(parts).forEach((p) => p.dispose()), [parts]);
  parts.glow.uniforms.uStrength.value = strength;

  return (
    <group>
      <mesh geometry={parts.body} {...bind}><meshStandardMaterial color="#aebcc0" metalness={1} roughness={0.2} side={THREE.DoubleSide} {...look} /></mesh>
      <mesh geometry={parts.hub} {...bind}><meshStandardMaterial color="#cfe4e2" metalness={0.1} roughness={0.15} transparent opacity={0.45} side={THREE.DoubleSide} /></mesh>
      <mesh geometry={parts.band} material={parts.glow} position-y={0.018} />
      <mesh geometry={parts.band} material={parts.glow} position-y={-0.018} />
    </group>
  );
}
