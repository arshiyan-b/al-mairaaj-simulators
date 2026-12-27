import React, { useMemo, useRef, useState } from "react";
import { useFrame } from "@react-three/fiber";
import { RoundedBox } from "@react-three/drei";
import * as THREE from "three";
import SimCanvas from "../ui/SimCanvas";
import LabPage, { Facts } from "../ui/LabPage";
import { Segmented, Slider } from "../ui/controls";
import { Tag } from "../ui/lab3d";
import { Balls, Glass, Graph, P, PartList, Pipe, Result, Stage, tap } from "../ui/kit";
import { photosynthesis } from "../models/biology";

const LAYERS = [
  { id: "cuticle", name: "Waxy cuticle", at: [-2.3, 1.62, 0.9], text: "A thin waterproof layer. It stops the leaf losing too much water, and is clear so light can pass through." },
  { id: "upper", name: "Upper epidermis", at: [-2.3, 1.32, 0.9], text: "One layer of clear cells with no chloroplasts, so light goes straight through to the cells below." },
  { id: "palisade", name: "Palisade mesophyll", at: [-2.3, 0.6, 0.9], text: "Tall cells packed closely near the top, with the most chloroplasts. Most photosynthesis happens here." },
  { id: "spongy", name: "Spongy mesophyll", at: [-2.3, -0.55, 0.9], text: "Rounded cells with large air spaces between them, so carbon dioxide can diffuse quickly to every cell." },
  { id: "vein", name: "Vein", at: [1.35, -0.35, 0.95], text: "Xylem (blue) brings water and mineral ions. Phloem (orange) carries away the sucrose and amino acids that the leaf makes." },
  { id: "stoma", name: "Stoma and guard cells", at: [-0.65, -1.75, 0.95], text: "A stoma is a pore, mostly in the lower surface. Two guard cells open it to let carbon dioxide in, and close it to save water." },
];

function Pond({ distance, rate }) {
  const lamp = useRef(), phase = useRef(0);
  useFrame((_, dt) => { const x = -1.35 - (distance / 100) * 3.1; lamp.current.position.x += (x - lamp.current.position.x) * Math.min(1, dt * 6); phase.current += Math.min(dt, 0.05); });
  const stems = [[-0.25, 0.1], [0.05, -0.12], [0.35, 0.12]];
  const n = Math.round(rate / 4);
  return (
    <group position-x={1.3}>
      <mesh position-y={0.1}><cylinderGeometry args={[0.95, 0.95, 3.2, 48, 1, true]} /><Glass opacity={0.16} /></mesh>
      <mesh position-y={-0.1}><cylinderGeometry args={[0.92, 0.92, 2.75, 48]} /><meshStandardMaterial color="#6fc3ef" transparent opacity={0.22} depthWrite={false} roughness={0.05} /></mesh>
      {stems.map(([x, z], s) => (
        <group key={s} position={[x, -1.4, z]}>
          <Pipe points={[[0, 0, 0], [0.06 * (s - 1), 0.7, 0.03], [0, 1.5 + s * 0.12, 0]]} r={0.035}><meshStandardMaterial color="#3f8a3a" /></Pipe>
          {Array.from({ length: 9 + s }, (_, i) => Array.from({ length: 5 }, (_, k) => { const a = (k / 5) * 6.283 + i * 0.6; return <mesh key={`${i}${k}`} position={[Math.cos(a) * 0.14, 0.2 + i * 0.155, Math.sin(a) * 0.14]} rotation={[Math.sin(a) * 0.9, 0, -Math.cos(a) * 0.9]} scale={[0.35, 1, 0.16]}><sphereGeometry args={[0.15, 10, 8]} /><meshStandardMaterial color={i % 2 ? "#5cb850" : "#4aa544"} roughness={0.6} /></mesh>; }))}
        </group>
      ))}
      {n > 0 && <Balls key={n} count={n} size={0.055} colour="#fff" glow place={(i, v) => { const s = stems[i % 3], k = (phase.current * 0.42 + i * 0.381) % 1; v.set(s[0] + Math.sin(k * 9 + i) * 0.05, 0.2 + k * 1.05, s[1] + Math.cos(k * 7 + i) * 0.05); return 0.6 + k * 0.6; }} />}
      <Tag at={[0, -1.95, 0.6]}>Water plant</Tag><Tag at={[0.75, 1.15, 0.4]}>Oxygen bubbles</Tag>
      <group ref={lamp} position={[-2.9, 0, 0]}>
        <mesh position-y={-0.85} castShadow><cylinderGeometry args={[0.045, 0.045, 1.6, 16]} /><meshStandardMaterial color="#8c9a9d" metalness={0.8} roughness={0.3} /></mesh>
        <mesh position-y={-1.65}><cylinderGeometry args={[0.38, 0.42, 0.1, 32]} /><meshStandardMaterial color="#22434a" /></mesh>
        <group rotation-z={Math.PI / 2}><mesh position-y={0}><cylinderGeometry args={[0.16, 0.42, 0.55, 32, 1, true]} /><meshStandardMaterial color="#d08a4a" metalness={0.6} roughness={0.4} side={THREE.DoubleSide} /></mesh><mesh position-y={-0.1}><sphereGeometry args={[0.2, 24, 16]} /><meshBasicMaterial color="#fff2c4" toneMapped={false} /></mesh></group>
        <pointLight intensity={14} distance={7} color="#fff0c0" position-x={0.4} />
        <Tag at={[0, 0.7, 0]}>Lamp</Tag>
      </group>
    </group>
  );
}

