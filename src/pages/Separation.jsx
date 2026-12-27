import React, { useMemo, useRef, useState } from "react";
import { useFrame } from "@react-three/fiber";
import { Flame, Play, RotateCcw } from "lucide-react";
import * as THREE from "three";
import SimCanvas from "../ui/SimCanvas";
import LabPage, { Facts } from "../ui/LabPage";
import { Segmented } from "../ui/controls";
import { Tag } from "../ui/lab3d";
import { Balls, Choices, Glass, Graph, P, Pipe, Result, Stage, useLive } from "../ui/kit";
import { INKS } from "../models/chemistry";

const MIXES = {
  salt: { label: "Salt water", colour: "#8fc9e6", first: 100, name: "water", left: "Salt stays behind in the flask, because it doesn't boil at this temperature.", kind: "Simple distillation separates a liquid from something dissolved in it." },
  ethanol: { label: "Ethanol and water", colour: "#b9dff0", first: 78, name: "ethanol", left: "Water stays behind until all the ethanol has gone, because water boils at 100 °C.", kind: "Fractional distillation separates liquids with different boiling points. Vapour that condenses in the column drips back, so only the liquid with the lowest boiling point reaches the top." },
};
const fresh = () => ({ temp: 20, done: 0, on: false, t: 0, trace: [[0, 20]] });

function Distil({ mix, sim }) {
  const m = MIXES[mix], tall = mix === "ethanol";
  const liquid = useRef(), out = useRef(), flames = useRef(), mercury = useRef();
  const neck = tall ? 1.95 : 0.75;
  // Up the neck, along, and down through the condenser.
  const path = useMemo(() => new THREE.CatmullRomCurve3([[-2.2, -0.55, 0], [-2.2, neck, 0], [-1.7, neck + 0.05, 0], [0.9, neck - 1.25, 0], [1.9, neck - 1.75, 0], [2.25, neck - 2.15, 0], [2.3, -1.2, 0]].map((p) => new THREE.Vector3(...p)), false, "catmullrom", 0.12), [neck]);
  useFrame(({ clock }, dt) => {
    const s = sim.current, step = Math.min(dt, 0.05);
    if (s.on) {
      s.t += step;
      if (s.temp < m.first) s.temp = Math.min(m.first, s.temp + step * 14);
      else if (s.done < 1) s.done = Math.min(1, s.done + step / 14);
      else s.on = false;
      if (s.t - s.trace[s.trace.length - 1][0] > 0.25) s.trace.push([s.t, s.temp]);
    }
    liquid.current.scale.y = 1 - s.done * 0.62;
    out.current.scale.y = Math.max(0.001, s.done);
    flames.current.visible = s.on;
    flames.current.scale.y = 1 + Math.sin(clock.elapsedTime * 15) * 0.18;
    mercury.current.scale.y = 0.1 + (s.temp / 110) * 0.9;
  });
  const running = () => sim.current.on && sim.current.temp >= m.first && sim.current.done < 1;
  return (
    <>
      <group position={[-2.2, -1.1, 0]}>
        <mesh><sphereGeometry args={[0.85, 40, 28]} /><Glass /></mesh>
        <group ref={liquid} position-y={-0.8}><mesh position-y={0.42}><cylinderGeometry args={[0.76, 0.42, 0.78, 40]} /><meshStandardMaterial color={m.colour} transparent opacity={0.7} roughness={0.1} /></mesh></group>
        <Balls count={16} size={0.05} colour="#fff" place={(i, v, dt, t) => { const k = (t * 0.9 + i / 16) % 1; v.set(Math.sin(i * 5) * 0.4, -0.75 + k * 0.6 * (1 - sim.current.done * 0.6), Math.cos(i * 3) * 0.4); return sim.current.on && sim.current.temp > 60 ? 1 : 0; }} />
      </group>
      <mesh position={[-2.2, (neck - 0.3) / 2, 0]}><cylinderGeometry args={[tall ? 0.24 : 0.2, tall ? 0.24 : 0.2, neck + 0.55, 28, 1, true]} /><Glass /></mesh>
      {tall && <Balls count={70} size={0.07} colour="#cfeeea" place={(i, v) => { v.set(-2.2 + Math.sin(i * 12.9) * 0.14, -0.1 + (i / 70) * 1.7, Math.cos(i * 7.7) * 0.14); }} />}
      <Pipe points={[[-2.2, neck, 0], [-1.6, neck, 0], [2.1, neck - 1.85, 0], [2.3, neck - 2.15, 0]]} r={0.09}><Glass /></Pipe>
      <mesh position={[0.35, neck - 0.97, 0]} rotation-z={Math.PI / 2 - 0.465}><cylinderGeometry args={[0.27, 0.27, 2.2, 32]} /><meshStandardMaterial color="#6fc3ef" transparent opacity={0.3} depthWrite={false} /></mesh>
      <Balls count={34} size={0.055} glow colour="#fff" place={(i, v, dt, t) => { const k = (t * 0.13 + i / 34) % 1; path.getPoint(k, v); if (k < 0.45) { v.x += Math.sin(t * 3 + i) * 0.06; v.y += Math.cos(t * 4 + i) * 0.04; } return running() ? (k < 0.45 ? 0.75 : 1.15) : 0; }} />
      <group position={[-2.2, neck + 0.65, 0]}>
        <mesh><cylinderGeometry args={[0.05, 0.05, 1.3, 16]} /><Glass opacity={0.4} /></mesh>
        <group ref={mercury} position-y={-0.6}><mesh position-y={0.55}><cylinderGeometry args={[0.025, 0.025, 1.1, 10]} /><meshBasicMaterial color="#ff5a3c" /></mesh></group>
      </group>
      <group position={[2.3, -1.65, 0]}>
        <mesh><cylinderGeometry args={[0.5, 0.5, 1.0, 36, 1, true]} /><Glass opacity={0.28} /></mesh><mesh position-y={-0.5}><cylinderGeometry args={[0.5, 0.5, 0.04, 36]} /><Glass opacity={0.4} /></mesh>
        <group ref={out} position-y={-0.48}><mesh position-y={0.32}><cylinderGeometry args={[0.47, 0.47, 0.64, 36]} /><meshStandardMaterial color="#a9dbf2" transparent opacity={0.75} roughness={0.1} /></mesh></group>
      </group>
      <group ref={flames} position={[-2.2, -2.15, 0]}>{[[-0.18, 0.8], [0, 1.1], [0.18, 0.8]].map(([x, h]) => <mesh key={x} position-x={x}><coneGeometry args={[0.13, 0.42 * h, 16]} /><meshBasicMaterial color="#6fb6ff" transparent opacity={0.85} toneMapped={false} /></mesh>)}</group>
      <mesh position={[-2.2, -2.42, 0]} castShadow><cylinderGeometry args={[0.16, 0.3, 0.3, 24]} /><meshStandardMaterial color="#8c9a9d" metalness={0.8} roughness={0.35} /></mesh>
      <Tag at={[-3.25, -1.1, 0]}>Flask</Tag><Tag at={[-2.2, neck + 1.45, 0]}>Thermometer</Tag><Tag at={[0.8, neck - 0.55, 0]}>Condenser</Tag><Tag at={[2.3, -2.4, 0]}>Distillate</Tag>
      {tall && <Tag at={[-3.05, 0.9, 0]}>Fractionating column</Tag>}
    </>
  );
}

