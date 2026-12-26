import React, { useMemo, useRef } from "react";
import { useFrame } from "@react-three/fiber";
import * as THREE from "three";
import { Html } from "@react-three/drei";
import { Camera, Studio } from "../../ui/lab3d";

const W = 0.92; // width of one bit on the track
const PAD = 3; // blank areas either side of the eight bits

export const bitsOf = (char) => char.charCodeAt(0).toString(2).padStart(8, "0").slice(-8).split("").map(Number);

/** The write head as an electromagnet, magnetising the track one bit at a time. */
export default function Magnetism({ char, writing, run, onBit }) {
  const bits = useMemo(() => bitsOf(char), [char]);
  const strip = useRef();
  const cells = useRef([]);
  const glow = useRef();
  const flow = useRef();
  const state = useRef({ x: 0, last: null, run: null });

  const core = useMemo(() => {
    // A C-shaped iron core with a narrow gap at the bottom.
    const s = new THREE.Shape();
    s.moveTo(-0.13, 0).lineTo(-0.5, 0.45).lineTo(-0.85, 0.7).lineTo(-0.85, 2.0).lineTo(0.85, 2.0).lineTo(0.85, 0.7).lineTo(0.5, 0.45).lineTo(0.13, 0);
    s.lineTo(0.06, 0.32).lineTo(0.42, 0.85).lineTo(0.42, 1.6).lineTo(-0.42, 1.6).lineTo(-0.42, 0.85).lineTo(-0.06, 0.32).closePath();
    return new THREE.ExtrudeGeometry(s, { depth: 0.5, bevelEnabled: true, bevelSize: 0.025, bevelThickness: 0.025, bevelSegments: 3 }).translate(0, 0, -0.25);
  }, []);
  const coil = useMemo(() => {
    const pts = [];
    for (let i = 0; i <= 260; i++) {
      const t = i / 260, a = t * Math.PI * 2 * 9;
      pts.push(new THREE.Vector3(-0.36 + t * 0.72, 1.8 + Math.sin(a) * 0.33, Math.cos(a) * 0.42));
    }
    return new THREE.CatmullRomCurve3(pts);
  }, []);
  const tube = useMemo(() => new THREE.TubeGeometry(coil, 360, 0.032, 8), [coil]);

  useFrame((_, dt) => {
    const s = state.current;
    if (s.run !== run) { s.x = 0; s.last = null; s.run = run; }
    const total = (bits.length + 1.4) * W;
    s.x = Math.min(total, s.x + Math.min(dt, 0.05) * 0.8);
    strip.current.position.x = W * 0.7 - s.x;

    const under = Math.floor((s.x - W * 0.2) / W);
    const active = under >= 0 && under < bits.length ? under : null;
    if (active !== s.last) { s.last = active; onBit(active, under >= bits.length); }

    cells.current.forEach((cell, i) => {
      if (!cell) return;
      const written = !writing || i < under || (i === under && (s.x - W * 0.2) / W - under > 0.5);
      const angle = written ? (bits[i] ? 0 : Math.PI) : [1.1, 2.4, -0.8, 1.9, -1.6, 0.6, -2.2, 1.4][i];
      cell.rotation.y += (angle - cell.rotation.y) * 0.18;
      cell.children[2].material.color.set(written ? (bits[i] ? "#f2b441" : "#58c7ba") : "#4a6665");
    });
    const on = active !== null;
    const direction = on ? (bits[active] ? 1 : -1) : 0;
    glow.current.material.opacity += ((on ? 0.55 : 0) - glow.current.material.opacity) * 0.2;
    glow.current.material.color.set(direction > 0 ? "#f2b441" : "#58c7ba");
    flow.current.children.forEach((bead, i) => {
      const t = (((i / 14 + (performance.now() / 5200) * (direction || 0.0001)) % 1) + 1) % 1;
      bead.position.copy(coil.getPointAt(t));
      bead.visible = on;
    });
  });

  return (
    <>
      <color attach="background" args={["#062627"]} />
      <ambientLight intensity={0.5} />
      <directionalLight position={[4, 7, 6]} intensity={2.2} color="#fff4e0" />
      <Studio />
      <Camera view={{ at: [1.6, 2.3, 7.4], look: [0, 0.75, 0] }} viewKey="magnet" width={7} />

      <group position-y={0.12}>
        <mesh geometry={core}><meshStandardMaterial color="#93a3a6" metalness={0.85} roughness={0.35} /></mesh>
        <mesh geometry={tube}><meshStandardMaterial color="#d08a4a" metalness={0.9} roughness={0.28} /></mesh>
        <group ref={flow}>{Array.from({ length: 14 }, (_, i) => <mesh key={i}><sphereGeometry args={[0.055, 12, 10]} /><meshBasicMaterial color="#fff2c4" toneMapped={false} /></mesh>)}</group>
        {/* The field where it spills out of the gap into the track. */}
        <mesh ref={glow} position-y={-0.02} scale={[1.2, 0.55, 1.1]}><sphereGeometry args={[0.34, 24, 16]} /><meshBasicMaterial transparent opacity={0} depthWrite={false} blending={THREE.AdditiveBlending} toneMapped={false} /></mesh>
      </group>

      <mesh position-y={-0.42}><boxGeometry args={[16, 0.3, 1.3]} /><meshStandardMaterial color="#5c6d70" metalness={0.7} roughness={0.4} /></mesh>
      <group ref={strip} position-y={-0.2}>
        {bits.map((bit, i) => (
          <group key={`${char}${i}`} position-x={i * W + W / 2}>
            <mesh><boxGeometry args={[W - 0.05, 0.13, 1.15]} /><meshStandardMaterial color="#22403f" roughness={0.6} /></mesh>
            <group ref={(g) => (cells.current[i] = g)} position-y={0.11}>
              <mesh position-x={-0.1} rotation-z={Math.PI / 2}><cylinderGeometry args={[0.045, 0.045, 0.36, 12]} /><meshStandardMaterial color="#dfe9e7" /></mesh>
              <mesh position-x={0.18} rotation-z={-Math.PI / 2}><coneGeometry args={[0.12, 0.2, 20]} /><meshStandardMaterial color="#dfe9e7" /></mesh>
              <mesh position-y={-0.035} rotation-x={-Math.PI / 2}><circleGeometry args={[0.36, 40]} /><meshStandardMaterial color="#4a6665" roughness={0.5} /></mesh>
            </group>
            <Html position={[0, -0.05, 0.75]} center zIndexRange={[4, 0]} style={{ pointerEvents: "none" }}><span className="scene-label !text-base">{bit}</span></Html>
          </group>
        ))}
        {Array.from({ length: PAD * 2 }, (_, i) => (
          <mesh key={i} position-x={(i < PAD ? -i - 1 : i - PAD + bits.length) * W + W / 2}><boxGeometry args={[W - 0.05, 0.13, 1.15]} /><meshStandardMaterial color="#1a3231" roughness={0.7} /></mesh>
        ))}
      </group>
    </>
  );
}
