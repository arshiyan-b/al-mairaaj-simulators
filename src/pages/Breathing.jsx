import React, { useMemo, useRef, useState } from "react";
import { useFrame } from "@react-three/fiber";
import * as THREE from "three";
import SimCanvas from "../ui/SimCanvas";
import LabPage, { Facts } from "../ui/LabPage";
import { Segmented, Slider } from "../ui/controls";
import { Tag } from "../ui/lab3d";
import { Balls, P, Pipe, Stage, useLive } from "../ui/kit";
import { lungVolume, pressureGap } from "../models/biology";

const lungShape = (d) => { const g = new THREE.SphereGeometry(1, 48, 36), p = g.attributes.position; for (let i = 0; i < p.count; i++) { let x = p.getX(i), y = p.getY(i), z = p.getZ(i); const w = 0.62 + 0.38 * (1 - (y + 1) / 2) ** 0.7; x *= w; z *= w * 0.85; if (x * d < 0) x *= 0.55; if (y < 0) y *= 0.86; p.setXYZ(i, x * 0.82, y * 1.5, z * 0.82); } g.computeVertexNormals(); return g; };
const tree = (d) => { const out = []; const grow = (x, y, z, a, len, r, n) => { const e = [x + Math.sin(a) * len * d, y - Math.cos(a) * len, z + (n % 2 ? 0.1 : -0.1) * len]; out.push({ points: [[x, y, z], [(x + e[0]) / 2 + 0.02 * d, (y + e[1]) / 2, (z + e[2]) / 2], e], r }); if (n) { grow(...e, a + 0.5, len * 0.72, r * 0.68, n - 1); grow(...e, a - 0.42, len * 0.72, r * 0.68, n - 1); } }; grow(0, 0.95, 0, 0.95, 0.85, 0.1, 3); return out; };

function Chest({ sim, rate, depth }) {
  const lungs = useRef([]), ribs = useRef(), dome = useRef();
  const geo = useMemo(() => [lungShape(-1), lungShape(1)], []);
  const branches = useMemo(() => [...tree(-1), ...tree(1)], []);
  const domeGeo = useMemo(() => new THREE.SphereGeometry(1.95, 48, 20, 0, 6.283, 0, 1.25), []);
  const air = useMemo(() => [-1, 1].map((d) => new THREE.CatmullRomCurve3([[0, 3.4, 0], [0, 2, 0], [0, 1.05, 0], [0.45 * d, 0.55, 0], [0.85 * d, 0, 0.1], [1.0 * d, -0.75, 0.1]].map((p) => new THREE.Vector3(...p)))), []);
  useFrame((_, dt) => {
    const s = sim.current; s.t = (s.t + (Math.min(dt, 0.05) * rate) / 60) % 1;
    const x = (1 - Math.cos(s.t * Math.PI * 2)) / 2; s.speed = Math.PI * Math.sin(s.t * Math.PI * 2) * (rate / 60) * depth; s.x = x * depth;
    const g = s.x;
    s.flow += Math.sign(s.speed) * Math.min(1, Math.abs(s.speed)) * dt * 0.9;
    lungs.current.forEach((l, i) => l && (l.scale.set(0.94 + g * 0.12, 0.95 + g * 0.11, 0.94 + g * 0.17), (l.position.y = -0.25 - g * 0.1), (l.position.x = (i ? 1 : -1) * (0.98 + g * 0.05))));
    ribs.current.scale.set(1 + g * 0.06, 1, 1 + g * 0.12); ribs.current.position.y = g * 0.16; ribs.current.rotation.x = -g * 0.07;
    dome.current.scale.y = 0.62 - g * 0.36; dome.current.position.y = -2.75 - g * 0.05;
  });
  return (
    <>
      <Pipe points={[[0, 3.4, 0], [0, 2, 0], [0, 0.95, 0]]} r={0.17}><meshStandardMaterial color="#e8c9b8" roughness={0.6} /></Pipe>
      {Array.from({ length: 9 }, (_, i) => <mesh key={i} position={[0, 3.1 - i * 0.24, 0]} rotation-x={Math.PI / 2}><torusGeometry args={[0.185, 0.032, 8, 28, Math.PI * 1.6]} /><meshStandardMaterial color="#f7efe4" /></mesh>)}
      {branches.map((b, i) => <Pipe key={i} points={b.points} r={b.r}><meshStandardMaterial color="#e8b7a5" roughness={0.6} /></Pipe>)}
      {[-1, 1].map((d, i) => <mesh key={d} ref={(m) => (lungs.current[i] = m)} geometry={geo[i]} position={[d, -0.25, 0]}><meshStandardMaterial color="#ee9a94" transparent opacity={0.48} roughness={0.5} depthWrite={false} /></mesh>)}
      <group ref={ribs}>{Array.from({ length: 7 }, (_, i) => { const y = 1.0 - i * 0.5, w = 1.55 + Math.sin(((i + 1.4) / 8.5) * Math.PI) * 0.62; return <group key={i} position-y={y} rotation-x={0.28}><mesh rotation-x={Math.PI / 2} scale={[w, w * 0.72, 1]}><torusGeometry args={[1, 0.045, 10, 72]} /><meshStandardMaterial color="#efe6d2" roughness={0.6} /></mesh></group>; })}<mesh position={[0, -0.2, 1.62]} rotation-x={0.06}><boxGeometry args={[0.3, 2.1, 0.1]} /><meshStandardMaterial color="#efe6d2" roughness={0.6} /></mesh></group>
      <mesh ref={dome} geometry={domeGeo} position-y={-2.75}><meshStandardMaterial color="#b5474a" roughness={0.5} side={THREE.DoubleSide} /></mesh>
      <Balls count={44} size={0.055} glow colour="#8fe0ff" place={(i, v) => { const s = sim.current, p = (((s.flow * 0.6 + i / 44) % 1) + 1) % 1; air[i % 2].getPoint(p, v); v.x += Math.sin(i * 9) * 0.09; v.z += Math.cos(i * 5) * 0.09; return Math.abs(s.speed) > 0.05 ? 1 : 0.4; }} />
      <Tag at={[0.75, 2.5, 0]}>Trachea</Tag><Tag at={[-2.25, 0.9, 0.6]}>Ribs</Tag><Tag at={[1.05, 0.5, 0.9]}>Lung</Tag><Tag at={[0, -2.5, 1.7]}>Diaphragm</Tag>
    </>
  );
}