const PAPER = 3.4, START = 0.45;
function Paper({ names, run }) {
  const wet = useRef(), spots = useRef();
  const all = names.flatMap((n, c) => INKS[n].map(([colour, rf], k) => ({ colour, rf, c, k })));
  useFrame((_, dt) => {
    const r = run.current;
    if (r.on) { r.front = Math.min(1, r.front + Math.min(dt, 0.05) / 9); if (r.front >= 1) r.on = false; }
    const front = r.front * (PAPER - START - 0.35);
    wet.current.scale.y = START + front;
    spots.current.children.forEach((s, i) => { s.position.y = START + front * all[i].rf; const g = 1 + r.front * 0.5; s.scale.set(1, g, 1); });
  });
  const x = (c) => (c - (names.length - 1) / 2) * 0.62;
  return (
    <group position-y={-1.9}>
      <mesh position-y={1.9}><cylinderGeometry args={[1.75, 1.75, 4, 48, 1, true]} /><Glass opacity={0.12} /></mesh>
      <mesh position-y={0.06}><cylinderGeometry args={[1.72, 1.72, 0.32, 48]} /><meshStandardMaterial color="#8fd0ea" transparent opacity={0.6} roughness={0.05} /></mesh>
      <mesh position={[0, PAPER / 2 + 0.05, 0]}><boxGeometry args={[2.7, PAPER, 0.03]} /><meshStandardMaterial color="#f7f3e8" roughness={0.95} /></mesh>
      <group ref={wet} position-y={0.05}><mesh position={[0, 0.5, 0.018]}><planeGeometry args={[2.7, 1]} /><meshStandardMaterial color="#cfe2e2" roughness={0.6} transparent opacity={0.65} /></mesh></group>
      <mesh position={[0, START, 0.022]}><planeGeometry args={[2.6, 0.012]} /><meshBasicMaterial color="#555" /></mesh>
      <group ref={spots} position-y={0}>{all.map((s, i) => <mesh key={`${s.c}${s.k}`} position={[x(s.c), START, 0.03 + i * 0.0015]}><circleGeometry args={[0.11, 28]} /><meshBasicMaterial color={s.colour} transparent opacity={0.82} /></mesh>)}</group>
      {names.map((n, c) => <Tag key={n} at={[x(c), 0.22, 0.12]}>{n}</Tag>)}
      <Tag at={[1.95, START, 0]}>Pencil line</Tag><Tag at={[0, -0.32, 1.7]}>Solvent</Tag>
    </group>
  );
}

