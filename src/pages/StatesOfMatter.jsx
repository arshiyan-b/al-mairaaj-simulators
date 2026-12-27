import React, { useMemo, useRef, useState } from "react";
import { useFrame } from "@react-three/fiber";
import { Flame, Snowflake } from "lucide-react";
import * as THREE from "three";
import SimCanvas from "../ui/SimCanvas";
import LabPage, { Facts } from "../ui/LabPage";
import { Segmented, Slider } from "../ui/controls";
import { Tag } from "../ui/lab3d";
import { Balls, Choices, Glass, Graph, P, Stage, useLive } from "../ui/kit";
import { heat } from "../models/chemistry";

const N = 96, W = 1.7, R = 0.17;
const SUBSTANCES = {
  Water: { melts: 0, boils: 100, from: -40, to: 140, colour: "#5fb8f0" },
  Oxygen: { melts: -218, boils: -183, from: -240, to: -150, colour: "#e8604c" },
  Iron: { melts: 1538, boils: 2862, from: 900, to: 3300, colour: "#b9c3c7" },
};
const PHASES = {
  solid: ["Solid", "Particles are packed close together in a regular pattern. They only vibrate about fixed places, so a solid keeps its shape."],
  melting: ["Melting", "The heat is being used to pull particles out of their places, not to make them faster. That is why the temperature stays the same."],
  liquid: ["Liquid", "Particles are still close together, but in no pattern. They slide past each other, so a liquid flows and takes the shape of its container."],
  boiling: ["Boiling", "The heat is being used to separate the particles completely. The temperature stays the same until all the liquid has gone."],
  gas: ["Gas", "Particles are far apart and move quickly in all directions. They spread out to fill the whole container."],
};

function Particles({ live, colour }) {
  const p = useMemo(() => Array.from({ length: N }, (_, i) => {
    const layer = Math.floor(i / 16), a = i % 16;
    const home = new THREE.Vector3(((a % 4) - 1.5) * 0.4, -1.25 + layer * 0.4, (Math.floor(a / 4) - 1.5) * 0.4);
    // The surface melts and boils first.
    return { home, at: home.clone(), v: new THREE.Vector3((Math.random() - 0.5) * 2, Math.random() * 2, (Math.random() - 0.5) * 2), order: 1 - (i + Math.random() * 14) / (N + 14) };
  }), []);
  const push = useMemo(() => new THREE.Vector3(), []);
  useFrame((_, dt) => {
    const step = Math.min(dt, 0.033), { melted, boiled, warm } = live.current;
    const kinds = p.map((q) => (q.order < boiled ? 2 : q.order < melted ? 1 : 0));
    for (let i = 0; i < N; i++) {
      const q = p[i];
      if (kinds[i] === 0) {
        q.at.lerp(q.home, 1 - Math.exp(-step * 8));
        q.v.set(0, 0, 0);
        continue;
      }
      if (kinds[i] === 1) {
        q.v.y -= 7 * step;
        q.v.multiplyScalar(1 - 2.6 * step);
        const kick = (2.2 + warm * 2.2) * Math.sqrt(step) * 1.6;
        q.v.x += (Math.random() - 0.5) * kick * 2; q.v.y += (Math.random() - 0.5) * kick; q.v.z += (Math.random() - 0.5) * kick * 2;
      } else {
        const want = 2.6 + warm * 1.6, now = q.v.length() || 0.1;
        if (now < want * 0.6) q.v.y += 5 * step;
        q.v.multiplyScalar(1 + (want / now - 1) * Math.min(1, step * 2));
      }
      q.at.addScaledVector(q.v, step);
    }
    // Keep particles from overlapping, and inside the box.
    for (let i = 0; i < N; i++) {
      const a = p[i];
      for (let j = i + 1; j < N; j++) {
        const b = p[j];
        push.subVectors(a.at, b.at);
        const d2 = push.lengthSq();
        if (d2 > 0.1296 || d2 === 0) continue;
        const d = Math.sqrt(d2);
        push.multiplyScalar(((0.36 - d) / d) * 0.5);
        if (kinds[i]) a.at.add(push);
        if (kinds[j]) b.at.sub(push);
      }
      if (!kinds[i]) continue;
      for (const k of ["x", "y", "z"]) {
        const lim = W - R;
        if (a.at[k] > lim) { a.at[k] = lim; a.v[k] = -Math.abs(a.v[k]) * (kinds[i] === 2 ? 1 : 0.3); }
        if (a.at[k] < -lim) { a.at[k] = -lim; a.v[k] = Math.abs(a.v[k]) * (kinds[i] === 2 ? 1 : 0.3); }
      }
    }
  });
  return <Balls count={N} size={R} colour={colour} detail={20} place={(i, v, dt, t) => { const q = p[i], s = q.v.lengthSq() ? 0 : 0.012 + live.current.warm * 0.03; v.set(q.at.x + Math.sin(t * 31 + i) * s, q.at.y + Math.sin(t * 37 + i * 2) * s, q.at.z + Math.sin(t * 29 + i * 3) * s); }} />;
}