function Alveolus() {
  const clock = useRef(0);
  const blood = useMemo(() => new THREE.CatmullRomCurve3([[-4, -1.9, 0.2], [-2.3, -1.75, 0.2], [-1.3, -1.75, 0.2], [0, -1.95, 0.2], [1.3, -1.75, 0.2], [2.3, -1.75, 0.2], [4, -1.9, 0.2]].map((p) => new THREE.Vector3(...p))), []);
  const geo = useMemo(() => { const g = new THREE.SphereGeometry(1.55, 56, 40, 0, Math.PI * 2, 0, Math.PI); return g; }, []);
  useFrame((_, dt) => { clock.current += Math.min(dt, 0.05); });
  const N = 11, at = (i) => (clock.current * 0.085 + i / N) % 1;
  const cross = (i, v, up) => { const k = (clock.current * 0.22 + i * 0.137) % 1, x = -1.05 + ((i * 0.618) % 1) * 2.1; const y0 = -0.3 + Math.sin(i * 3) * 0.7, y1 = -1.8; const e = up ? 1 - k : k; v.set(x + Math.sin(k * 6 + i) * 0.1, y0 + (y1 - y0) * e, 0.35 + Math.cos(i * 2) * 0.25); return Math.min(1, Math.sin(k * Math.PI) * 2.4); };
  return (
    <>
      <mesh geometry={geo} position-y={0}><meshStandardMaterial color="#f2aaa2" transparent opacity={0.33} roughness={0.4} side={THREE.DoubleSide} depthWrite={false} /></mesh>
      {[[-1.9, 1.4], [1.95, 1.35]].map(([x, y]) => <mesh key={x} position={[x, y, -0.7]}><sphereGeometry args={[1.05, 40, 28]} /><meshStandardMaterial color="#f2aaa2" transparent opacity={0.22} depthWrite={false} /></mesh>)}
      <Pipe points={[[0, 2.7, 0], [0.05, 2.1, 0], [0, 1.45, 0]]} r={0.42}><meshStandardMaterial color="#f2aaa2" transparent opacity={0.4} depthWrite={false} side={THREE.DoubleSide} /></Pipe>
      <mesh><tubeGeometry args={[blood, 90, 0.36, 24]} /><meshStandardMaterial color="#d98a86" transparent opacity={0.3} depthWrite={false} side={THREE.DoubleSide} /></mesh>
      <group>{Array.from({ length: N }, (_, i) => <Cell key={i} at={() => at(i)} path={blood} />)}</group>
      <Balls count={18} size={0.085} colour="#ff5a4d" glow place={(i, v) => cross(i, v, false)} />
      <Balls count={18} size={0.085} colour="#8fe0ff" glow place={(i, v) => cross(i + 0.5, v, true)} />
      <Tag at={[0, 0.9, 1.3]}>Air in the alveolus</Tag><Tag at={[-3.1, -2.55, 0]}>From the heart</Tag><Tag at={[3.1, -2.55, 0]}>Back to the heart</Tag><Tag at={[0, -2.65, 0.6]}>Capillary</Tag>
    </>
  );
}
function Cell({ at, path }) {
  const ref = useRef(), mat = useRef();
  const c = useMemo(() => [new THREE.Color("#7a2a4a"), new THREE.Color("#f0362f")], []);
  useFrame(() => { const p = at(); path.getPoint(p, ref.current.position); ref.current.rotation.z = p * 9; mat.current.color.copy(c[0]).lerp(c[1], THREE.MathUtils.smoothstep(p, 0.3, 0.7)); });
  return <mesh ref={ref} scale={[1, 1, 0.42]}><sphereGeometry args={[0.24, 24, 18]} /><meshStandardMaterial ref={mat} roughness={0.35} /></mesh>;
}