export default function Separation() {
  const [mode, setMode] = useState("distil");
  const [mix, setMix] = useState("salt");
  const [ink, setInk] = useState("Black");
  const sim = useRef(fresh()), run = useRef({ front: 0, on: false });
  const live = useLive(() => ({ ...sim.current, trace: sim.current.trace.slice(), front: run.current.front, moving: run.current.on }));
  const m = MIXES[mix], cm = live.front * 10;

  return (
    <LabPage
      syllabus="separation" title="Distillation and Chromatography" hint={mode === "distil" ? "Heat the flask and watch what boils off." : "Start the solvent and watch the inks separate."}
      scene={
        <SimCanvas camera={{ position: [0, 0.5, 9], fov: 40 }}>
          <Stage view={mode === "distil" ? { at: [0.6, 0.6, 9], look: [-0.1, mix === "salt" ? 0.35 : 0.75, 0] } : { at: [1, 0.6, 8], look: [0, 0.35, 0] }} viewKey={mode + mix} width={mode !== "distil" ? 7.2 : mix === "salt" ? 8.2 : 9.4} floor={-2.6}>
            {mode === "distil" ? <Distil key={mix} mix={mix} sim={sim} /> : <Paper names={Object.keys(INKS)} run={run} />}
          </Stage>
        </SimCanvas>
      }
    >
      <Segmented label="Method" options={[{ id: "distil", label: "Distillation" }, { id: "paper", label: "Chromatography" }]} value={mode} onChange={setMode} />
      {mode === "distil" ? (
        <>
          <Choices label="Mixture" options={Object.entries(MIXES).map(([id, x]) => ({ id, label: x.label }))} value={mix} onChange={(id) => { setMix(id); sim.current = fresh(); }} />
          <button className="btn-primary mt-3 w-full" onClick={() => { if (live.done >= 1) sim.current = fresh(); else sim.current.on = !sim.current.on; }}>{live.done >= 1 ? <RotateCcw className="h-4 w-4" /> : <Flame className="h-4 w-4" />} {live.done >= 1 ? "Start again" : live.on ? "Stop heating" : "Heat the flask"}</button>
          <Graph lines={[{ points: live.trace }]} x={{ min: 0, max: 24, label: "Time" }} y={{ min: 0, max: 110, label: "Temperature (°C)", top: 110 }} dot={[live.t, live.temp]} />
          <div className="mt-1"><Facts rows={[["Thermometer", `${Math.round(live.temp)} °C`], ["Collected", live.done ? `${Math.round(live.done * 100)}% of the ${m.name}` : "Nothing yet"]]} /></div>
          <P>{live.done >= 1 ? `Finished. ${m.left}` : live.temp >= m.first ? `The ${m.name} is boiling at ${m.first} °C. Its vapour rises, cools in the condenser and turns back into a liquid.` : m.kind}</P>
          <P quiet>A pure liquid boils at one steady temperature, so the flat part of the graph shows that pure {m.name} is coming over. Cold water flows through the condenser from the bottom up.</P>
        </>
      ) : (
        <>
          <button className="btn-primary mt-3 w-full" disabled={live.moving} onClick={() => { run.current = { front: live.front >= 1 ? 0 : live.front, on: live.front < 1 }; }}>{live.front >= 1 ? <RotateCcw className="h-4 w-4" /> : <Play className="h-4 w-4" />} {live.front >= 1 ? "New paper" : "Start the solvent"}</button>
          <P>The solvent soaks up the paper and carries the dyes with it. A dye that dissolves well in the solvent travels further than one that clings to the paper.</P>
          {live.front >= 1 && (
            <div className="reveal">
              <h2 className="mt-4 text-sm font-semibold">Rf values</h2>
              <Choices label="Ink" options={Object.keys(INKS)} value={ink} onChange={setInk} />
              <div className="mt-2"><Facts rows={[["Solvent moved", `${cm.toFixed(1)} cm`], ...INKS[ink].map(([c, rf]) => [<span key={c} className="flex items-center gap-2"><span className="h-3 w-3 rounded-full" style={{ background: c }} /> moved {(rf * cm).toFixed(1)} cm</span>, `Rf = ${rf.toFixed(2)}`])]} /></div>
              <Result tone="plain" title="Reading the paper">Black, green and orange are mixtures, because each made more than one spot. Blue is a single dye. Spots at the same height, in the same solvent, are the same dye.</Result>
            </div>
          )}
          <P quiet>Rf is the distance moved by the spot ÷ the distance moved by the solvent, both measured from the pencil line. The line is in pencil because ink would run.</P>
        </>
      )}
    </LabPage>
  );
}