function Leaf({ selected, onSelect }) {
  const show = (id, colour) => ({ color: selected === id ? "#f2b441" : colour, roughness: 0.55, transparent: true, opacity: selected && selected !== id ? 0.28 : 1 });
  const spongy = useMemo(() => Array.from({ length: 26 }, (_, i) => { const x = -2.1 + ((i * 0.618) % 1) * 4.2; return { at: [x, -0.95 + ((i * 0.377) % 1) * 0.95, -0.55 + ((i * 0.754) % 1) * 1.1], r: 0.24 + ((i * 3) % 5) * 0.022 }; }).filter((c) => !(Math.abs(c.at[0] - 1.35) < 0.62) && !(Math.abs(c.at[0] + 0.65) < 0.4 && c.at[1] < -0.55)), []);
  const row = (n, f) => Array.from({ length: n }, (_, i) => f(i));
  return (
    <group position-y={0.1}>
      <mesh position-y={1.6} {...tap(() => onSelect("cuticle"))}><boxGeometry args={[4.6, 0.07, 1.7]} /><meshStandardMaterial {...show("cuticle", "#eaf3c4")} /></mesh>
      {row(8, (i) => row(3, (k) => <RoundedBox key={`u${i}${k}`} args={[0.55, 0.3, 0.54]} radius={0.07} position={[-2.0 + i * 0.572, 1.38, -0.57 + k * 0.57]} {...tap(() => onSelect("upper"))}><meshStandardMaterial {...show("upper", "#d6e8b0")} /></RoundedBox>))}
      {row(13, (i) => row(4, (k) => (
        <group key={`p${i}${k}`} position={[-2.1 + i * 0.35, 0.62, -0.63 + k * 0.42]} {...tap(() => onSelect("palisade"))}>
          <mesh castShadow><capsuleGeometry args={[0.15, 0.82, 6, 16]} /><meshStandardMaterial {...show("palisade", "#8ccf6a")} /></mesh>
          {k === 3 && row(6, (c) => <mesh key={c} position={[c % 2 ? 0.07 : -0.07, -0.42 + c * 0.17, 0.125]}><sphereGeometry args={[0.05, 10, 8]} /><meshStandardMaterial {...show("palisade", "#2f8a3a")} /></mesh>)}
        </group>
      )))}
      {spongy.map((c, i) => <group key={i} position={c.at} {...tap(() => onSelect("spongy"))}><mesh castShadow><sphereGeometry args={[c.r, 24, 18]} /><meshStandardMaterial {...show("spongy", "#a5d987")} /></mesh>{row(3, (k) => <mesh key={k} position={[Math.cos(k * 2.1) * c.r * 0.6, Math.sin(k * 2.1) * c.r * 0.6, c.r * 0.72]}><sphereGeometry args={[0.045, 8, 6]} /><meshStandardMaterial {...show("spongy", "#2f8a3a")} /></mesh>)}</group>)}
      <group position={[1.35, -0.45, 0]} {...tap(() => onSelect("vein"))}>
        <mesh rotation-x={Math.PI / 2}><cylinderGeometry args={[0.5, 0.5, 1.68, 36]} /><meshStandardMaterial {...show("vein", "#cfe3a4")} /></mesh>
        {row(5, (i) => <mesh key={i} position={[-0.26 + i * 0.13, 0.16 + (i % 2) * 0.12, 0]} rotation-x={Math.PI / 2}><cylinderGeometry args={[0.08, 0.08, 1.76, 18]} /><meshStandardMaterial {...show("vein", "#4f95e0")} /></mesh>)}
        {row(6, (i) => <mesh key={i} position={[-0.26 + i * 0.105, -0.17 - (i % 2) * 0.1, 0]} rotation-x={Math.PI / 2}><cylinderGeometry args={[0.055, 0.055, 1.76, 16]} /><meshStandardMaterial {...show("vein", "#e08a3f")} /></mesh>)}
      </group>
      {row(8, (i) => { const x = -2.0 + i * 0.572; return Math.abs(x + 0.65) < 0.42 ? null : row(3, (k) => <RoundedBox key={`l${i}${k}`} args={[0.55, 0.26, 0.54]} radius={0.07} position={[x, -1.36, -0.57 + k * 0.57]} {...tap(() => onSelect("stoma"))}><meshStandardMaterial {...show("lower", "#d6e8b0")} /></RoundedBox>); })}
      {[-1, 1].map((d) => <mesh key={d} position={[-0.65 + d * 0.22, -1.36, 0]} rotation-x={Math.PI / 2} scale={[0.8, 1, 0.8]} {...tap(() => onSelect("stoma"))}><capsuleGeometry args={[0.16, 1.2, 8, 18]} /><meshStandardMaterial {...show("stoma", "#7cc46a")} /></mesh>)}
      <Balls count={14} size={0.06} colour="#ffd0a0" glow place={(i, v, dt, t) => { const k = (t * 0.16 + i / 14) % 1; v.set(-0.65 + Math.sin(i * 4 + k * 5) * 0.5 * k, -2.1 + k * 1.75, 0.55 * Math.cos(i * 3) * k + 0.5); return k < 0.95 ? 1 : 0; }} />
      <Tag at={[0.35, -2.05, 0.5]}>Carbon dioxide enters</Tag>
      {LAYERS.filter((l) => !selected || l.id === selected).map((l) => <Tag key={l.id} at={l.at} strong={l.id === selected}>{l.name}</Tag>)}
    </group>
  );
}

