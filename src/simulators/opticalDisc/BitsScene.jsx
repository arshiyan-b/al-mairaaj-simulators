import React, { useEffect, useMemo, useRef } from "react";
import { useFrame } from "@react-three/fiber";
import { Html } from "@react-three/drei";
import * as THREE from "three";
import { Camera, Studio, Tag } from "../../ui/lab3d";
import { bitsOf, levelsOf } from "./data";

const W = 0.92; // one bit along the track
const PAD = 7; // plain track either side of the eight bits
const DEEP = 0.3; // how far a pit goes down
const DEPTH = 1.1;
const LENS = -2.05, SPLIT = -2.95, LASER = -3.75, SENSOR = 1.75;
const X0 = -PAD * W, X1 = (8 + PAD) * W;

// The line between plastic and metal, from left to right.
function surface(levels) {
  const pts = [[X0, 0]];
  let pit = false;
  [...levels, false].forEach((next, i) => {
    if (next !== pit) pts.push([i * W - 0.03, pit ? -DEEP : 0], [i * W + 0.03, next ? -DEEP : 0]);
    pit = next;
  });
  return [...pts, [X1, 0]];
}
const slab = (below, above) => {
  const s = new THREE.Shape();
  [...below, ...[...above].reverse()].forEach(([x, y], i) => (i ? s.lineTo(x, y) : s.moveTo(x, y)));
  s.closePath();
  return new THREE.ExtrudeGeometry(s, { depth: DEPTH, bevelEnabled: false }).translate(0, 0, -DEPTH / 2);
};
const flat = (y) => [[X0, y], [X1, y]];

/**
 * One track cut down the middle, passing over the laser. The disc is the
 * usual way up: pits are hollows in the plastic, filled with metal, and the
 * laser arrives from below.
 */
