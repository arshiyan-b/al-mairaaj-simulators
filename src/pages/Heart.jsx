import React, { useMemo, useRef, useState } from "react";
import { useFrame } from "@react-three/fiber";
import * as THREE from "three";
import SimCanvas from "../ui/SimCanvas";
import LabPage, { Facts } from "../ui/LabPage";
import { Segmented, Slider } from "../ui/controls";
import { Tag } from "../ui/lab3d";
import { Balls, P, PartList, Pipe, Stage, tap, useLive } from "../ui/kit";
import { beatPhase } from "../models/biology";

const BLUE = "#4f86d9", RED = "#e2453f";
const PARTS = [
  { id: "ra", name: "Right atrium", at: [-0.95, 0.65, 0.6], text: "Receives blood from the body, low in oxygen, and pushes it into the right ventricle. Its wall is thin because it only has to push blood a short way." },
  { id: "rv", name: "Right ventricle", at: [-0.65, -0.65, 0.6], text: "Pumps blood to the lungs, which are close by. It has a thinner wall than the left ventricle, so the pressure is lower and doesn't damage the lungs." },
  { id: "la", name: "Left atrium", at: [0.95, 0.65, 0.6], text: "Receives blood from the lungs, rich in oxygen, and pushes it into the left ventricle." },
  { id: "lv", name: "Left ventricle", at: [0.85, -0.7, 0.6], text: "Pumps blood all round the body, so it has the thickest wall and makes the highest pressure." },
  { id: "septum", name: "Septum", at: [0.12, -0.75, 0.6], text: "The wall of muscle down the middle. It keeps blood with little oxygen apart from blood with plenty." },
  { id: "av", name: "Atrioventricular valves", at: [-1.0, 0.02, 0.7], text: "Between the atria and ventricles. They shut when the ventricles contract, so blood can't go back up." },
  { id: "sl", name: "Semilunar valves", at: [-0.2, 0.25, 0.8], text: "At the start of the two arteries. They shut when the ventricles relax, so blood can't fall back in." },
  { id: "vc", name: "Vena cava", at: [-1.25, 2.1, 0.2], text: "The large vein that brings blood back from the body to the right atrium." },
  { id: "pa", name: "Pulmonary artery", at: [-0.45, 2.0, 0.6], text: "Carries blood from the right ventricle to the lungs. It is the only artery that carries blood low in oxygen." },
  { id: "pv", name: "Pulmonary vein", at: [2.35, 0.95, 0.2], text: "Brings blood from the lungs to the left atrium. It is the only vein that carries blood rich in oxygen." },
  { id: "ao", name: "Aorta", at: [1.1, 2.6, 0.2], text: "The largest artery. It carries blood at high pressure from the left ventricle to the body." },
];

const loop = (pts) => new THREE.Shape(new THREE.CatmullRomCurve3(pts.map(([x, y]) => new THREE.Vector3(x, y, 0)), true, "catmullrom", 0.55).getPoints(90).map((p) => new THREE.Vector2(p.x, p.y)));
const OUTER = [[-1.5, 1.25], [-1.95, 0.5], [-1.8, -0.4], [-1.15, -1.35], [0.1, -2.2], [0.8, -2.35], [1.5, -1.75], [1.98, -0.6], [1.9, 0.5], [1.5, 1.25], [0.6, 1.45], [-0.6, 1.45]];
const ROOMS = {
  ra: [[-1.45, 0.95], [-1.65, 0.5], [-1.35, 0.14], [-0.75, 0.14], [-0.32, 0.42], [-0.35, 0.95], [-0.9, 1.15]],
  rv: [[-1.58, -0.18], [-1.32, -0.85], [-0.55, -1.6], [0.02, -1.85], [-0.02, -1.2], [-0.2, -0.5], [-0.38, -0.12], [-0.95, -0.06]],
  la: [[0.35, 0.95], [0.32, 0.45], [0.62, 0.16], [1.15, 0.16], [1.58, 0.48], [1.48, 0.95], [0.9, 1.15]],
  lv: [[0.5, -0.12], [0.38, -0.7], [0.58, -1.4], [0.78, -1.68], [0.98, -1.3], [1.24, -0.65], [1.26, -0.2], [0.9, -0.07]],
};

