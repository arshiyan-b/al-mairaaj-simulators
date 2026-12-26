import React, { useEffect, useMemo, useRef } from "react";
import { useFrame } from "@react-three/fiber";
import * as THREE from "three";
import { Camera, Studio, Tag } from "../../ui/lab3d";
import Disc, { ringGeometry } from "./Disc";
import { LAYERS, R_END, R_START, radiusAt, rpmAt } from "./data";

const R = 2; // scene units for a 60 mm disc
const TURNS = 14; // drawn; a real CD has more than 20,000
const unit = (mm) => (mm / 60) * R;

/** One spiral track, and the laser following it from the centre outwards. */
export function Spiral({ player }) {
  const disc = useRef(), spot = useRef();
  const track = useMemo(() => {
    const pts = [];
    for (let i = 0; i <= TURNS * 90; i++) {
      const t = i / (TURNS * 90), a = t * TURNS * Math.PI * 2, r = unit(radiusAt(t));
      pts.push(new THREE.Vector3(Math.cos(a) * r, 0, Math.sin(a) * r));
    }
    return new THREE.TubeGeometry(new THREE.CatmullRomCurve3(pts), TURNS * 120, 0.011, 5);
  }, []);
  useEffect(() => () => track.dispose(), [track]);

  useFrame((_, dt) => {
    const p = player.current;
    // Turning the disc moves the laser along the spiral, one gap per turn.
    if (p.playing) p.part = Math.min(1, p.part + (Math.min(dt, 0.05) * (rpmAt(p.part) / 60) * 0.16) / TURNS);
    if (p.part >= 1) p.playing = false;
    // The point of the spiral at this radius is brought round to the laser.
    disc.current.rotation.y = p.part * TURNS * Math.PI * 2;
    spot.current.position.x = unit(radiusAt(p.part));
  });

  return (
    <>
      <Backdrop />
      <Camera view={{ at: [0.4, 5.6, 3.6], look: [0, 0, 0] }} viewKey="spiral" width={4.8} />
      <group ref={disc}>
        <Disc r={R} strength={0.16} look={{ color: "#5d7074", roughness: 0.35 }} />
        <mesh geometry={track} position-y={0.03}><meshStandardMaterial color="#eaf3f1" emissive="#eaf3f1" emissiveIntensity={0.25} /></mesh>
      </group>
      <group ref={spot} position-y={0.05}>
        <mesh><sphereGeometry args={[0.05, 20, 14]} /><meshBasicMaterial color="#ff5a3c" toneMapped={false} /></mesh>
        <mesh rotation-x={-Math.PI / 2} position-y={0.01}><ringGeometry args={[0.09, 0.12, 36]} /><meshBasicMaterial color="#f2b441" toneMapped={false} /></mesh>
        <mesh position-y={-0.6}><cylinderGeometry args={[0.03, 0.12, 1.1, 24, 1, true]} /><meshBasicMaterial color="#ff5a3c" transparent opacity={0.5} depthWrite={false} blending={THREE.AdditiveBlending} toneMapped={false} /></mesh>
        <Tag at={[0, 0.3, 0]} strong>Laser</Tag>
      </group>
      <Tag at={[unit(R_START) * -0.55, 0.12, 0]}>Starts here</Tag>
      <Tag at={[0, 0.1, unit(R_END) + 0.12]}>Ends at the edge</Tag>
    </>
  );
}

const SLICES = {
  label: { y: 1.25, h: 0.02, color: "#0f766e", metalness: 0, roughness: 0.6 },
  lacquer: { y: 0.62, h: 0.03, color: "#9fe6d6", metalness: 0, roughness: 0.1, transparent: true, opacity: 0.22 },
  metal: { y: 0, h: 0.02 },
  plastic: { y: -0.7, h: 0.16, color: "#8fd0e6", metalness: 0, roughness: 0.05, transparent: true, opacity: 0.3 },
};

/** The disc pulled apart into its layers. */
export function Layers({ selected, onSelect }) {
  const geo = useMemo(() => Object.fromEntries(Object.entries(SLICES).map(([id, s]) => [id, ringGeometry(id === "plastic" ? R * 0.125 : R * 0.36, R, s.h)])), []);
  useEffect(() => () => Object.values(geo).forEach((g) => g.dispose()), [geo]);
  const refs = useRef({});
  const open = useRef(0);
  useFrame((_, dt) => {
    open.current += (1 - open.current) * (1 - Math.exp(-Math.min(dt, 0.05) * 4));
    for (const [id, s] of Object.entries(SLICES)) if (refs.current[id]) refs.current[id].position.y = s.y * open.current;
  });
  return (
    <>
      <Backdrop />
      <Camera view={{ at: [2.6, 2.5, 6], look: [0, 0.2, 0] }} viewKey="layers" width={5} />
      {LAYERS.map(({ id, name }) => {
        const { y, h, ...material } = SLICES[id];
        const on = selected === id;
        return (
          <group key={id} ref={(g) => (refs.current[id] = g)} onClick={(e) => { if (e.delta > 6) return; e.stopPropagation(); onSelect(id); }}>
            {id === "metal"
              ? <Disc r={R} strength={0.6} look={{ emissive: "#ffb52e", emissiveIntensity: on ? 0.25 : 0 }} />
              : <mesh geometry={geo[id]}><meshStandardMaterial side={THREE.DoubleSide} depthWrite={!material.transparent} emissive="#ffb52e" emissiveIntensity={on ? 0.25 : 0} {...material} /></mesh>}
            <Tag at={[-R * 0.72, 0.05, R * 0.72]} strong={on}>{name}</Tag>
          </group>
        );
      })}
      <mesh position={[1.35, -1.55, 0.6]}><cylinderGeometry args={[0.015, 0.16, 1.5, 24, 1, true]} /><meshBasicMaterial color="#ff5a3c" transparent opacity={0.55} depthWrite={false} blending={THREE.AdditiveBlending} toneMapped={false} /></mesh>
      <Tag at={[1.35, -2.4, 0.6]}>Laser comes from below</Tag>
    </>
  );
}

function Backdrop() {
  return (
    <>
      <color attach="background" args={["#062627"]} />
      <ambientLight intensity={0.45} />
      <directionalLight position={[3, 8, 4]} intensity={1.7} color="#fff4e0" />
      <Studio />
    </>
  );
}