function Heater({ live }) {
  const flames = useRef();
  useFrame(({ clock }) => { const h = live.current.dir; flames.current.children.forEach((f, i) => { f.visible = h > 0; f.scale.y = 0.8 + 0.35 * Math.sin(clock.elapsedTime * 13 + i * 2); }); });
  return <group ref={flames} position-y={-2.35}>{[-0.9, -0.3, 0.3, 0.9].map((x) => <mesh key={x} position={[x, 0.2, 0]}><coneGeometry args={[0.16, 0.6, 18]} /><meshBasicMaterial color="#ffae42" transparent opacity={0.85} toneMapped={false} /></mesh>)}</group>;
}

function GasBox({ temp, volume, live }) {
  const n = 60, lid = useRef();
  const p = useMemo(() => Array.from({ length: n }, () => ({ at: new THREE.Vector3((Math.random() - 0.5) * 2.4, (Math.random() - 0.5) * 2.4, (Math.random() - 0.5) * 2.4), v: new THREE.Vector3().randomDirection() })), []);
  const top = useRef(1.6);
  useFrame((_, dt) => {
    const step = Math.min(dt, 0.04), speed = 2.4 * Math.sqrt(temp / 300);
    top.current += (-1.6 + 3.2 * volume - top.current) * Math.min(1, step * 5);
    lid.current.position.y = top.current + 0.08;
    for (const q of p) {
      q.at.addScaledVector(q.v, speed * step);
      for (const k of ["x", "y", "z"]) {
        const hi = k === "y" ? top.current - 0.1 : 1.5, lo = -1.5;
        if (q.at[k] > hi) { q.at[k] = hi; if (q.v[k] > 0) { q.v[k] *= -1; live.current.hits++; } }
        if (q.at[k] < lo) { q.at[k] = lo; if (q.v[k] < 0) { q.v[k] *= -1; live.current.hits++; } }
      }
    }
    live.current.time += step;
  });
  return (
    <>
      <Balls count={n} size={0.1} colour="#8fe0ff" place={(i, v) => { v.copy(p[i].at); }} />
      <group ref={lid}><mesh castShadow><boxGeometry args={[3.24, 0.14, 3.24]} /><meshStandardMaterial color="#8c9a9d" metalness={0.8} roughness={0.3} transparent opacity={0.75} /></mesh><mesh position-y={0.7}><cylinderGeometry args={[0.1, 0.1, 1.3, 20]} /><meshStandardMaterial color="#8c9a9d" metalness={0.8} roughness={0.3} /></mesh><Tag at={[0.6, 0.35, 0]}>Piston</Tag></group>
    </>
  );
}

