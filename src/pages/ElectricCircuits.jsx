import React, { useMemo, useState } from "react";
import { RoundedBox } from "@react-three/drei";
import { Lightbulb, Plus, Trash2 } from "lucide-react";
import SimCanvas from "../ui/SimCanvas";
import LabPage, { Facts } from "../ui/LabPage";
import { Slider } from "../ui/controls";
import { Pulses, Tag } from "../ui/lab3d";
import { Choices, Glass, Heading, P, Pipe, Result, Stage, tap } from "../ui/kit";
import { solveCircuit } from "../models/physics";

let nextId = 1;
const lamp = (ohms = 6) => ({ id: nextId++, kind: "lamp", ohms, broken: false });
const resistor = (ohms = 4) => ({ id: nextId++, kind: "resistor", ohms, broken: false });
const branch = (...parts) => ({ id: nextId++, open: false, parts });
const PRESETS = {
  series: () => [branch(lamp(), lamp())],
  parallel: () => [branch(lamp()), branch(lamp())],
  mixed: () => [branch(lamp(), resistor()), branch(lamp())],
};
const X = 3.1, FRONT = 2.1;
const rowZ = (i) => 0.9 - i * 1.55;
const partX = (i, n) => -0.35 + (i - (n - 1) / 2) * 1.45;

function Lamp({ power, broken, on }) {
  const glow = Math.min(1.5, power / 5);
  return (
    <group>
      <mesh position-y={0.1} castShadow><cylinderGeometry args={[0.2, 0.26, 0.26, 28]} /><meshStandardMaterial color={on ? "#f2b441" : "#8c9a9d"} metalness={0.7} roughness={0.35} /></mesh>
      <mesh position-y={0.52}><sphereGeometry args={[0.31, 32, 22]} /><Glass opacity={0.25} /></mesh>
      <mesh position-y={0.48} rotation-x={Math.PI / 2}><torusGeometry args={[0.1, 0.018, 8, 24, broken ? 4.2 : 6.28]} /><meshStandardMaterial color="#6b4a20" emissive="#ffc24d" emissiveIntensity={glow * 3} toneMapped={false} /></mesh>
      {glow > 0.02 && <mesh position-y={0.52}><sphereGeometry args={[0.24 + glow * 0.24, 24, 16]} /><meshBasicMaterial color="#ffcf66" transparent opacity={Math.min(0.6, 0.12 + glow * 0.35)} depthWrite={false} toneMapped={false} /></mesh>}
      {glow > 0.05 && <pointLight position={[0, 0.7, 0]} color="#ffcf66" intensity={glow * 4} distance={3.2} />}
    </group>
  );
}

function Resistor({ on }) {
  return (
    <group position-y={0.16} rotation-z={Math.PI / 2}>
      <mesh castShadow><capsuleGeometry args={[0.15, 0.5, 8, 24]} /><meshStandardMaterial color={on ? "#f2b441" : "#d9c39a"} roughness={0.6} /></mesh>
      {[-0.2, -0.06, 0.1, 0.24].map((y, i) => <mesh key={y} position-y={y}><cylinderGeometry args={[0.158, 0.158, 0.06, 24]} /><meshStandardMaterial color={["#8a3b2a", "#1c1c1c", "#c0392b", "#c9a227"][i]} /></mesh>)}
    </group>
  );
}

