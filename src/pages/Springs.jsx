import React, { useMemo, useRef, useState } from "react";
import { useFrame } from "@react-three/fiber";
import { Trash2, Pencil } from "lucide-react";
import * as THREE from "three";
import SimCanvas from "../ui/SimCanvas";
import LabPage, { Facts } from "../ui/LabPage";
import { Segmented, Slider } from "../ui/controls";
import { Tag } from "../ui/lab3d";
import { Graph, P, Result, Stage } from "../ui/kit";
import { LIMIT, arrangement } from "../models/physics";

const TOP = 2.2, SCALE = 1.9; // 1 m of extension is drawn as 1.9 units
const rest = (kind) => (kind === "series" ? 0.7 : 1.1);

function Coil({ innerRef, x }) {
  const geo = useMemo(() => {
    const pts = Array.from({ length: 361 }, (_, i) => { const t = i / 360, a = t * Math.PI * 2 * 11; const r = t < 0.03 || t > 0.97 ? 0.05 : 0.2; return new THREE.Vector3(Math.cos(a) * r, -t, Math.sin(a) * r); });
    return new THREE.TubeGeometry(new THREE.CatmullRomCurve3(pts), 520, 0.028, 8);
  }, []);
  return <mesh ref={innerRef} geometry={geo} position-x={x} castShadow><meshStandardMaterial color="#cfdadc" metalness={0.9} roughness={0.25} /></mesh>;
}

function Rig({ kind, load, x, over }) {
  const a = useRef(), b = useRef(), hook = useRef(), mid = useRef(), pointer = useRef();
  const s = useRef({ x: 0, v: 0 });
  const REST = rest(kind);
  useFrame((_, dt) => {
    // The load bounces and settles where the spring's pull balances its weight.
    const step = Math.min(dt, 0.03), k = 60;
    for (let i = 0; i < 2; i++) { s.current.v += ((x - s.current.x) * k - s.current.v * 4) * (step / 2); s.current.x += s.current.v * (step / 2); }
    const ext = Math.max(-0.1, s.current.x) * SCALE;
    if (kind === "series") {
      const one = REST + ext / 2;
      a.current.position.y = TOP; a.current.scale.y = one;
      b.current.position.y = TOP - one; b.current.scale.y = one;
      mid.current.position.y = TOP - one;
      hook.current.position.y = TOP - 2 * one;
    } else {
      [a, b].forEach((r) => { if (r.current) { r.current.position.y = TOP; r.current.scale.y = REST + ext; } });
      hook.current.position.y = TOP - REST - ext;
    }
    pointer.current.position.y = hook.current.position.y;
  });
  const start = TOP - REST * (kind === "series" ? 2 : 1);
  return (
    <>
      <mesh position={[0, TOP + 0.08, 0]} castShadow><boxGeometry args={[3, 0.16, 0.5]} /><meshStandardMaterial color="#8c9a9d" metalness={0.8} roughness={0.3} /></mesh>
      <mesh position={[-1.4, -0.4, 0]} castShadow><cylinderGeometry args={[0.08, 0.08, 5.2, 20]} /><meshStandardMaterial color="#8c9a9d" metalness={0.8} roughness={0.3} /></mesh>
      <mesh position={[-0.7, -2.98, 0]} receiveShadow castShadow><boxGeometry args={[2.4, 0.16, 1.5]} /><meshStandardMaterial color="#22434a" metalness={0.5} roughness={0.5} /></mesh>
      <Coil innerRef={a} x={kind === "parallel" ? -0.32 : 0} />
      {kind !== "one" && <Coil innerRef={b} x={kind === "parallel" ? 0.32 : 0} />}
      {kind === "series" && <mesh ref={mid}><sphereGeometry args={[0.07, 16, 12]} /><meshStandardMaterial color="#f2b441" /></mesh>}
      <group ref={hook}>
        {kind === "parallel" && <mesh><boxGeometry args={[0.8, 0.07, 0.1]} /><meshStandardMaterial color="#8c9a9d" metalness={0.8} roughness={0.3} /></mesh>}
        <mesh position-y={-0.12}><cylinderGeometry args={[0.02, 0.02, 0.24, 10]} /><meshStandardMaterial color="#cfdadc" /></mesh>
        <mesh position-y={-0.27}><cylinderGeometry args={[0.3, 0.3, 0.05, 32]} /><meshStandardMaterial color="#8c9a9d" metalness={0.8} roughness={0.3} /></mesh>
        {Array.from({ length: load }, (_, i) => <mesh key={i} position-y={-0.335 - i * 0.075} castShadow><cylinderGeometry args={[0.28, 0.28, 0.066, 32]} /><meshStandardMaterial color={over ? "#e8604c" : "#d08a4a"} metalness={0.7} roughness={0.35} /></mesh>)}
      </group>
      {/* Ruler, with zero at the unstretched length. */}
      <group position={[1.15, start, 0]}>
        <mesh position-y={-1.0}><boxGeometry args={[0.34, 2.3, 0.05]} /><meshStandardMaterial color="#e6d3a0" roughness={0.7} /></mesh>
        {Array.from({ length: 11 }, (_, i) => <mesh key={i} position={[-0.08, -i * 0.1 * SCALE, 0.03]}><boxGeometry args={[0.18, 0.014, 0.01]} /><meshBasicMaterial color="#3a2f18" /></mesh>)}
        {[0, 2, 4, 6, 8, 10].map((i) => <Tag key={i} at={[0.42, -i * 0.1 * SCALE, 0]}>{i * 10} cm</Tag>)}
      </group>
      <group ref={pointer}><mesh position-x={0.62} rotation-z={-Math.PI / 2}><coneGeometry args={[0.06, 0.55, 14]} /><meshBasicMaterial color="#f2b441" toneMapped={false} /></mesh></group>
    </>
  );
}