const AXES = {
  light: { label: "Light", x: { min: 0, max: 100, label: "Light intensity (% of the light at 10 cm)" } },
  co2: { label: "CO₂", x: { min: 0, max: 0.16, label: "Carbon dioxide (%)" } },
  temp: { label: "Temperature", x: { min: 5, max: 50, label: "Temperature (°C)" } },
};

export default function Photosynthesis() {
  const [mode, setMode] = useState("lab");
  const [distance, setDistance] = useState(30);
  const [co2, setCo2] = useState(0.04);
  const [temp, setTemp] = useState(25);
  const [axis, setAxis] = useState("light");
  const [selected, setSelected] = useState(null);
  const now = photosynthesis({ distance, co2, temp });
  const curve = useMemo(() => Array.from({ length: 81 }, (_, i) => {
    const { min, max } = AXES[axis].x, v = min + ((max - min) * i) / 80;
    return [v, photosynthesis({ distance: axis === "light" ? 10 / Math.sqrt(Math.max(v, 0.01) / 100) : distance, co2: axis === "co2" ? v : co2, temp: axis === "temp" ? v : temp }).rate];
  }), [axis, distance, co2, temp]);
  const dot = [{ light: now.light, co2, temp }[axis], now.rate];

  return (
    <LabPage
      syllabus="photosynthesis" title="Photosynthesis" hint={mode === "lab" ? "Count the bubbles to measure the rate." : "A slice through a leaf. Tap a part to see what it does."}
      scene={
        <SimCanvas camera={{ position: [0, 1.2, 8], fov: 40 }} onPointerMissed={(e) => e.type === "click" && setSelected(null)}>
          <Stage view={mode === "lab" ? { at: [0.4, 1.1, 8.4], look: [-0.3, -0.1, 0] } : { at: [1.6, 1.1, 8], look: [0, 0.15, 0] }} viewKey={mode} width={mode === "lab" ? 7.6 : 6.6} floor={mode === "lab" ? -1.72 : -2.5}>
            {mode === "lab" ? <Pond distance={distance} rate={now.rate} /> : <Leaf selected={selected} onSelect={setSelected} />}
          </Stage>
        </SimCanvas>
      }
    >
      <Segmented label="Mode" options={[{ id: "lab", label: "Rate" }, { id: "leaf", label: "Leaf" }]} value={mode} onChange={setMode} />
      {mode === "lab" ? (
        <>
          <div className="mt-4 space-y-4">
            <Slider label="Lamp distance" display={`${distance} cm`} min={10} max={100} step={5} value={distance} onChange={setDistance} />
            <Slider label="Carbon dioxide" display={`${co2.toFixed(2)}%`} min={0} max={0.16} step={0.01} value={co2} onChange={setCo2} />
            <Slider label="Temperature" display={`${temp} °C`} min={5} max={50} step={1} value={temp} onChange={setTemp} />
          </div>
          <div className="mt-3"><Facts rows={[["Bubbles in a minute", Math.round(now.rate * 0.6)]]} /></div>
          <Result tone={now.limit === "none" ? "good" : "warn"} title={{ light: "Light is the limiting factor", co2: "Carbon dioxide is the limiting factor", temp: temp > 35 ? "It is too hot" : "Temperature is the limiting factor", none: "Nothing is holding it back" }[now.limit]}>
            {{ light: "There isn't enough light, so the plant can't use more carbon dioxide or warmth. Move the lamp closer.", co2: "The plant has light to spare, but not enough carbon dioxide. Add more.", temp: temp > 35 ? "The enzymes that control photosynthesis are losing their shape, so it slows down and stops." : "The enzymes work slowly in the cold. Warm the water.", none: "Light, carbon dioxide and temperature are all high enough for the fastest rate." }[now.limit]}
          </Result>
          <Segmented label="Graph" options={Object.entries(AXES).map(([id, a]) => ({ id, label: a.label }))} value={axis} onChange={setAxis} className="mt-4" />
          <Graph lines={[{ points: curve }]} x={AXES[axis].x} y={{ min: 0, max: 105, label: "Rate" }} dot={dot} />
          <P>carbon dioxide + water → glucose + oxygen<br /><strong>6CO₂ + 6H₂O → C₆H₁₂O₆ + 6O₂</strong></P>
          <P quiet>The arrow needs light and chlorophyll. A graph flattens where the factor along the bottom stops being the limiting one. Air has about 0.04% carbon dioxide. The numbers here are typical, not measurements of one plant.</P>
        </>
      ) : <PartList items={LAYERS} selected={selected} onSelect={setSelected} />}
    </LabPage>
  );
}