export default function StatesOfMatter() {
  const [mode, setMode] = useState("states");
  const [name, setName] = useState("Water");
  const [q, setQ] = useState(6);
  const [dir, setDir] = useState(0);
  const [temp, setTemp] = useState(300);
  const [volume, setVolume] = useState(1);
  const sub = SUBSTANCES[name];
  const now = heat(q, sub);
  const live = useRef({});
  live.current = { ...now, dir, warm: q / 100 };
  const gas = useRef({ hits: 0, time: 0 });
  const curve = useMemo(() => Array.from({ length: 101 }, (_, i) => [i, heat(i, sub).temp]), [sub]);

  // Heating and cooling run by themselves until the end is reached.
  useLive(() => { if (dir) setQ((v) => { const n = Math.min(100, Math.max(0, v + dir * 0.9)); if (n === 0 || n === 100) setDir(0); return n; }); return 0; }, 90);

  return (
    <LabPage
      syllabus="states" title="States of Matter" hint={mode === "states" ? "Heat it and watch the particles." : "Change the temperature and the volume."}
      scene={
        <SimCanvas camera={{ position: [3, 2.2, 6.4], fov: 40 }}>
          <Stage view={{ at: [3, 1.9, 6.6], look: [0, -0.25, 0] }} viewKey={mode} width={7.2} floor={-2.4}>
            <mesh><boxGeometry args={[W * 2, W * 2, W * 2]} /><Glass opacity={0.1} /></mesh>
            <lineSegments><edgesGeometry args={[new THREE.BoxGeometry(W * 2, W * 2, W * 2)]} /><lineBasicMaterial color="#cfeeea" transparent opacity={0.45} /></lineSegments>
            {mode === "states" ? <><Particles key={name} live={live} colour={sub.colour} /><Heater live={live} /></> : <GasBox temp={temp} volume={volume} live={gas} />}
          </Stage>
        </SimCanvas>
      }
    >
      <Segmented label="Mode" options={[{ id: "states", label: "Changing state" }, { id: "gas", label: "Gas pressure" }]} value={mode} onChange={setMode} />
      {mode === "states" ? (
        <>
          <Choices label="Substance" options={Object.keys(SUBSTANCES)} value={name} onChange={(n) => { setName(n); setQ(6); setDir(0); }} />
          <div className="mt-3 grid grid-cols-2 gap-2">
            <button className={dir > 0 ? "btn-primary" : "btn-quiet"} disabled={q >= 100} onClick={() => setDir(dir > 0 ? 0 : 1)}><Flame className="h-4 w-4" /> {dir > 0 ? "Stop" : "Heat"}</button>
            <button className={dir < 0 ? "btn-primary" : "btn-quiet"} disabled={q <= 0} onClick={() => setDir(dir < 0 ? 0 : -1)}><Snowflake className="h-4 w-4" /> {dir < 0 ? "Stop" : "Cool"}</button>
          </div>
          <Graph lines={[{ points: curve }]} x={{ min: 0, max: 100, label: "Heat added" }} y={{ min: sub.from, max: sub.to, label: "Temperature" }} dot={[q, now.temp]} />
          <div className="mt-1"><Facts rows={[["Temperature", `${Math.round(now.temp)} °C`], ["Melting point", `${sub.melts} °C`], ["Boiling point", `${sub.boils} °C`]]} /></div>
          <div key={now.phase} className="reveal mt-3 rounded-xl bg-black/25 p-4" aria-live="polite"><h2 className="text-lg font-semibold">{dir < 0 && now.phase === "melting" ? "Freezing" : dir < 0 && now.phase === "boiling" ? "Condensing" : PHASES[now.phase][0]}</h2><p className="mt-1 text-sm leading-relaxed">{dir < 0 && now.phase === "melting" ? "Particles settle back into fixed places and give out heat, so the temperature stays the same." : dir < 0 && now.phase === "boiling" ? "Gas particles come back together and give out heat, so the temperature stays the same." : PHASES[now.phase][1]}</p></div>
          <P quiet>Boiling happens at one temperature, all through the liquid. Evaporation happens only at the surface, and at any temperature.</P>
        </>
      ) : (
        <>
          <div className="mt-4 space-y-4">
            <Slider label="Temperature" display={`${temp} K (${temp - 273} °C)`} min={150} max={600} step={10} value={temp} onChange={setTemp} />
            <Slider label="Volume" display={`${Math.round(volume * 100)}%`} min={0.35} max={1} step={0.05} value={volume} onChange={setVolume} />
          </div>
          <div className="mt-4"><p className="flex justify-between text-sm"><span className="text-haze">Pressure</span><strong className="tabular-nums">{Math.round((temp / 300 / volume) * 100)} kPa</strong></p><div className="mt-2 h-2.5 rounded-full bg-black/30"><div className="h-full rounded-full bg-marigold" style={{ width: `${Math.min(100, (temp / 300 / volume) * 17.5)}%` }} /></div></div>
          <P>Gas pressure comes from particles hitting the walls. Hotter particles move faster, so they hit harder and more often. In a smaller volume they reach the walls sooner, so they hit more often.</P>
          <P>At a constant temperature, halving the volume doubles the pressure. At a constant volume, doubling the temperature in kelvin doubles the pressure.</P>
          <P quiet>If the piston could move freely, heating the gas would make its volume grow instead.</P>
        </>
      )}
    </LabPage>
  );
}