export default function Springs() {
  const [kind, setKind] = useState("one");
  const [k, setK] = useState(30);
  const [load, setLoad] = useState(0);
  const [marks, setMarks] = useState([]);
  const now = arrangement(kind, load, k);
  const line = Array.from({ length: 25 }, (_, i) => [arrangement(kind, i / 2, k).x * 100, i / 2]);
  const most = Math.max(20, Math.ceil(line[24][0] / 10) * 10);
  const reset = (fn) => { fn(); setMarks([]); };

  return (
    <LabPage
      syllabus="springs" title="Springs and Hooke's Law" hint="Add weights and read the extension on the ruler."
      scene={
        <SimCanvas camera={{ position: [1.4, 0.6, 8], fov: 40 }}>
          <Stage view={{ at: [1.2, 0.5, 9.8], look: [0, -0.1, 0] }} viewKey="rig" width={5} floor={-3.06}><Rig key={kind} kind={kind} load={load} x={now.x} over={now.over} /></Stage>
        </SimCanvas>
      }
    >
      <Segmented label="Springs" options={[{ id: "one", label: "One" }, { id: "series", label: "Series" }, { id: "parallel", label: "Parallel" }]} value={kind} onChange={(v) => reset(() => setKind(v))} />
      <div className="mt-4 space-y-4">
        <Slider label="Load" display={`${load} N`} min={0} max={12} step={1} value={load} onChange={setLoad} />
        <Slider label="Stiffness of each spring" display={`${k} N/m`} min={30} max={60} step={5} value={k} onChange={(v) => reset(() => setK(v))} />
      </div>
      <Graph lines={[{ points: line }, ...marks.map(([a, b]) => ({ points: [[a, b - 0.12], [a, b + 0.12]], colour: "#8fe0ff" }))]} x={{ min: 0, max: most, label: `Extension (cm), up to ${most}` }} y={{ min: 0, max: 12, label: "Load (N)", top: 12 }} dot={[now.x * 100, load]} />
      <div className="mt-2 grid grid-cols-2 gap-2">
        <button className="btn-quiet !px-2" onClick={() => setMarks((m) => [...m, [now.x * 100, load]])}><Pencil className="h-4 w-4" /> Mark point</button>
        <button className="btn-quiet !px-2" disabled={!marks.length} onClick={() => setMarks([])}><Trash2 className="h-4 w-4" /> Clear</button>
      </div>
      <div className="mt-2"><Facts rows={[["Extension", `${(now.x * 100).toFixed(1)} cm`], ["Load ÷ extension", load ? `${(load / now.x).toFixed(1)} N/m` : "–"], ["Energy stored", now.over ? "Not ½Fx any more" : `${(0.5 * load * now.x).toFixed(2)} J`]]} /></div>
      {now.over
        ? <Result tone="bad" title="Past the limit of proportionality">The graph curves, so doubling the load no longer doubles the extension. Stretch a real spring much further and it won't go back to its first length.</Result>
        : <P>The graph is a straight line through zero: double the load and the extension doubles. This is <strong>Hooke's law</strong>, F = kx, and k is the spring constant.</P>}
      <P>{kind === "series" ? "In series, each spring carries the full load, so the pair stretches twice as far and is half as stiff." : kind === "parallel" ? "In parallel, the springs share the load, so they stretch half as far and the pair is twice as stiff." : `This spring follows Hooke's law up to ${LIMIT} N.`}</P>
    </LabPage>
  );
}
