import React, { useMemo, useRef, useState } from "react";
import { useFrame } from "@react-three/fiber";
import { RoundedBox } from "@react-three/drei";
import { DoorOpen, RotateCcw } from "lucide-react";
import * as THREE from "three";
import SimCanvas from "../ui/SimCanvas";
import LabPage, { Facts } from "../ui/LabPage";
import { Segmented, Slider } from "../ui/controls";
import { Tag } from "../ui/lab3d";
import { Balls, Glass, Graph, P, Result, Stage, useLive } from "../ui/kit";
import { waterShare } from "../models/biology";

const HX = 2.4, HY = 1.4, HZ = 0.8;

function Diffuse({ sim, temp }) {
  const N = 160, wall = useRef();
  const p = useMemo(() => Array.from({ length: N }, () => ({ at: new THREE.Vector3(-HX + Math.random() * (HX - 0.15), (Math.random() * 2 - 1) * HY, (Math.random() * 2 - 1) * HZ), v: new THREE.Vector3().randomDirection() })), [sim.current.run]); // eslint-disable-line react-hooks/exhaustive-deps
  useFrame((_, dt) => {
    const s = sim.current, step = Math.min(dt, 0.05), speed = 0.7 + temp / 32;
    s.lift += ((s.open ? 3.4 : 0) - s.lift) * Math.min(1, step * 4);
    wall.current.position.y = s.lift; wall.current.visible = s.lift < 3.2;
    let left = 0;
    for (const q of p) {
      if (Math.random() < step * 2.2) q.v.randomDirection(); // knocked by other particles
      q.at.addScaledVector(q.v, speed * step);
      ["x", "y", "z"].forEach((k, i) => { const L = [HX, HY, HZ][i] - 0.08; if (Math.abs(q.at[k]) > L) { q.at[k] = Math.sign(q.at[k]) * L; q.v[k] *= -1; } });
      if (!s.open && q.at.x > -0.1) { q.at.x = -0.1; q.v.x = -Math.abs(q.v.x); }
      if (q.at.x < 0) left++;
    }
    if (s.open) { s.t += step; if (s.t - s.trace[s.trace.length - 1][0] > 0.25 && s.t < 20) s.trace.push([s.t, left]); }
    s.left = left;
  });
  return (
    <>
      <mesh><boxGeometry args={[HX * 2, HY * 2, HZ * 2]} /><Glass opacity={0.12} /></mesh>
      <mesh ref={wall}><boxGeometry args={[0.06, HY * 2, HZ * 2]} /><meshStandardMaterial color="#f2b441" transparent opacity={0.6} /></mesh>
      <Balls count={N} size={0.075} colour="#c08bff" place={(i, v) => { v.copy(p[i].at); }} />
    </>
  );
}

