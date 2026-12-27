import React, { useMemo, useRef, useState } from "react";
import { useFrame } from "@react-three/fiber";
import * as THREE from "three";
import { ArrowDownToLine, RotateCcw } from "lucide-react";
import SimCanvas from "../ui/SimCanvas";
import LabPage from "../ui/LabPage";
import { Segmented } from "../ui/controls";
import { Tag } from "../ui/lab3d";
import { Balls, Choices, Glass, Heading, P, Result, Stage } from "../ui/kit";
import { METALS, SOLUTIONS, displaces } from "../models/chemistry";

const WATER = { K: "2K + 2H₂O → 2KOH + H₂", Na: "2Na + 2H₂O → 2NaOH + H₂", Ca: "Ca + 2H₂O → Ca(OH)₂ + H₂" };
const ACID = { Mg: "Mg + 2HCl → MgCl₂ + H₂", Al: "2Al + 6HCl → 2AlCl₃ + 3H₂", Zn: "Zn + 2HCl → ZnCl₂ + H₂", Fe: "Fe + 2HCl → FeCl₂ + H₂" };
const SALT = { Mg: "MgSO₄", Zn: "ZnSO₄", Fe: "FeSO₄" };

function Beaker({ metal, liquid, target, rate, coat, dropped, floats }) {
  const piece = useRef(), fluid = useRef(), coatRef = useRef(), flame = useRef();
  const s = useRef({ t: 0, y: 2.4, size: 1 });
  const from = useMemo(() => new THREE.Color(liquid), [liquid]), to = useMemo(() => new THREE.Color(target ?? liquid), [target, liquid]);
  useFrame(({ clock }, dt) => {
    const q = s.current, step = Math.min(dt, 0.05);
    if (!dropped) { q.t = 0; q.y = 2.4; q.size = 1; } else {
      const rest = floats ? 0.62 : -1.42;
      q.y += (rest - q.y) * Math.min(1, step * 5);
      if (Math.abs(q.y - rest) < 0.1) { q.t += step; if (rate > 0.02) q.size = Math.max(floats ? 0.15 : 0.45, q.size - step * rate * 0.09); }
    }
    const wander = floats && q.t > 0 && q.size > 0.2 ? 0.75 : 0;
    piece.current.position.set(Math.sin(clock.elapsedTime * 2.1) * wander, q.y, Math.cos(clock.elapsedTime * 1.7) * wander);
    piece.current.scale.setScalar(q.size);
    const done = Math.min(1, q.t / 7);
    fluid.current.color.copy(from).lerp(to, coat ? done : 0);
    coatRef.current.scale.setScalar(1.02 + (coat ? done * 0.1 : 0));
    coatRef.current.material.opacity = coat ? Math.min(1, q.t / 3) : 0;
    flame.current.visible = !!metal.flame && dropped && q.t > 0 && q.size > 0.2;
    flame.current.scale.setScalar(1 + Math.sin(clock.elapsedTime * 21) * 0.15);
  });
  const n = Math.round(rate * 110);
  return (
    <>
      <mesh><cylinderGeometry args={[1.5, 1.5, 3.4, 56, 1, true]} /><Glass opacity={0.18} /></mesh>
      <mesh position-y={1.7} rotation-x={Math.PI / 2}><torusGeometry args={[1.5, 0.035, 10, 64]} /><Glass opacity={0.6} /></mesh>
      <mesh position-y={-1.69}><cylinderGeometry args={[1.5, 1.5, 0.05, 56]} /><Glass opacity={0.4} /></mesh>
      <mesh position-y={-0.55}><cylinderGeometry args={[1.46, 1.46, 2.24, 56]} /><meshStandardMaterial ref={fluid} color={liquid} transparent opacity={0.5} roughness={0.08} depthWrite={false} /></mesh>
      <group ref={piece}>
        <mesh castShadow><boxGeometry args={floats ? [0.42, 0.3, 0.42] : [1.0, 0.2, 0.6]} /><meshStandardMaterial color={metal.colour} metalness={0.85} roughness={0.35} /></mesh>
        <mesh ref={coatRef}><boxGeometry args={floats ? [0.42, 0.3, 0.42] : [1.0, 0.2, 0.6]} /><meshStandardMaterial color={coat ?? "#fff"} transparent roughness={0.95} metalness={0.15} /></mesh>
        <group ref={flame} position-y={0.4}><mesh><coneGeometry args={[0.22, 0.75, 20]} /><meshBasicMaterial color={metal.flame ?? "#fff"} transparent opacity={0.85} toneMapped={false} /></mesh></group>
        <Tag at={[0, floats ? 0.95 : 0.42, 0]} strong>{metal.name}</Tag>
      </group>
      {n > 0 && <Balls key={n} count={n} size={0.05} colour="#fff" place={(i, v, dt, t) => {
        const p = piece.current.position, k = (t * (0.6 + rate * 0.5) + i * 0.618) % 1, y = floats ? p.y - 0.25 + k * 0.35 : p.y + k * (0.55 - p.y);
        const spread = floats ? 0.3 : 0.4;
        v.set(p.x + Math.sin(i * 12.9) * spread * s.current.size + Math.sin(t * 5 + i) * 0.03, y, p.z + Math.cos(i * 7.3) * spread * 0.8 * s.current.size);
        return s.current.t > 0 && s.current.size > 0.17 ? 0.5 + ((i * 7) % 10) / 12 : 0;
      }} />}
    </>
  );
}