function Board({ volts, branches, solved, selected, onSelect, onSwitch }) {
  const back = rowZ(branches.length - 1);
  // Electrons drift from the negative side of the battery to the positive.
  const flows = useMemo(() => branches.map((_, i) => [[-0.55, 0.2, FRONT], [-X, 0.2, FRONT], [-X, 0.2, rowZ(i)], [X, 0.2, rowZ(i)], [X, 0.2, FRONT], [0.55, 0.2, FRONT]]), [branches.length]); // eslint-disable-line react-hooks/exhaustive-deps
  const wire = <meshStandardMaterial color="#c98a4b" metalness={0.8} roughness={0.35} />;
  return (
    <>
      <RoundedBox args={[7.4, 0.2, 5.9]} radius={0.08} position={[0, -0.12, 0]} receiveShadow><meshStandardMaterial color="#0f4a48" roughness={0.8} /></RoundedBox>
      <Pipe smooth={false} r={0.045} points={[[X, 0.08, back], [X, 0.08, FRONT], [-X, 0.08, FRONT], [-X, 0.08, back]]}>{wire}</Pipe>
      <group position={[0, 0.32, FRONT]} rotation-z={Math.PI / 2}>
        <mesh castShadow><cylinderGeometry args={[0.32, 0.32, 1.1, 36]} /><meshStandardMaterial color="#1d2c30" roughness={0.5} /></mesh>
        <mesh position-y={-0.38}><cylinderGeometry args={[0.325, 0.325, 0.35, 36]} /><meshStandardMaterial color="#d08a4a" metalness={0.7} roughness={0.35} /></mesh>
        <mesh position-y={-0.6}><cylinderGeometry args={[0.1, 0.1, 0.12, 20]} /><meshStandardMaterial color="#cfd8da" metalness={0.9} roughness={0.25} /></mesh>
      </group>
      <Tag at={[0, 0.95, FRONT]}>{volts} V battery</Tag><Tag at={[-0.85, 0.3, FRONT + 0.35]}>−</Tag><Tag at={[0.85, 0.3, FRONT + 0.35]}>+</Tag>
      {branches.map((b, i) => (
        <group key={b.id} position-z={rowZ(i)}>
          <Pipe smooth={false} r={0.045} points={[[-X, 0.08, 0], [-2.45, 0.08, 0]]}>{wire}</Pipe>
          <Pipe smooth={false} r={0.045} points={[[-1.85, 0.08, 0], [X, 0.08, 0]]}>{wire}</Pipe>
          <group position={[-2.15, 0.08, 0]} {...tap(() => onSwitch(i))}>
            <mesh><boxGeometry args={[0.9, 0.7, 0.7]} /><meshBasicMaterial visible={false} /></mesh>
            {[-0.32, 0.32].map((x) => <mesh key={x} position-x={x}><cylinderGeometry args={[0.09, 0.09, 0.16, 20]} /><meshStandardMaterial color="#e8eeee" metalness={0.8} roughness={0.3} /></mesh>)}
            <group position={[-0.32, 0.06, 0]} rotation-z={b.open ? 0.75 : 0}><mesh position-x={0.32} castShadow><boxGeometry args={[0.7, 0.06, 0.12]} /><meshStandardMaterial color={b.open ? "#ff8f73" : "#58c7ba"} /></mesh></group>
          </group>
          {b.parts.map((p, k) => (
            <group key={p.id} position={[partX(k, b.parts.length), 0.06, 0]} {...tap(() => onSelect(p.id))}>
              {p.kind === "lamp" ? <Lamp power={solved.branches[i].parts[k].watts} broken={p.broken} on={selected === p.id} /> : <Resistor on={selected === p.id} />}
              <Tag at={[0, p.kind === "lamp" ? 1.08 : 0.62, 0]} strong={selected === p.id}>{p.broken ? "Broken" : `${solved.branches[i].parts[k].volts.toFixed(1)} V`}</Tag>
            </group>
          ))}
          <Tag at={[X - 0.5, 0.42, 0]}>{solved.branches[i].amps.toFixed(2)} A</Tag>
        </group>
      ))}
      {branches.map((b, i) => solved.branches[i].live && <Pulses key={b.id} paths={[flows[i]]} colours={["#8fe0ff"]} speed={Math.min(4, 0.25 + solved.branches[i].amps * 1.1)} gap={0.62} size={0.06} />)}
    </>
  );
}

