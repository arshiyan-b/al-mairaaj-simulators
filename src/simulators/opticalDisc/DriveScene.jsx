import React, { useEffect, useMemo, useRef, useState } from "react";
import { useFrame } from "@react-three/fiber";
import { RoundedBox } from "@react-three/drei";
import * as THREE from "three";
import { mergeGeometries } from "three/examples/jsm/utils/BufferGeometryUtils.js";
import { Camera, Studio, Tag } from "../../ui/lab3d";
import { getQuality, prefersReducedMotion } from "../../lib/quality";
import Disc from "./Disc";
import { PARTS } from "./data";

const R = 1.5;
const W = 3.7, D = 3.9;

function rounded(w, d, r) {
  const s = new THREE.Shape();
  const x = w / 2, y = d / 2;
  s.moveTo(-x + r, -y).lineTo(x - r, -y).quadraticCurveTo(x, -y, x, -y + r).lineTo(x, y - r).quadraticCurveTo(x, y, x - r, y);
  return s.lineTo(-x + r, y).quadraticCurveTo(-x, y, -x, y - r).lineTo(-x, -y + r).quadraticCurveTo(-x, -y, -x + r, -y);
}
const extrude = (shape, depth, bevel = 0) =>
  new THREE.ExtrudeGeometry(shape, { depth, bevelEnabled: bevel > 0, bevelSize: bevel, bevelThickness: bevel, bevelSegments: 3, curveSegments: 40 }).rotateX(-Math.PI / 2);

function build() {
  const wall = rounded(W, D, 0.08);
  // Open at the front (+z), where the tray comes out.
  const inside = new THREE.Path();
  inside.moveTo(-W / 2 + 0.06, -D / 2).lineTo(W / 2 - 0.06, -D / 2).lineTo(W / 2 - 0.06, D / 2 - 0.06).lineTo(-W / 2 + 0.06, D / 2 - 0.06).closePath();
  const sides = [
    new THREE.BoxGeometry(0.06, 0.72, D).translate(-W / 2, 0.02, 0),
    new THREE.BoxGeometry(0.06, 0.72, D).translate(W / 2, 0.02, 0),
    new THREE.BoxGeometry(W, 0.72, 0.06).translate(0, 0.02, -D / 2),
  ];

  // The tray: a plate with a dish for the disc and a slot for the laser.
  // Shapes are drawn with y pointing to the back, so the slot goes to -y.
  const slot = () => {
    const p = new THREE.Path();
    return p.moveTo(-0.42, 0.42).lineTo(0.42, 0.42).lineTo(0.42, -1.42).lineTo(-0.42, -1.42).closePath();
  };
  const plate = rounded(3.4, 3.7, 0.12);
  plate.holes.push(slot());
  const rim = rounded(3.4, 3.7, 0.12);
  rim.holes.push(new THREE.Path().absarc(0, 0, R + 0.06, 0, Math.PI * 2, true));

  const chips = [];
  [[-1.1, 0.9, 0.5, 0.5], [-1.2, -0.6, 0.35, 0.6], [1.1, -0.9, 0.6, 0.35], [1.2, 0.5, 0.3, 0.3], [0.9, 1.3, 0.45, 0.25]].forEach(([x, z, w, d]) => chips.push(new THREE.BoxGeometry(w, 0.07, d).translate(x, 0, z)));
  const thread = [];
  for (let i = 0; i < 26; i++) thread.push(new THREE.TorusGeometry(0.05, 0.012, 6, 14).translate(0.62, 0, -0.2 + i * 0.066));

  return {
    floor: extrude(wall, 0.04),
    lid: extrude(rounded(W, D, 0.08), 0.04, 0.012),
    sides: mergeGeometries(sides),
    tray: mergeGeometries([extrude(plate, 0.05), extrude(rim, 0.06).translate(0, 0.05, 0)]),
    rails: mergeGeometries([-0.52, 0.62].map((x) => new THREE.CylinderGeometry(0.032, 0.032, 1.9, 16).rotateX(Math.PI / 2).translate(x, 0, 0.6))),
    thread: mergeGeometries(thread),
    chips: mergeGeometries(chips),
  };
}

const COLOURS = { disc: "#aebcc0", laser: "#33474a", rails: "#b9c6c8", spindle: "#8c9a9d", tray: "#2c4144", board: "#12694f", case: "#6b7c80" };