export default function ReactivitySeries() {
  const [mode, setMode] = useState("water");
  const [sym, setSym] = useState("Na");
  const [ion, setIon] = useState("Cu");
  const [dropped, setDropped] = useState(false);
  const metal = METALS.find((m) => m.s === sym);
  const choices = mode === "water" ? METALS : mode === "acid" ? METALS.filter((m) => !["K", "Na"].includes(m.s)) : METALS.filter((m) => ["Mg", "Zn", "Fe", "Cu", "Ag"].includes(m.s));
  const change = (fn) => { setDropped(false); fn(); };
  const swaps = displaces(sym, ion), same = sym === ion;
  const rate = mode === "water" ? metal.rate : mode === "acid" ? metal.acidRate ?? metal.rate : 0;
  const floats = mode === "water" && ["K", "Na"].includes(sym);
  const sol = SOLUTIONS[ion];
  const props = mode === "salt"
    ? { liquid: sol.colour, target: swaps ? SOLUTIONS[sym]?.colour ?? "#cfeeea" : sol.colour, coat: swaps ? { Zn: "#6d767a", Fe: "#4a4f51", Cu: "#a4522a" }[ion] : null }
    : { liquid: mode === "acid" ? "#e8f0c9" : "#9fd6ee", target: null, coat: null };

  return (
    <LabPage
      syllabus="reactivity" title="Reactivity Series" hint="Choose a metal, then drop it in."
      scene={
        <SimCanvas camera={{ position: [0, 1.4, 7.4], fov: 40 }}>
          <Stage view={{ at: [1.2, 1.7, 8], look: [0, 0.55, 0] }} viewKey="beaker" width={6.6} floor={-1.74}>
            <Beaker key={`${mode}${sym}${ion}`} {...{ metal, rate, dropped, floats }} {...props} />
            <Tag at={[0, -2.05, 1.6]}>{mode === "water" ? "Cold water" : mode === "acid" ? "Dilute hydrochloric acid" : `${sol.name} solution`}</Tag>
          </Stage>
        </SimCanvas>
      }
    >
      <Segmented label="Test" options={[{ id: "water", label: "Water" }, { id: "acid", label: "Acid" }, { id: "salt", label: "Displacement" }]} value={mode} onChange={(m) => change(() => { setMode(m); setSym(m === "water" ? "Na" : m === "acid" ? "Mg" : "Fe"); })} />
      <Heading>Metal</Heading>
      <Choices label="Metal" options={choices.map((m) => ({ id: m.s, label: m.name }))} value={sym} onChange={(s) => change(() => setSym(s))} />
      {mode === "salt" && <><Heading>Solution</Heading><Choices label="Solution" options={Object.entries(SOLUTIONS).map(([id, x]) => ({ id, label: x.name }))} value={ion} onChange={(i) => change(() => setIon(i))} /></>}
      <button className="btn-primary mt-4 w-full" onClick={() => setDropped(!dropped)}>{dropped ? <RotateCcw className="h-4 w-4" /> : <ArrowDownToLine className="h-4 w-4" />} {dropped ? "Take it out" : `Drop in the ${metal.name.toLowerCase()}`}</button>

      {dropped && mode !== "salt" && (
        <Result tone={rate > 0.02 ? "good" : "plain"} title={rate > 0.02 ? "It reacts" : "No visible reaction"}>
          <p>{mode === "water" ? metal.water : metal.acid}</p>
          {(mode === "water" ? WATER : ACID)[sym] && <p className="mt-2 font-medium">{(mode === "water" ? WATER : ACID)[sym]}</p>}
          {rate > 0.02 && <p className="mt-2 text-haze">The bubbles are hydrogen. A lit splint gives a squeaky pop.</p>}
        </Result>
      )}
      {dropped && mode === "salt" && (
        <Result tone={swaps ? "good" : "plain"} title={swaps ? "Displacement" : "No reaction"}>
          {swaps ? <><p>{metal.name} is more reactive than {METALS.find((m) => m.s === ion).name.toLowerCase()}, so it takes its place in the compound. {METALS.find((m) => m.s === ion).name} forms a coating on the metal.</p><p className="mt-2 font-medium">{sym} + {sol.formula} → {SALT[sym]} + {ion}</p></>
            : same ? <p>This is the same metal as the one in the solution.</p> : <p>{metal.name} is less reactive than {METALS.find((m) => m.s === ion).name.toLowerCase()}, so it can't displace it.</p>}
        </Result>
      )}

      <Heading>Most reactive first</Heading>
      <ol className="mt-2 space-y-1">
        {METALS.map((m, i) => (
          <React.Fragment key={m.s}>
            {i === 5 && <li className="flex items-center gap-3 px-2 py-0.5 text-xs text-haze"><span className="w-6">C</span> Carbon</li>}
            {i === 7 && <li className="flex items-center gap-3 px-2 py-0.5 text-xs text-haze"><span className="w-6">H</span> Hydrogen</li>}
            <li className={`flex items-center gap-3 rounded-lg px-2 py-1 text-sm ${m.s === sym ? "bg-marigold/20 font-semibold text-marigold" : mode === "salt" && m.s === ion ? "bg-white/10" : ""}`}><span className="w-6 font-medium">{m.s}</span>{m.name}</li>
          </React.Fragment>
        ))}
      </ol>
      <P quiet>Metals above hydrogen react with dilute acid. Metals below carbon can be extracted from their ores by heating with carbon. Potassium and sodium are never put in acid in school.</P>
    </LabPage>
  );
}