function Valve({ x, y, open, wide = 0.5, turn = 0, on }) {
  const l = useRef(), r = useRef();
  useFrame((_, dt) => { const a = open.current ? 1.15 : 0.12, k = 1 - Math.exp(-Math.min(dt, 0.05) * 22); l.current.rotation.z += (-a - l.current.rotation.z) * k; r.current.rotation.z += (a - r.current.rotation.z) * k; });
  const flap = <mesh position-x={wide / 4}><boxGeometry args={[wide / 2, 0.05, 0.5]} /><meshStandardMaterial color={on ? "#f2b441" : "#fff3dc"} emissive={on ? "#f2b441" : "#fff3dc"} emissiveIntensity={0.25} /></mesh>;
  return <group position={[x, y, 0.42]} rotation-z={turn}><group ref={l} position-x={-wide / 2}>{flap}</group><group position-x={wide / 2} rotation-y={Math.PI}><group ref={r}>{React.cloneElement(flap)}</group></group></group>;
}

function Heart({ clock, bpm, selected, onSelect, labels }) {
  const geo = useMemo(() => {
    const muscle = loop(OUTER);
    Object.values(ROOMS).forEach((r) => muscle.holes.push(new THREE.Path(loop(r).getPoints(90))));
    const opt = { depth: 0.9, bevelEnabled: true, bevelSize: 0.08, bevelThickness: 0.1, bevelSegments: 5, curveSegments: 40 };
    return { muscle: new THREE.ExtrudeGeometry(muscle, opt).translate(0, 0, -0.55), back: new THREE.ShapeGeometry(loop(OUTER)), rooms: Object.fromEntries(Object.entries(ROOMS).map(([id, r]) => [id, new THREE.ExtrudeGeometry(loop(r), { depth: 0.62, bevelEnabled: false }).translate(0, 0, -0.5)])) };
  }, []);
  const rooms = useRef({}), body = useRef(), avOpen = useRef(true), slOpen = useRef(false);
  const paths = useMemo(() => [
    [[-1.2, 2.9, -0.1], [-1.2, 1.4, 0], [-0.95, 0.6, 0.1], [-1.0, 0, 0.15], [-0.85, -0.6, 0.15], [-0.45, -0.75, 0.2], [-0.3, 0.1, 0.45], [-0.15, 1.5, 0.55], [-0.6, 2.25, 0.4], [-1.9, 2.4, 0.1]],
    [[2.9, 0.75, 0], [1.8, 0.75, 0], [0.95, 0.65, 0.1], [0.9, 0, 0.15], [0.95, -0.75, 0.15], [0.7, -0.6, 0.2], [0.5, 0.2, 0.2], [0.35, 1.7, 0.1], [0.75, 2.55, 0], [1.6, 2.2, -0.35], [1.75, 0.5, -0.8]],
  ].map((p) => new THREE.CatmullRomCurve3(p.map((q) => new THREE.Vector3(...q)), false, "catmullrom", 0.4)), []);
  const cells = useRef(Array.from({ length: 90 }, (_, i) => ({ p: Math.random(), side: i % 2, a: Math.random() * 6.28, r: Math.sqrt(Math.random()) })));

  useFrame((_, dt) => {
    const c = clock.current; c.part = (c.part + (Math.min(dt, 0.05) * bpm * c.slow) / 60) % 1;
    const now = beatPhase(c.part); avOpen.current = now.av; slOpen.current = now.semi;
    ["ra", "la"].forEach((id) => rooms.current[id]?.scale.setScalar(1 - 0.16 * now.squeeze[0]));
    ["rv", "lv"].forEach((id) => rooms.current[id]?.scale.set(1 - 0.24 * now.squeeze[1], 1 - 0.2 * now.squeeze[1], 1));
    const s = 1 - 0.025 * now.squeeze[1]; body.current.scale.set(s, s, 1);
    for (const q of cells.current) {
      const out = q.p > 0.52, go = out ? now.id === "ventricles" : now.id !== "ventricles" || q.p < 0.24;
      if (go) q.p = (q.p + (Math.min(dt, 0.05) * (bpm / 60) * c.slow) * (out ? 1.15 : 0.62)) % 1;
    }
  });
  const on = (id) => selected === id;
  const vessel = (id, colour) => <meshStandardMaterial color={on(id) ? "#f2b441" : colour} transparent opacity={0.5} roughness={0.35} depthWrite={false} side={THREE.DoubleSide} />;
  const mid = (id) => ROOMS[id].reduce((s, p) => [s[0] + p[0] / ROOMS[id].length, s[1] + p[1] / ROOMS[id].length], [0, 0]);
  return (
    <>
      <group ref={body}>
        <mesh geometry={geo.muscle} castShadow {...tap(() => onSelect("septum"))}><meshStandardMaterial color="#b5474a" roughness={0.45} /></mesh>
        <mesh geometry={geo.back} position-z={-0.52}><meshStandardMaterial color="#5a2429" roughness={0.8} /></mesh>
        {on("septum") && <mesh position={[0.14, -0.55, 0.46]} rotation-z={0.06}><planeGeometry args={[0.24, 2.1]} /><meshBasicMaterial color="#f2b441" transparent opacity={0.6} /></mesh>}
        {Object.keys(ROOMS).map((id) => { const [x, y] = mid(id); return <group key={id} position={[x, y, 0]} ref={(g) => (rooms.current[id] = g)}><mesh geometry={geo.rooms[id]} position={[-x, -y, 0]} {...tap(() => onSelect(id))}><meshStandardMaterial color={on(id) ? "#f2b441" : id[0] === "r" ? BLUE : RED} roughness={0.3} transparent opacity={0.72} /></mesh></group>; })}
        {[[-1.0, BLUE], [0.9, RED]].map(([x, c]) => <mesh key={x} position={[x, 0.05, 0.3]}><boxGeometry args={[0.5, 0.34, 0.5]} /><meshStandardMaterial color={c} transparent opacity={0.85} /></mesh>)}
      </group>
      <Valve x={-1.0} y={0.06} open={avOpen} on={on("av")} /><Valve x={0.9} y={0.06} open={avOpen} on={on("av")} />
      <Valve x={-0.28} y={0.18} open={slOpen} wide={0.4} turn={Math.PI} on={on("sl")} /><Valve x={0.5} y={0.18} open={slOpen} wide={0.36} turn={Math.PI} on={on("sl")} />
      <Pipe points={[[-1.2, 2.9, -0.1], [-1.2, 1.9, -0.05], [-1.15, 1.0, 0]]} r={0.26} {...tap(() => onSelect("vc"))}>{vessel("vc", BLUE)}</Pipe>
      <Pipe points={[[-1.6, -2.7, -0.75], [-1.75, -1, -0.8], [-1.4, 0.4, -0.35]]} r={0.24} {...tap(() => onSelect("vc"))}>{vessel("vc", BLUE)}</Pipe>
      <Pipe points={[[-0.35, -0.25, 0.4], [-0.2, 0.9, 0.55], [-0.15, 1.7, 0.5], [-0.75, 2.3, 0.35], [-2.0, 2.4, 0.1]]} r={0.23} {...tap(() => onSelect("pa"))}>{vessel("pa", BLUE)}</Pipe>
      <Pipe points={[[2.9, 0.75, 0], [2.1, 0.78, 0], [1.4, 0.7, 0]]} r={0.21} {...tap(() => onSelect("pv"))}>{vessel("pv", RED)}</Pipe>
      <Pipe points={[[0.52, -0.2, 0.25], [0.45, 0.9, 0.2], [0.35, 1.8, 0.1], [0.75, 2.6, 0], [1.6, 2.25, -0.35], [1.8, 0.8, -0.85], [1.75, -2.7, -0.95]]} r={0.27} {...tap(() => onSelect("ao"))}>{vessel("ao", RED)}</Pipe>
      <Balls count={90} size={0.06} glow place={(i, v) => { const q = cells.current[i]; paths[q.side].getPoint(q.p, v); v.x += Math.cos(q.a) * q.r * 0.16; v.z += Math.sin(q.a) * q.r * 0.1 + 0.12; v.y += Math.sin(q.a * 3) * 0.06; }} tint={(i) => (i % 2 ? "#ffb3ab" : "#b9d3ff")} />
      {PARTS.filter((p) => (labels ? ["ra", "rv", "la", "lv"].includes(p.id) || p.id === selected : p.id === selected)).map((p) => <Tag key={p.id} at={p.at} strong={p.id === selected}>{p.name}</Tag>)}
    </>
  );
}