export default function DriveScene({ view, selected, onSelect }) {
  const geo = useMemo(build, []);
  useEffect(() => () => Object.values(geo).forEach((g) => g.dispose()), [geo]);
  const { shadows } = getQuality();
  const [hovered, setHovered] = useState(null);
  const lid = useRef(), tray = useRef(), disc = useRef(), spin = useRef(), sled = useRef(), board = useRef(), beam = useRef(), mech = useRef();
  const ease = useRef({ lid: 0, out: 0, spread: 0, speed: 0, t: 0 });

  useFrame((_, dt) => {
    const step = Math.min(dt, 0.05), k = 1 - Math.exp(-step * 5), e = ease.current;
    e.lid += ((view === "tray" ? 0 : 1) - e.lid) * k;
    e.out += ((view === "tray" ? 1 : 0) - e.out) * k;
    e.spread += ((view === "spread" ? 1 : 0) - e.spread) * k;
    e.speed += ((view === "tray" || prefersReducedMotion() ? 0 : 1) - e.speed) * k;
    e.t += step * e.speed;
    lid.current.position.set(0, 0.39 + e.lid * 0.5 + e.spread * 2.2, -e.lid * 4.4);
    lid.current.visible = e.lid < 0.97;
    tray.current.position.set(0, 0.02 + e.spread * 0.95, e.out * 2.7);
    disc.current.position.set(0, 0.17 + e.spread * 1.75 + e.out * 0.02, e.out * 2.7);
    spin.current.rotation.y -= step * 7 * e.speed;
    mech.current.position.y = e.spread * 0.35;
    sled.current.position.z = 0.95 + 0.38 * Math.sin(e.t * 0.7);
    board.current.position.y = -0.3 - e.spread * 0.75;
    beam.current.material.opacity = 0.75 * e.speed;
    beam.current.scale.y = 0.18 + e.spread * 1.35;
    beam.current.position.y = beam.current.scale.y / 2 + 0.05;
  });

  const bind = (id) => ({
    castShadow: true, receiveShadow: true,
    onClick: (e) => { if (e.delta > 6) return; e.stopPropagation(); onSelect(id); },
    onPointerOver: (e) => { e.stopPropagation(); setHovered(id); document.body.style.cursor = "pointer"; },
    onPointerOut: () => { setHovered(null); document.body.style.cursor = "auto"; },
  });
  const look = (id, extra = {}) => {
    const on = selected === id;
    return { color: selected && !on ? "#3f5253" : COLOURS[id], metalness: 0.6, roughness: 0.4, emissive: "#ffb52e", emissiveIntensity: on ? 0.3 : hovered === id ? 0.12 : 0, ...extra };
  };

  const eye = {
    playing: { at: [3.2, 4.6, 5.4], look: [0, 0, 0.1] },
    tray: { at: [4.4, 3.5, 7.4], look: [0, -0.1, 1.5] },
    spread: { at: [4.2, 3.0, 6.8], look: [0, 0.45, 0.1] },
  }[view];

  return (
    <>
      <color attach="background" args={["#062627"]} />
      <fog attach="fog" args={["#062627", 10, 21]} />
      <ambientLight intensity={0.3} />
      <directionalLight
        position={[3, 8, 4]} intensity={1.5} color="#fff4e0" castShadow={shadows} shadow-mapSize={[2048, 2048]} shadow-bias={-0.0004} shadow-normalBias={0.02}
        shadow-camera-left={-5} shadow-camera-right={5} shadow-camera-top={5} shadow-camera-bottom={-5}
      />
      <Studio />
      <Camera view={eye} viewKey={view} width={view === "tray" ? 7.6 : view === "spread" ? 6.6 : 5.4} />

      <group>
        <mesh geometry={geo.floor} position-y={-0.36} receiveShadow><meshStandardMaterial color={COLOURS.case} metalness={0.7} roughness={0.4} /></mesh>
        <mesh geometry={geo.sides} castShadow receiveShadow><meshStandardMaterial color={COLOURS.case} metalness={0.7} roughness={0.4} /></mesh>
        <mesh ref={lid} geometry={geo.lid} castShadow><meshStandardMaterial color="#7e8f93" metalness={0.75} roughness={0.35} /></mesh>

        <group ref={board}>
          <RoundedBox args={[W - 0.3, 0.05, D - 0.3]} radius={0.02} {...bind("board")}><meshStandardMaterial {...look("board", { metalness: 0, roughness: 0.8, envMapIntensity: 0.25 })} /></RoundedBox>
          <mesh geometry={geo.chips} position-y={0.055}><meshStandardMaterial color="#16211f" roughness={0.5} /></mesh>
        </group>

        {/* Spindle, rails and laser stay put when the tray comes out. */}
        <group ref={mech} position-y={0}>
          <mesh position-y={-0.1} {...bind("spindle")}><cylinderGeometry args={[0.36, 0.38, 0.26, 48]} /><meshStandardMaterial {...look("spindle", { metalness: 0.85, roughness: 0.3 })} /></mesh>
          <mesh position-y={0.08} {...bind("spindle")}><cylinderGeometry args={[0.24, 0.26, 0.12, 40]} /><meshStandardMaterial {...look("spindle", { color: selected && selected !== "spindle" ? "#3f5253" : "#22343a", roughness: 0.6 })} /></mesh>
          <mesh position-y={0.2} {...bind("spindle")}><cylinderGeometry args={[0.13, 0.17, 0.14, 32]} /><meshStandardMaterial {...look("spindle", { metalness: 0.85, roughness: 0.3 })} /></mesh>
          <mesh geometry={geo.rails} position-y={-0.14} {...bind("rails")}><meshStandardMaterial {...look("rails", { metalness: 0.95, roughness: 0.2 })} /></mesh>
          <mesh geometry={geo.thread} position-y={-0.14} {...bind("rails")}><meshStandardMaterial {...look("rails", { metalness: 0.9 })} /></mesh>
          <mesh position={[0.62, -0.14, -0.52]} rotation-x={Math.PI / 2} {...bind("rails")}><cylinderGeometry args={[0.14, 0.14, 0.4, 28]} /><meshStandardMaterial {...look("rails")} /></mesh>
          <group ref={sled} position-y={-0.08}>
            <RoundedBox args={[1.34, 0.17, 0.46]} radius={0.05} position-y={-0.05} {...bind("laser")}><meshStandardMaterial {...look("laser")} /></RoundedBox>
            <mesh position-y={0.06} {...bind("laser")}><cylinderGeometry args={[0.16, 0.18, 0.07, 36]} /><meshStandardMaterial {...look("laser", { color: selected && selected !== "laser" ? "#3f5253" : "#d08a4a", metalness: 0.9 })} /></mesh>
            <mesh position-y={0.09} scale-y={0.45}><sphereGeometry args={[0.115, 28, 16]} /><meshStandardMaterial color="#9fd8ff" metalness={0.2} roughness={0.05} emissive="#ff5a3c" emissiveIntensity={0.35} /></mesh>
            <mesh ref={beam}><cylinderGeometry args={[0.012, 0.07, 1, 20, 1, true]} /><meshBasicMaterial color="#ff5a3c" transparent depthWrite={false} side={THREE.DoubleSide} blending={THREE.AdditiveBlending} toneMapped={false} /></mesh>
          </group>
        </group>

        <group ref={tray}>
          <mesh geometry={geo.tray} {...bind("tray")}><meshStandardMaterial {...look("tray", { metalness: 0.1, roughness: 0.6 })} /></mesh>
          <RoundedBox args={[W + 0.04, 0.5, 0.1]} radius={0.03} position={[0, 0, D / 2]} {...bind("tray")}><meshStandardMaterial {...look("tray", { metalness: 0.1, roughness: 0.55 })} /></RoundedBox>
          <mesh position={[1.35, -0.06, D / 2 + 0.06]}><boxGeometry args={[0.32, 0.07, 0.03]} /><meshStandardMaterial color="#8fa3a6" roughness={0.4} /></mesh>
          <mesh position={[0.95, -0.06, D / 2 + 0.06]}><sphereGeometry args={[0.025, 12, 8]} /><meshBasicMaterial color="#8dff9c" toneMapped={false} /></mesh>
        </group>
        <group ref={disc}><group ref={spin}><Disc r={R} bind={bind("disc")} look={look("disc", { metalness: 1, roughness: 0.2 })} strength={selected && selected !== "disc" ? 0.08 : 0.55} /></group></group>
      </group>

      {view === "playing" && PARTS.filter((p) => (selected ? p.id === selected : p.id === hovered)).map((p) => <Tag key={p.id} at={p.at} strong={p.id === selected}>{p.name}</Tag>)}
      <mesh rotation-x={-Math.PI / 2} position-y={-1.5} receiveShadow>
        <circleGeometry args={[26, 48]} />
        <meshStandardMaterial color="#0b3b3a" roughness={0.9} envMapIntensity={0.2} />
      </mesh>
    </>
  );
}
