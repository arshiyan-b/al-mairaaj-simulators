import React, { useRef, useState } from "react";
import { useFrame } from "@react-three/fiber";
import { Pause, Play, RotateCcw } from "lucide-react";
import SimCanvas from "../ui/SimCanvas";
import LabPage, { Facts } from "../ui/LabPage";
import { Segmented } from "../ui/controls";
import { Tag } from "../ui/lab3d";
import { Balls, Choices, Graph, Heading, P, Stage, useLive } from "../ui/kit";
import { decayChance } from "../models/physics";

const N = 400, SIDE = 20, SECONDS = 4; // one half-life lasts 4 s on screen
const ISOTOPES = {
  "Carbon-14": { half: 5730, unit: "years", use: "Dating wood, cloth and bone. Its half-life is long enough to measure ages up to about 50,000 years." },
  "Iodine-131": { half: 8, unit: "days", use: "Treating the thyroid gland. It lasts long enough to work, and is nearly gone after a few months." },
  "Technetium-99m": { half: 6, unit: "hours", use: "A tracer for medical scans. It gives out gamma rays, and most of it has decayed by the next day." },
  "Uranium-238": { half: 4.5, unit: "billion years", use: "Dating the oldest rocks on Earth." },
};
const RAYS = {
  alpha: { label: "Alpha", symbol: "α", colour: "#ff8f73", stop: 0, is: "2 protons and 2 neutrons, a helium nucleus", charge: "+2", ion: "Strong", by: "A sheet of paper, or a few centimetres of air" },
  beta: { label: "Beta", symbol: "β", colour: "#7cc8ff", stop: 1, is: "A fast electron from the nucleus", charge: "−1", ion: "Medium", by: "A few millimetres of aluminium" },
  gamma: { label: "Gamma", symbol: "γ", colour: "#c9ff8d", stop: 2, is: "An electromagnetic wave", charge: "0", ion: "Weak", by: "Thick lead or concrete, which reduces it but never stops it all" },
};
const WALLS = [{ x: -0.9, w: 0.04, colour: "#f4efe2", name: "Paper" }, { x: 0.6, w: 0.16, colour: "#b8c6cc", name: "Aluminium" }, { x: 2.1, w: 0.75, colour: "#58656b", name: "Lead" }];

const fresh = () => ({ alive: new Uint8Array(N).fill(1), flash: new Float32Array(N), t: 0, left: N, trace: [[0, N]], playing: false });

function Sample({ sim }) {
  useFrame((_, dt) => {
    const s = sim.current, step = Math.min(dt, 0.05);
    for (let i = 0; i < N; i++) if (s.flash[i] > 0) s.flash[i] -= step;
    if (!s.playing) return;
    const p = decayChance(step, SECONDS);
    for (let i = 0; i < N; i++) if (s.alive[i] && Math.random() < p) { s.alive[i] = 0; s.flash[i] = 0.6; s.left--; }
    s.t += step;
    if (s.t - s.trace[s.trace.length - 1][0] > 0.12) s.trace.push([s.t, s.left]);
    if (s.t >= SECONDS * 6) s.playing = false;
  });
  return (
    <Balls
      count={N} size={0.115}
      place={(i, v) => { v.set(((i % SIDE) - 9.5) * 0.3, Math.sin(i * 7.3) * 0.02, (Math.floor(i / SIDE) - 9.5) * 0.3); return 1 + Math.max(0, sim.current.flash[i]) * 1.1; }}
      tint={(i) => (sim.current.flash[i] > 0 ? "#fff6d8" : sim.current.alive[i] ? "#f2b441" : "#1f5a5e")}
    />
  );
}

function Radiation({ kind }) {
  const ray = RAYS[kind];
  const seeds = useRef(Array.from({ length: 26 }, (_, i) => ({ p: i / 26, y: (Math.random() - 0.5) * 0.7, z: (Math.random() - 0.5) * 0.7, through: Math.random() < 0.2 })));
  const end = (s) => (kind === "gamma" ? (s.through ? 4.2 : WALLS[2].x - 0.3 + s.y) : WALLS[ray.stop].x);
  return (
    <>
      <mesh position={[-3.1, 0, 0]} castShadow><boxGeometry args={[0.9, 1.1, 1.1]} /><meshStandardMaterial color="#33474a" metalness={0.7} roughness={0.4} /></mesh>
      <mesh position={[-2.62, 0, 0]} rotation-z={Math.PI / 2}><cylinderGeometry args={[0.3, 0.3, 0.1, 32]} /><meshBasicMaterial color={ray.colour} toneMapped={false} /></mesh>
      <Tag at={[-3.1, 0.85, 0]}>Source</Tag>
      {WALLS.map((w, i) => <group key={w.name} position={[w.x, 0, 0]}><mesh castShadow><boxGeometry args={[w.w, 2.1, 2.1]} /><meshStandardMaterial color={w.colour} metalness={i ? 0.7 : 0} roughness={0.45} transparent opacity={0.9} /></mesh><Tag at={[0, 1.35, 0]} strong={i === ray.stop}>{w.name}</Tag></group>)}
      <Balls
        key={kind} count={26} size={kind === "alpha" ? 0.1 : kind === "beta" ? 0.05 : 0.045} colour={ray.colour} glow
        place={(i, v, dt) => {
          const s = seeds.current[i], stop = end(s);
          s.p += (dt * (kind === "alpha" ? 1.3 : kind === "beta" ? 2.4 : 3.2)) / 7;
          if (s.p > 1) s.p -= 1;
          const x = -2.6 + s.p * 7;
          v.set(Math.min(x, stop), s.y + (kind === "gamma" ? Math.sin(x * 16) * 0.06 : 0), s.z);
          return x > stop ? Math.max(0, 1 - (x - stop) * 3) : 1;
        }}
      />
    </>
  );
}