function Osmose({ sim, sugar }) {
  const W = 220, S = 40, levels = useRef([]);
  const water = useMemo(() => Array.from({ length: W }, (_, i) => ({ side: i % 2, u: Math.random(), y: Math.random(), z: Math.random() * 2 - 1, v: new THREE.Vector3().randomDirection(), hop: 0 })), []);
  const sweet = useMemo(() => Array.from({ length: S * 2 }, (_, i) => ({ side: i % 2, u: Math.random(), y: Math.random(), z: Math.random() * 2 - 1, v: new THREE.Vector3().randomDirection() })), []);
  useFrame((_, dt) => {
    const s = sim.current, step = Math.min(dt, 0.05);
    const n = [0, 0]; water.forEach((q) => n[q.side]++);
    const share = [waterShare(n[0], sugar[0]), waterShare(n[1], sugar[1])];
    s.height = s.height.map((h, i) => h + ((n[i] / W) * 3.2 - h) * Math.min(1, step * 3));
    const move = (q, speed) => {
      if (Math.random() < step * 2.5) q.v.randomDirection();
      q.u += q.v.x * speed * step * 0.42; q.y += q.v.y * speed * step * 0.5; q.z += q.v.z * speed * step * 1.1;
      if (q.y < 0 || q.y > 1) { q.y = Math.min(1, Math.max(0, q.y)); q.v.y *= -1; }
      if (Math.abs(q.z) > 1) { q.z = Math.sign(q.z); q.v.z *= -1; }
      if (q.u > 1) { q.u = 1; q.v.x *= -1; } // u: 0 at the membrane, 1 at the outer wall
    };
    for (const q of water) {
      move(q, 1.5);
      if (q.u < 0) {
        // Every hit on the membrane may cross, more often from the side where more of the hits are water.
        if (Math.random() < share[q.side] * 0.85) { q.side = 1 - q.side; s.cross[q.side]++; }
        q.u = 0.01; q.v.x = Math.abs(q.v.x);
      }
    }
    for (const q of sweet) { move(q, 0.8); if (q.u < 0.09) { q.u = 0.09; q.v.x = Math.abs(q.v.x); } }
    levels.current.forEach((m, i) => { if (m) { m.scale.y = s.height[i]; m.position.y = -HY + s.height[i] / 2; } });
    s.n = n; s.t += step; if (s.t - s.trace[s.trace.length - 1][0] > 0.3 && s.t < 30) s.trace.push([s.t, n[1]]);
  });
  const put = (q, v) => v.set((q.side ? 1 : -1) * (0.09 + q.u * (HX - 0.2)), -HY + 0.08 + q.y * (sim.current.height[q.side] - 0.16), q.z * (HZ - 0.1));
  return (
    <>
      <mesh position-y={0.35}><boxGeometry args={[HX * 2, HY * 2 + 0.7, HZ * 2]} /><Glass opacity={0.1} /></mesh>
      {[-1, 1].map((d, i) => <mesh key={d} ref={(m) => (levels.current[i] = m)} position-x={d * HX / 2}><boxGeometry args={[HX - 0.04, 1, HZ * 2 - 0.04]} /><meshStandardMaterial color="#5fb8f0" transparent opacity={0.2} depthWrite={false} /></mesh>)}
      {Array.from({ length: 22 }, (_, i) => <mesh key={i} position={[0, -HY + 0.07 + i * 0.16, 0]}><boxGeometry args={[0.05, 0.1, HZ * 2]} /><meshStandardMaterial color="#f2b441" /></mesh>)}
      <Balls count={W} size={0.05} colour="#8fe0ff" glow place={(i, v) => { put(water[i], v); }} />
      <Balls count={S * 2} size={0.13} colour="#ff9fb0" place={(i, v) => { put(sweet[i], v); return Math.floor(i / 2) < sugar[i % 2] ? 1 : 0; }} />
      <Tag at={[0, 2.35, 0]}>Partially permeable membrane</Tag>
    </>
  );
}