function Circulation({ clock, bpm }) {
  // Two loops through the heart: up to the lungs, and down to the body.
  const loops = useMemo(() => [
    [[-0.45, 0, 0], [-0.55, 0.9, 0], [-1.6, 1.4, 0], [-1.5, 2.5, 0], [0, 2.75, 0], [1.5, 2.5, 0], [1.6, 1.4, 0], [0.55, 0.9, 0], [0.45, 0, 0]],
    [[0.45, 0, 0], [0.55, -0.9, 0], [1.9, -1.4, 0], [1.7, -2.6, 0], [0, -2.95, 0], [-1.7, -2.6, 0], [-1.9, -1.4, 0], [-0.55, -0.9, 0], [-0.45, 0, 0]],
  ].map((p) => new THREE.CatmullRomCurve3(p.map((q) => new THREE.Vector3(...q)), false, "catmullrom", 0.4)), []);
  const half = (c, a, b) => Array.from({ length: 12 }, (_, i) => c.getPoint(a + ((b - a) * i) / 11).toArray());
  const heart = useRef(), pos = useRef(0);
  useFrame((_, dt) => {
    const c = clock.current, step = Math.min(dt, 0.05); c.part = (c.part + (step * bpm * c.slow) / 60) % 1;
    const s = beatPhase(c.part).squeeze[1]; heart.current.scale.setScalar(1 - 0.09 * s);
    pos.current += step * (bpm / 60) * c.slow * (0.02 + 0.09 * s);
  });
  const at = (i) => (pos.current + i / 110) % 1;
  const tube = (c) => <meshStandardMaterial color={c} transparent opacity={0.45} roughness={0.35} depthWrite={false} />;
  return (
    <>
      <Pipe points={half(loops[0], 0, 0.5)} r={0.17}>{tube(BLUE)}</Pipe><Pipe points={half(loops[0], 0.5, 1)} r={0.17}>{tube(RED)}</Pipe>
      <Pipe points={half(loops[1], 0, 0.5)} r={0.17}>{tube(RED)}</Pipe><Pipe points={half(loops[1], 0.5, 1)} r={0.17}>{tube(BLUE)}</Pipe>
      <group ref={heart}>{[[-0.42, BLUE], [0.42, RED]].map(([x, c]) => <mesh key={x} position-x={x} scale={[0.82, 1.15, 0.75]} castShadow><sphereGeometry args={[0.62, 32, 24]} /><meshStandardMaterial color={c} roughness={0.4} /></mesh>)}</group>
      {[-0.65, 0.65].map((x) => <mesh key={x} position={[x, 2.7, 0]} scale={[0.8, 1.05, 0.6]}><sphereGeometry args={[0.72, 32, 24]} /><meshStandardMaterial color="#f0a7a0" transparent opacity={0.65} roughness={0.6} /></mesh>)}
      <mesh position={[0, -2.9, 0]}><capsuleGeometry args={[0.5, 1.7, 10, 28]} /><meshStandardMaterial color="#d99a72" transparent opacity={0.65} roughness={0.7} /></mesh>
      <Balls count={110} size={0.085} glow place={(i, v) => { const p = at(i), k = p < 0.45 ? 0 : 1; loops[k].getPoint(k ? (p - 0.45) / 0.55 : p / 0.45, v); }} tint={(i) => { const p = at(i); return (p > 0.225 && p < 0.725) ? "#ff8f87" : "#9cc2ff"; }} />
      <Tag at={[0, 3.65, 0]}>Lungs: blood gains oxygen</Tag><Tag at={[0, -3.75, 0]}>Body: blood gives up oxygen</Tag>
      <Tag at={[-0.75, 0, 0.8]}>Right side</Tag><Tag at={[0.75, 0, 0.8]}>Left side</Tag>
      <Tag at={[2.35, 1.5, 0]}>Pulmonary vein</Tag><Tag at={[-2.45, 1.5, 0]}>Pulmonary artery</Tag><Tag at={[2.35, -1.4, 0]}>Aorta</Tag><Tag at={[-2.45, -1.4, 0]}>Vena cava</Tag>
    </>
  );
}