export default function RadioactiveDecay() {
  const [mode, setMode] = useState("decay");
  const [name, setName] = useState("Carbon-14");
  const [ray, setRay] = useState("alpha");
  const sim = useRef(fresh());
  const live = useLive(() => ({ t: sim.current.t, left: sim.current.left, playing: sim.current.playing, trace: sim.current.trace.slice() }));
  const iso = ISOTOPES[name];
  const halves = live.t / SECONDS;
  const ideal = Array.from({ length: 61 }, (_, i) => [i / 10, N * Math.pow(0.5, i / 10)]);

  return (
    <LabPage
      syllabus="decay" title="Radioactive Decay" hint={mode === "decay" ? "400 nuclei. A gold one hasn't decayed yet." : "See which barrier stops each radiation."}
      scene={
        <SimCanvas camera={{ position: [0, 6.4, 5.4], fov: 40 }}>
          <Stage view={mode === "decay" ? { at: [0, 6.6, 5.2], look: [0, 0, 0] } : { at: [1.2, 3, 7.4], look: [0.2, 0, 0] }} viewKey={mode} width={mode === "decay" ? 8.4 : 8.8} floor={mode === "decay" ? -0.4 : -1.4}>
            {mode === "decay" ? <Sample sim={sim} /> : <Radiation kind={ray} />}
          </Stage>
        </SimCanvas>
      }
    >
      <Segmented label="Mode" options={[{ id: "decay", label: "Half-life" }, { id: "rays", label: "Alpha, beta, gamma" }]} value={mode} onChange={setMode} />
      {mode === "decay" ? (
        <>
          <Choices label="Isotope" options={Object.keys(ISOTOPES)} value={name} onChange={(n) => { setName(n); sim.current = fresh(); }} />
          <div className="mt-3 grid grid-cols-2 gap-2">
            <button className="btn-primary" disabled={live.t >= SECONDS * 6} onClick={() => { sim.current.playing = !sim.current.playing; }}>{live.playing ? <Pause className="h-4 w-4" /> : <Play className="h-4 w-4" />} {live.playing ? "Pause" : "Start"}</button>
            <button className="btn-quiet" onClick={() => { sim.current = fresh(); }}><RotateCcw className="h-4 w-4" /> New sample</button>
          </div>
          <Graph lines={[{ points: ideal, colour: "#a9c6c2", dashed: true }, { points: live.trace.map(([t, n]) => [t / SECONDS, n]) }]} x={{ min: 0, max: 6, label: "Half-lives passed" }} y={{ min: 0, max: N, label: "Nuclei left", top: N }} dot={[halves, live.left]} />
          <div className="mt-1"><Facts rows={[["Nuclei left", `${live.left} of ${N}`], ["Time passed", `${Number((halves * iso.half).toPrecision(3)).toLocaleString("en-GB")} ${iso.unit}`], ["Half-life", `${iso.half.toLocaleString("en-GB")} ${iso.unit}`]]} /></div>
          <P>Nobody can say which nucleus will decay next, or when. But in a large sample, about half decay in every half-life. The dashed line is the exact halving pattern.</P>
          <Heading>{name}</Heading><P className="!mt-1">{iso.use}</P>
        </>
      ) : (
        <>
          <Segmented label="Radiation" options={Object.entries(RAYS).map(([id, r]) => ({ id, label: `${r.label} ${r.symbol}` }))} value={ray} onChange={setRay} className="mt-3" />
          <div className="mt-3"><Facts rows={[["What it is", RAYS[ray].is], ["Charge", RAYS[ray].charge], ["Ionising power", RAYS[ray].ion], ["Stopped by", RAYS[ray].by]]} /></div>
          <P>Alpha is the most ionising, so it loses its energy quickly and doesn't go far. Gamma is the least ionising, so it goes the furthest.</P>
        </>
      )}
    </LabPage>
  );
}