function Cells({ water }) {
  const red = useRef(), inside = useRef(), wall = useRef(), bits = useRef();
  const size = useRef(1);
  useFrame(({ clock }, dt) => {
    size.current += (water - size.current) * Math.min(1, Math.min(dt, 0.05) * 1.6);
    const s = size.current, burst = s > 1.22;
    red.current.visible = !burst; bits.current.visible = burst;
    red.current.scale.set(s, s * (s > 1 ? 1 + (s - 1) * 1.8 : 1), s);
    // A plant cell can't grow past its wall; it pulls away from it when it shrinks.
    const k = Math.min(1, s);
    inside.current.scale.set(k, k, k);
    wall.current.scale.set(1 + Math.max(0, s - 1) * 0.22, 1 + Math.max(0, s - 1) * 0.12, 1 + Math.max(0, s - 1) * 0.22);
    bits.current.children.forEach((b, i) => { b.position.y = Math.sin(clock.elapsedTime + i) * 0.08 + Math.sin(i * 2.3) * 0.7; });
  });
  const lathe = useMemo(() => new THREE.LatheGeometry([[0, -0.14], [0.35, -0.17], [0.75, -0.3], [1.0, -0.2], [1.06, 0], [1.0, 0.2], [0.75, 0.3], [0.35, 0.17], [0, 0.14]].map(([x, y]) => new THREE.Vector2(x, y)), 56), []);
  return (
    <>
      <group position-x={-1.75} rotation={[0.75, 0, 0.2]}>
        <group ref={red}><mesh geometry={lathe} castShadow><meshStandardMaterial color="#d9433f" roughness={0.35} side={THREE.DoubleSide} /></mesh></group>
        <group ref={bits}>{Array.from({ length: 11 }, (_, i) => <mesh key={i} position={[Math.cos(i * 2.1) * (0.6 + (i % 3) * 0.35), 0, Math.sin(i * 2.1) * 0.7]} rotation={[i, i * 2, 0]}><torusGeometry args={[0.2, 0.05, 8, 20, 2]} /><meshStandardMaterial color="#d9433f" roughness={0.4} /></mesh>)}</group>
      </group>
      <group position-x={1.6} rotation-y={-0.4}>
        <group ref={wall}><RoundedBox args={[2.1, 2.7, 1.3]} radius={0.16}><meshStandardMaterial color="#9ed36a" transparent opacity={0.28} depthWrite={false} side={THREE.DoubleSide} /></RoundedBox><lineSegments><edgesGeometry args={[new THREE.BoxGeometry(2.06, 2.66, 1.26)]} /><lineBasicMaterial color="#c9f29a" transparent opacity={0.7} /></lineSegments></group>
        <group ref={inside}>
          <RoundedBox args={[1.94, 2.54, 1.14]} radius={0.24} smoothness={6}><meshStandardMaterial color="#d9f0b8" transparent opacity={0.4} depthWrite={false} /></RoundedBox>
          <RoundedBox args={[1.3, 1.75, 0.7]} radius={0.28} smoothness={6} position-y={-0.1}><meshStandardMaterial color="#6fb6ff" transparent opacity={0.6} /></RoundedBox>
          {Array.from({ length: 9 }, (_, i) => <mesh key={i} position={[Math.cos(i * 0.7) * 0.8, Math.sin(i * 0.7) * 1.08, 0.3 * Math.sin(i * 5)]} scale={[1, 0.6, 0.6]}><sphereGeometry args={[0.13, 16, 12]} /><meshStandardMaterial color="#3f9a4a" /></mesh>)}
          <mesh position={[0.62, 1.0, 0.25]}><sphereGeometry args={[0.2, 24, 18]} /><meshStandardMaterial color="#a97adf" /></mesh>
        </group>
      </group>
      <Tag at={[-1.75, -1.75, 0]}>Red blood cell</Tag><Tag at={[1.6, -1.75, 0]}>Plant cell</Tag>
    </>
  );
}

const startOsmosis = () => ({ height: [1.6, 1.6], n: [110, 110], cross: [0, 0], t: 0, trace: [[0, 110]] });
let runs = 0;
const startDiffusion = () => ({ run: ++runs, open: false, lift: 0, left: 160, t: 0, trace: [[0, 160]] });
const SOLUTION = {
  pure: { label: "Pure water", water: 1.3, animal: ["Bursts", "Water enters by osmosis. The cell has no wall to hold it, so it swells until it bursts."], plant: ["Turgid", "Water enters and pushes the cell against its wall. The wall stops it bursting. Firm, turgid cells hold a plant upright."] },
  same: { label: "Same as cell", water: 1, animal: ["No change", "Water moves in and out at the same rate."], plant: ["No net change", "Water moves in and out at the same rate, so the cell isn't firm. It is flaccid, and the plant wilts."] },
  strong: { label: "Strong sugar", water: 0.68, animal: ["Shrinks", "Water leaves by osmosis, and the cell shrivels."], plant: ["Plasmolysed", "Water leaves, and the cell membrane pulls away from the wall."] },
};