export default function Breathing() {
  const [mode, setMode] = useState("chest");
  const [rate, setRate] = useState(12);
  const [depth, setDepth] = useState(1);
  const sim = useRef({ t: 0, x: 0, speed: 0, flow: 0 });
  const live = useLive(() => ({ ...sim.current }), 80);
  const state = Math.abs(live.speed) < 0.05 * depth ? "still" : live.speed > 0 ? "in" : "out";
  const last = useRef("in"); if (state !== "still") last.current = state;
  const inwards = last.current === "in";

  return (
    <LabPage
      syllabus="breathing" title="Breathing and Gas Exchange" hint={mode === "chest" ? "Watch the ribs and the diaphragm move together." : "Red dots are oxygen. Blue dots are carbon dioxide."}
      scene={
        <SimCanvas camera={{ position: [1.5, 0.8, 9], fov: 40 }}>
          <Stage view={mode === "chest" ? { at: [1.6, 1.2, 11.2], look: [0, 0.75, 0] } : { at: [0.8, 1, 9.6], look: [0, 0.55, 0] }} viewKey={mode} width={mode === "chest" ? 5.8 : 7.4} floor={null}>
            {mode === "chest" ? <Chest sim={sim} rate={rate} depth={depth} /> : <Alveolus />}
          </Stage>
        </SimCanvas>
      }
    >
      <Segmented label="Mode" options={[{ id: "chest", label: "Breathing" }, { id: "alveolus", label: "Gas exchange" }]} value={mode} onChange={setMode} />
      {mode === "chest" ? (
        <>
          <div className="mt-4 space-y-4">
            <Slider label="Breathing rate" display={`${rate} breaths a minute`} min={6} max={40} step={1} value={rate} onChange={setRate} />
            <Slider label="Depth" display={{ 0.5: "Shallow", 1: "Resting", 1.5: "Deep", 2: "Very deep" }[depth]} min={0.5} max={2} step={0.5} value={depth} onChange={setDepth} />
          </div>
          <div className="mt-4 rounded-xl bg-black/25 p-4">
            <h2 className="text-lg font-semibold">{inwards ? "Breathing in" : "Breathing out"}</h2>
            <ol className="mt-2 list-decimal space-y-1 pl-5 text-sm leading-relaxed">
              {(inwards
                ? ["The external intercostal muscles contract and pull the ribs up and out.", "The diaphragm contracts and flattens.", "The chest gets bigger, so the pressure in the lungs falls below the air outside.", "Air moves in."]
                : ["The external intercostal muscles relax, and the ribs move down and in.", "The diaphragm relaxes and domes upwards.", "The chest gets smaller, so the pressure in the lungs rises above the air outside.", "Air moves out."]).map((x) => <li key={x}>{x}</li>)}
            </ol>
          </div>
          <div className="mt-2"><Facts rows={[["Air in the lungs", `${lungVolume(live.x).toFixed(1)} litres`], ["Pressure compared with outside", `${pressureGap(live.speed) > 0.005 ? "+" : ""}${pressureGap(live.speed).toFixed(2)} kPa`], ["Air moved in a minute", `${(rate * depth * 0.5).toFixed(1)} litres`]]} /></div>
          <P quiet>In exercise you breathe faster and deeper, to take in more oxygen and remove more carbon dioxide. When you breathe out hard, the internal intercostal muscles contract too.</P>
        </>
      ) : (
        <>
          <P>Blood arriving at an alveolus has less oxygen and more carbon dioxide than the air inside it. So <strong>oxygen diffuses into the blood</strong> and <strong>carbon dioxide diffuses out</strong>.</P>
          <h2 className="mt-5 text-sm font-semibold">Why alveoli are good at this</h2>
          <ul className="mt-2 list-disc space-y-1 pl-5 text-sm leading-relaxed"><li>There are hundreds of millions, so the surface is very large.</li><li>Their walls are one cell thick, so the distance is very short.</li><li>Many capillaries keep blood moving past.</li><li>Breathing keeps the air fresh.</li></ul>
          <h2 className="mt-5 text-sm font-semibold">Air in and out</h2>
          <Facts rows={[["", "In / Out"], ["Oxygen", "21% / 16%"], ["Carbon dioxide", "0.04% / 4%"], ["Nitrogen", "78% / 78%"], ["Water vapour", "Varies / Saturated"]]} />
        </>
      )}
    </LabPage>
  );
}