export default function ElectricCircuits() {
  const [volts, setVolts] = useState(6);
  const [branches, setBranches] = useState(PRESETS.series);
  const [preset, setPreset] = useState("series");
  const [selected, setSelected] = useState(null);
  const solved = useMemo(() => solveCircuit(volts, branches), [volts, branches]);
  const bi = branches.findIndex((b) => b.parts.some((p) => p.id === selected));
  const pi = bi < 0 ? -1 : branches[bi].parts.findIndex((p) => p.id === selected);
  const part = bi < 0 ? null : branches[bi].parts[pi];

  const edit = (fn) => { setBranches((all) => all.map((b) => ({ ...b, parts: b.parts.map((p) => (p.id === selected ? fn(p) : p)) }))); };
  const add = (i, p) => { setPreset(null); setBranches((all) => all.map((b, k) => (k === i && b.parts.length < 3 ? { ...b, parts: [...b.parts, p] } : b))); setSelected(p.id); };
  const remove = () => { setPreset(null); setBranches((all) => { const next = all.map((b) => ({ ...b, parts: b.parts.filter((p) => p.id !== selected) })).filter((b) => b.parts.length); return next.length ? next : [branch(lamp())]; }); setSelected(null); };
  const dead = branches.some((b) => b.open || b.parts.some((p) => p.broken));

  return (
    <LabPage
      syllabus="circuits" title="Electric Circuits" hint="Tap a lamp or resistor to change it. Tap a switch to open or close it."
      scene={
        <SimCanvas camera={{ position: [0, 6, 7], fov: 40 }} onPointerMissed={(e) => e.type === "click" && setSelected(null)}>
          <Stage view={{ at: [0, 6.6, 6.6], look: [0, 0, 0] }} viewKey="board" width={8.4} floor={-0.4}>
            <Board {...{ volts, branches, solved, selected }} onSelect={setSelected} onSwitch={(i) => setBranches((all) => all.map((b, k) => (k === i ? { ...b, open: !b.open } : b)))} />
          </Stage>
        </SimCanvas>
      }
    >
      <Choices label="Circuit" options={[{ id: "series", label: "Series" }, { id: "parallel", label: "Parallel" }, { id: "mixed", label: "Both" }]} value={preset} onChange={(p) => { setPreset(p); setBranches(PRESETS[p]()); setSelected(null); }} />
      <div className="mt-4"><Slider label="Battery" display={`${volts} V`} min={1} max={12} step={1} value={volts} onChange={setVolts} /></div>

      {part ? (
        <div key={part.id} className="reveal mt-4 rounded-xl bg-black/25 p-4">
          <h2 className="text-lg font-semibold">{part.kind === "lamp" ? "Lamp" : "Resistor"}</h2>
          <div className="mt-2"><Slider label="Resistance" display={`${part.ohms} Ω`} min={1} max={20} step={1} value={part.ohms} onChange={(ohms) => edit((p) => ({ ...p, ohms }))} /></div>
          <Facts rows={[["Voltage across it", `${solved.branches[bi].parts[pi].volts.toFixed(2)} V`], ["Current through it", `${solved.branches[bi].amps.toFixed(2)} A`], ["Power", `${solved.branches[bi].parts[pi].watts.toFixed(2)} W`]]} />
          <div className="mt-2 grid grid-cols-2 gap-2">
            {part.kind === "lamp" && <button className="btn-quiet !px-2" onClick={() => edit((p) => ({ ...p, broken: !p.broken }))}>{part.broken ? "Mend it" : "Break it"}</button>}
            <button className="btn-quiet !px-2" onClick={remove}><Trash2 className="h-4 w-4" /> Remove</button>
          </div>
        </div>
      ) : (
        <Result tone="plain" title="Whole circuit">
          <Facts rows={[["Current from the battery", `${solved.total.toFixed(2)} A`], ["Combined resistance", solved.total ? `${solved.ohms.toFixed(2)} Ω` : "No current"]]} />
        </Result>
      )}

      <Heading>Add parts</Heading>
      {branches.map((b, i) => (
        <div key={b.id} className="mt-2 flex items-center gap-2 text-sm">
          <span className="w-16 text-haze">Branch {i + 1}</span>
          <button className="btn-quiet !min-h-[36px] flex-1 !px-2" disabled={b.parts.length >= 3} onClick={() => add(i, lamp())}><Lightbulb className="h-4 w-4" /> Lamp</button>
          <button className="btn-quiet !min-h-[36px] flex-1 !px-2" disabled={b.parts.length >= 3} onClick={() => add(i, resistor())}>Resistor</button>
        </div>
      ))}
      <button className="btn-quiet mt-2 w-full" disabled={branches.length >= 3} onClick={() => { setPreset(null); setBranches((all) => [...all, branch(lamp())]); }}><Plus className="h-4 w-4" /> New branch in parallel</button>

      <Heading>What to notice</Heading>
      {dead && <P>{solved.total > 0 ? "One branch has a gap, so its current stops. The other branches carry on, because each has its own path." : "There is a gap in the only path, so the current stops everywhere."}</P>}
      <P>{branches.some((b) => b.parts.length > 1) ? "In series, the same current goes through every part, and the voltages add up to the battery's voltage." : "With one part in a branch, it gets the full voltage of the battery."}</P>
      {branches.length > 1 && <P>In parallel, every branch gets the full battery voltage. The branch currents add up to the current from the battery, so the combined resistance is less than any branch.</P>}
      <P quiet>The blue beads are electrons, which move from − to +. Conventional current is drawn the other way. Real lamps also rise in resistance as they heat up, which is left out here.</P>
    </LabPage>
  );
}