export default function Osmosis() {
  const [mode, setMode] = useState("diffusion");
  const [temp, setTemp] = useState(25);
  const [sugar, setSugar] = useState([4, 26]);
  const [sol, setSol] = useState("same");
  const [run, setRun] = useState(0);
  const dif = useRef(startDiffusion()), osm = useRef(startOsmosis());
  const live = useLive(() => ({ open: dif.current.open, left: dif.current.left, dTrace: dif.current.trace.slice(), n: osm.current.n, oTrace: osm.current.trace.slice() }));
  const s = SOLUTION[sol], gap = sugar[1] - sugar[0];

  return (
    <LabPage
      syllabus="osmosis" title="Diffusion and Osmosis" hint={{ diffusion: "Lift the barrier and watch the particles spread.", osmosis: "Small blue particles are water. Large pink ones are sugar.", cells: "Put both cells in different solutions." }[mode]}
      scene={
        <SimCanvas camera={{ position: [1.6, 1.8, 7], fov: 40 }}>
          <Stage view={{ at: [1.4, 1.6, 7.6], look: [0, 0.4, 0] }} viewKey={mode} width={7.4} floor={-2.1}>
            {mode === "diffusion" ? <Diffuse key={run} sim={dif} temp={temp} /> : mode === "osmosis" ? <Osmose sim={osm} sugar={sugar} /> : <Cells water={s.water} />}
          </Stage>
        </SimCanvas>
      }
    >
      <Segmented label="Mode" options={[{ id: "diffusion", label: "Diffusion" }, { id: "osmosis", label: "Osmosis" }, { id: "cells", label: "Cells" }]} value={mode} onChange={setMode} />
      {mode === "diffusion" && (
        <>
          <div className="mt-4"><Slider label="Temperature" display={`${temp} °C`} min={5} max={80} step={5} value={temp} onChange={setTemp} /></div>
          <button className="btn-primary mt-3 w-full" onClick={() => { if (live.open) { dif.current = startDiffusion(); setRun((n) => n + 1); } else dif.current.open = true; }}>{live.open ? <RotateCcw className="h-4 w-4" /> : <DoorOpen className="h-4 w-4" />} {live.open ? "Start again" : "Lift the barrier"}</button>
          <Graph lines={[{ points: live.dTrace, colour: "#c08bff" }, { points: live.dTrace.map(([t, l]) => [t, 160 - l]), colour: "#8fe0ff" }]} x={{ min: 0, max: 20, label: "Time (s)" }} y={{ min: 0, max: 160, label: "Particles", top: 160 }} />
          <div className="mt-1"><Facts rows={[["On the left (purple line)", live.left], ["On the right (blue line)", 160 - live.left]]} /></div>
          <P>Each particle moves at random. More start on the left, so more happen to cross from left to right than back. The <strong>net</strong> movement is down the concentration gradient, until both sides are even. Particles still move after that, but equally in both directions.</P>
          <P quiet>Diffusion is faster when it is warmer, when the difference in concentration is larger, when the surface is larger, and when the distance is shorter.</P>
        </>
      )}
      {mode === "osmosis" && (
        <>
          <div className="mt-4 space-y-4">
            <Slider label="Sugar on the left" display={sugar[0]} min={0} max={40} step={2} value={sugar[0]} onChange={(v) => { setSugar([v, sugar[1]]); Object.assign(osm.current, { t: 0, trace: [[0, osm.current.n[1]]] }); }} />
            <Slider label="Sugar on the right" display={sugar[1]} min={0} max={40} step={2} value={sugar[1]} onChange={(v) => { setSugar([sugar[0], v]); Object.assign(osm.current, { t: 0, trace: [[0, osm.current.n[1]]] }); }} />
          </div>
          <Graph lines={[{ points: live.oTrace, colour: "#8fe0ff" }]} x={{ min: 0, max: 30, label: "Time (s)" }} y={{ min: 40, max: 180, label: "Water on the right" }} />
          <div className="mt-1"><Facts rows={[["Water on the left", live.n[0]], ["Water on the right", live.n[1]]]} /></div>
          <P>{gap === 0 ? "Both sides have the same concentration, so water crosses equally in both directions and the levels stay about the same." : `There is more sugar on the ${gap > 0 ? "right" : "left"}, so its water potential is lower. The net movement of water is to the ${gap > 0 ? "right" : "left"}, and the level there rises.`}</P>
          <P>Osmosis is the net movement of water from a higher water potential (a dilute solution) to a lower one (a concentrated solution), through a partially permeable membrane. Sugar molecules are too large to pass.</P>
        </>
      )}
      {mode === "cells" && (
        <>
          <Segmented label="Solution" options={Object.entries(SOLUTION).map(([id, x]) => ({ id, label: x.label }))} value={sol} onChange={setSol} className="mt-3 [&>button]:!px-1.5" />
          <Result key={`a${sol}`} tone={sol === "same" ? "good" : "warn"} title={`Red blood cell: ${s.animal[0].toLowerCase()}`}>{s.animal[1]}</Result>
          <Result key={`p${sol}`} tone={sol === "pure" ? "good" : "warn"} title={`Plant cell: ${s.plant[0].toLowerCase()}`}>{s.plant[1]}</Result>
          <P quiet>This is why blood plasma has to be kept at a steady concentration, and why plants wilt when they are short of water.</P>
        </>
      )}
    </LabPage>
  );
}
