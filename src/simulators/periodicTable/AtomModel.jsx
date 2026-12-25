import React, { useEffect, useMemo, useRef } from "react";
import { useFrame } from "@react-three/fiber";
import { OrbitControls, Environment, Lightformer } from "@react-three/drei";
import * as THREE from "three";
import SimCanvas from "../../ui/SimCanvas";
import { shells } from "./electrons";
import { prefersReducedMotion } from "../../lib/quality";

// Protons and neutrons packed into a ball.
function Nucleus({ protons, neutrons }) {
  const ref = useRef();
  const total = protons + neutrons;
  const size = 0.2 * Math.min(1, 2.7 / Math.cbrt(total));
  useEffect(() => {
    const m = new THREE.Matrix4();
    const red = new THREE.Color("#ff6f55"), grey = new THREE.Color("#a9c6c2");
    let p = protons;
    for (let i = 0; i < total; i++) {
      const y = total === 1 ? 0 : 1 - (2 * (i + 0.5)) / total;
      const a = i * 2.39996, q = Math.sqrt(1 - y * y);
      const r = size * Math.cbrt(total) * 0.95 * Math.cbrt(((i * 0.618) % 1) * 0.75 + 0.25) * (total === 1 ? 0 : 1);
      ref.current.setMatrixAt(i, m.makeTranslation(Math.cos(a) * q * r, y * r, Math.sin(a) * q * r));
      // Spread the protons evenly among the neutrons.
      const isProton = p > 0 && (Math.floor(((i + 1) * protons) / total) > Math.floor((i * protons) / total));
      ref.current.setColorAt(i, isProton ? red : grey);
    }
    ref.current.instanceMatrix.needsUpdate = true;
    ref.current.instanceColor.needsUpdate = true;
  }, [protons, total, size]);
  return (
    <instancedMesh ref={ref} args={[null, null, total]}>
      <sphereGeometry args={[size, 18, 14]} />
      <meshStandardMaterial roughness={0.35} />
    </instancedMesh>
  );
}

function Shell({ radius, count, index, color, outermost }) {
  const spin = useRef();
  const electrons = useRef();
  useEffect(() => {
    const m = new THREE.Matrix4();
    for (let i = 0; i < count; i++) {
      const a = (i / count) * Math.PI * 2;
      electrons.current.setMatrixAt(i, m.makeTranslation(Math.cos(a) * radius, Math.sin(a) * radius, 0));
    }
    electrons.current.instanceMatrix.needsUpdate = true;
  }, [count, radius]);
  useFrame((_, dt) => {
    if (!prefersReducedMotion()) spin.current.rotation.z += (Math.min(dt, 0.05) * (index % 2 ? -1 : 1) * 1.1) / (1 + index * 0.45);
  });
  return (
    <group rotation={[-1.05, 0.12 * (index % 2 ? 1 : -1), 0]}>
      <mesh>
        <torusGeometry args={[radius, 0.012, 6, 128]} />
        <meshBasicMaterial color={outermost ? color : "#5e8f8b"} transparent opacity={outermost ? 0.9 : 0.55} />
      </mesh>
      <group ref={spin}>
        <instancedMesh ref={electrons} args={[null, null, count]}>
          <sphereGeometry args={[0.085, 16, 12]} />
          <meshStandardMaterial color={outermost ? color : "#d7ebe8"} emissive={outermost ? color : "#7fb8b2"} emissiveIntensity={0.5} roughness={0.3} />
        </instancedMesh>
      </group>
    </group>
  );
}

export default function AtomModel({ el, color }) {
  const counts = useMemo(() => shells(el.num), [el.num]);
  const neutrons = el.num === 1 ? 0 : Math.round(el.mass) - el.num;
  const outer = 0.95 + (counts.length - 1) * 0.36;
  return (
    <SimCanvas key={counts.length} camera={{ position: [0, 0, outer * 2.7 + 1], fov: 42 }} shadows={false} style={{ touchAction: "pan-y" }}>
      <ambientLight intensity={0.7} />
      <directionalLight position={[3, 4, 5]} intensity={2} />
      <Environment resolution={32} frames={1}>
        <Lightformer form="rect" intensity={2} position={[0, 5, 3]} scale={[6, 4, 1]} />
      </Environment>
      <Nucleus key={el.num} protons={el.num} neutrons={neutrons} />
      {counts.map((n, i) => (
        <Shell key={`${el.num}-${i}`} index={i} count={n} radius={0.95 + i * 0.36} color={color} outermost={i === counts.length - 1} />
      ))}
      <OrbitControls enablePan={false} enableZoom={false} />
    </SimCanvas>
  );
}