const STEPS = { atria: "Both atria contract and push the last of the blood into the ventricles. This takes about 0.1 s.", ventricles: "Both ventricles contract. The atrioventricular valves snap shut and the semilunar valves open, so blood goes out into the arteries. This takes about 0.3 s.", rest: "All the muscle relaxes. The semilunar valves shut, and blood flows from the veins through the atria into the ventricles. This takes about 0.4 s." };

export default function HeartPage() {
  const [mode, setMode] = useState("parts");
  const [selected, setSelected] = useState(null);
  const [bpm, setBpm] = useState(70);
  const [slow, setSlow] = useState(true);
  const clock = useRef({ part: 0.6, slow: 0.4 });
  clock.current.slow = slow && mode !== "loops" ? 0.4 : 1;
  const phase = useLive(() => beatPhase(clock.current.part).id, 60);
  const show = { atria: ["Open", "Shut"], ventricles: ["Shut", "Open"], rest: ["Open", "Shut"] }[phase];

  return (
    <LabPage
      syllabus="heart" title="Heart and Circulation" hint={mode === "loops" ? "Blood passes through the heart twice on each trip." : "The heart cut open, seen from the front. Its right side is on your left."}
      scene={
        <SimCanvas camera={{ position: [0.6, 0.6, 9], fov: 40 }} onPointerMissed={(e) => e.type === "click" && setSelected(null)}>
          <Stage view={mode === "loops" ? { at: [0, 0.45, 13], look: [0, 0.45, 0] } : { at: [0.5, 1, 9.8], look: [0.1, 0.45, 0] }} viewKey={mode} width={mode === "loops" ? 6.2 : 5.8} floor={null}>
            {mode === "loops" ? <Circulation clock={clock} bpm={bpm} /> : <Heart clock={clock} bpm={bpm} selected={selected} labels={mode === "beat" || !selected} onSelect={(id) => { setMode("parts"); setSelected(id); }} />}
          </Stage>
        </SimCanvas>
      }
    >
      <Segmented label="Mode" options={[{ id: "parts", label: "Parts" }, { id: "beat", label: "Heartbeat" }, { id: "loops", label: "Circulation" }]} value={mode} onChange={(m) => { setMode(m); setSelected(null); }} />
      {mode !== "parts" && <div className="mt-4"><Slider label="Heart rate" display={`${bpm} beats a minute`} min={50} max={180} step={5} value={bpm} onChange={setBpm} /></div>}
      {mode === "parts" && <PartList items={PARTS} selected={selected} onSelect={setSelected} />}
      {mode === "beat" && (
        <>
          <label className="mt-3 flex items-center gap-2 text-sm"><input type="checkbox" checked={slow} onChange={(e) => setSlow(e.target.checked)} className="h-4 w-4 accent-[#f2b441]" /> Slow motion</label>
          <div className="mt-3 min-h-[170px] rounded-xl bg-black/25 p-4"><h2 className="text-lg font-semibold">{{ atria: "Atria contract", ventricles: "Ventricles contract", rest: "The heart relaxes" }[phase]}</h2><p className="mt-1 text-sm leading-relaxed">{STEPS[phase]}</p></div>
          <div className="mt-2"><Facts rows={[["Atrioventricular valves", show[0]], ["Semilunar valves", show[1]], ["One beat takes", `${(60 / bpm).toFixed(2)} s`]]} /></div>
          <P>The "lub-dub" you hear is the valves shutting: first the atrioventricular valves, then the semilunar valves.</P>
          <P quiet>The times in the text are for a resting heart. During exercise the heart beats faster, mainly by resting for less time, so muscles get more oxygen and glucose and lose carbon dioxide faster.</P>
        </>
      )}
      {mode === "loops" && (
        <>
          <P>This is <strong>double circulation</strong>. The right side of the heart pumps blood to the lungs, and the left side pumps it to the rest of the body.</P>
          <P>Blood loses pressure as it passes through the lungs. Coming back to the heart raises the pressure again, so blood reaches the body quickly. The lungs can stay at a lower pressure, which protects them.</P>
          <P quiet>Blood is always red. Blue is used in diagrams for blood that is low in oxygen, which is really dark red.</P>
        </>
      )}
    </LabPage>
  );
}