export default function BitsScene({ char, writing, run, onBit }) {
  const bits = useMemo(() => bitsOf(char), [char]);
  const levels = useMemo(() => levelsOf(bits), [bits]);
  const strip = useRef(), up = useRef(), down = useRef(), sensor = useRef(), sent = useRef(), back = useRef();
  const burns = useRef([]);
  const state = useRef({ x: 0, last: null, run: null, glow: 1 });

  const geo = useMemo(() => {
    const line = surface(writing ? bits.map(() => false) : levels);
    const raised = line.map(([x, y]) => [x, y + 0.1]);
    return {
      plastic: slab(flat(-1.05), line),
      metal: slab(line, raised),
      lacquer: slab(raised, flat(0.24)),
      label: slab(flat(0.24), flat(0.31)),
    };
  }, [bits, levels, writing]);
  useEffect(() => () => Object.values(geo).forEach((g) => g.dispose()), [geo]);

  useFrame((_, dt) => {
    const s = state.current;
    if (s.run !== run) { s.x = 0; s.last = null; s.run = run; }
    s.x = Math.min(9.4 * W, s.x + Math.min(dt, 0.05) * 0.8);
    const at = s.x - W * 0.5; // where on the strip the laser is
    strip.current.position.x = -at;

    const i = Math.floor(at / W);
    const active = at >= 0 && i < 8 ? i : null;
    if (active !== s.last) { s.last = active; onBit(active, i >= 8); }

    const pit = active !== null && levels[active];
    const burning = writing && pit;
    const target = writing ? (burning ? 0.25 : 0.55) : pit ? 0.12 : 1;
    s.glow += (target - s.glow) * 0.3;

    burns.current.forEach((b, k) => {
      if (!b) return;
      const part = THREE.MathUtils.clamp(at / W - k, 0, 1);
      b.visible = levels[k] && part > 0;
      b.scale.x = Math.max(0.001, part);
      b.position.x = k * W + (part * W) / 2;
    });

    up.current.material.opacity = burning ? 0.85 : 0.34;
    down.current.material.opacity = s.glow * 0.5;
    sensor.current.material.emissiveIntensity = s.glow * 1.6;
    const t = performance.now() / 1000;
    sent.current.children.forEach((b, k) => {
      const p = (t * 0.55 + k / 6) % 1;
      b.position.set(-0.07, LASER + 0.2 + p * -(LASER + 0.2) - 0.02, 0);
    });
    back.current.children.forEach((b, k) => {
      const p = ((t * 0.5 + k / 7) % 1) * (-SPLIT + SENSOR);
      if (p < -SPLIT) b.position.set(0.07, -p, 0);
      else b.position.set(0.07 + (p + SPLIT), SPLIT, 0);
      b.scale.setScalar(0.25 + s.glow * 0.9);
      b.material.opacity = 0.15 + s.glow * 0.85;
    });
  });

  return (
    <>
      <color attach="background" args={["#062627"]} />
      <ambientLight intensity={0.6} />
      <directionalLight position={[4, 6, 7]} intensity={2} color="#fff4e0" />
      <Studio />
      <Camera view={{ at: [1.5, -0.7, 8.8], look: [0.1, -1.65, 0] }} viewKey="bits" width={5.6} maxPolarAngle={Math.PI * 0.62} minPolarAngle={0.5} />

      <group ref={strip}>
        <mesh geometry={geo.metal}><meshStandardMaterial color="#eef4f5" metalness={0.35} roughness={0.35} emissive="#cfdcdf" emissiveIntensity={0.35} side={THREE.DoubleSide} /></mesh>
        <mesh geometry={geo.lacquer}><meshStandardMaterial color="#5f8d92" roughness={0.5} /></mesh>
        <mesh geometry={geo.label}><meshStandardMaterial color="#0f9b8c" roughness={0.6} /></mesh>
        <mesh geometry={geo.plastic} renderOrder={2}><meshStandardMaterial color="#a9dbe6" roughness={0.08} transparent opacity={0.24} depthWrite={false} /></mesh>
        {writing && (
          <>
            <mesh position={[(X0 + X1) / 2, -0.05, 0]}><boxGeometry args={[X1 - X0, 0.1, DEPTH + 0.01]} /><meshStandardMaterial color="#46b98c" roughness={0.4} emissive="#46b98c" emissiveIntensity={0.25} /></mesh>
            {levels.map((_, i) => (
              <mesh key={i} ref={(m) => (burns.current[i] = m)} position-y={-0.055}><boxGeometry args={[W, 0.13, DEPTH + 0.03]} /><meshStandardMaterial color="#10231d" roughness={0.9} /></mesh>
            ))}
          </>
        )}
        {bits.map((_, i) => (i ? <mesh key={i} position={[i * W, -0.36, DEPTH / 2 + 0.015]}><boxGeometry args={[0.012, 0.62, 0.005]} /><meshBasicMaterial color="#eaf3f1" transparent opacity={0.35} /></mesh> : null))}
        {bits.map((b, i) => (
          <Html key={`${char}${i}`} position={[i * W + W / 2, -0.62, DEPTH / 2 + 0.02]} center zIndexRange={[4, 0]} style={{ pointerEvents: "none" }}><span className="scene-label block text-center !text-base">{b}</span></Html>
        ))}
        {!writing && levels.map((pit, i) => (
          <Html key={i} position={[i * W + W / 2, -0.9, DEPTH / 2 + 0.02]} center zIndexRange={[4, 0]} style={{ pointerEvents: "none" }}><span className="scene-label !text-haze">{pit ? "Pit" : "Land"}</span></Html>
        ))}
      </group>

      {/* Laser, splitter, lens and light sensor. */}
      <mesh ref={up} position-y={LENS / 2 - 0.02}><cylinderGeometry args={[0.05, 0.42, -LENS - 0.04, 36, 1, true]} /><meshBasicMaterial color="#ff5a3c" transparent depthWrite={false} side={THREE.DoubleSide} blending={THREE.AdditiveBlending} toneMapped={false} /></mesh>
      <mesh ref={down} position-y={LENS / 2 - 0.02}><cylinderGeometry args={[0.04, 0.24, -LENS - 0.04, 36, 1, true]} /><meshBasicMaterial color="#ffd9a0" transparent depthWrite={false} side={THREE.DoubleSide} blending={THREE.AdditiveBlending} toneMapped={false} /></mesh>
      <mesh position-y={LENS} scale-y={0.26}><sphereGeometry args={[0.5, 40, 24]} /><meshStandardMaterial color="#bfe6ff" roughness={0.03} transparent opacity={0.55} /></mesh>
      <mesh position-y={SPLIT}><boxGeometry args={[0.62, 0.62, 0.62]} /><meshStandardMaterial color="#cfeeea" roughness={0.05} transparent opacity={0.28} depthWrite={false} /></mesh>
      <mesh position-y={SPLIT} rotation-z={Math.PI / 4}><boxGeometry args={[0.02, 0.84, 0.6]} /><meshStandardMaterial color="#eaf3f1" transparent opacity={0.5} metalness={0.6} roughness={0.1} /></mesh>
      <mesh position-y={LASER}><cylinderGeometry args={[0.2, 0.26, 0.36, 32]} /><meshStandardMaterial color="#d08a4a" metalness={0.9} roughness={0.3} /></mesh>
      <group position={[SENSOR, SPLIT, 0]}>
        <mesh position-x={0.12}><boxGeometry args={[0.2, 0.56, 0.56]} /><meshStandardMaterial color="#22343a" roughness={0.5} /></mesh>
        <mesh ref={sensor}><boxGeometry args={[0.05, 0.38, 0.38]} /><meshStandardMaterial color="#3a2f18" emissive="#f2b441" /></mesh>
      </group>
      <group ref={sent}>{Array.from({ length: 6 }, (_, i) => <mesh key={i}><sphereGeometry args={[0.035, 12, 8]} /><meshBasicMaterial color="#ff8a6e" toneMapped={false} /></mesh>)}</group>
      <group ref={back}>{Array.from({ length: 7 }, (_, i) => <mesh key={i}><sphereGeometry args={[0.045, 12, 8]} /><meshBasicMaterial color="#ffe2a8" transparent toneMapped={false} /></mesh>)}</group>

      <Tag at={[-0.75, LASER, 0]}>Laser</Tag>
      <Tag at={[-0.85, LENS, 0]}>Lens</Tag>
      <Tag at={[SENSOR + 0.1, SPLIT - 0.5, 0]}>Light sensor</Tag>
    </>
  );
}
