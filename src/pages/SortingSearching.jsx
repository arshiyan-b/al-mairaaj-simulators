import React, { useEffect, useMemo, useRef, useState } from "react";
import { useFrame } from "@react-three/fiber";
import { RoundedBox } from "@react-three/drei";
import { Pause, Play, Shuffle, SkipBack, SkipForward } from "lucide-react";
import * as THREE from "three";
import SimCanvas from "../ui/SimCanvas";
import LabPage, { Facts } from "../ui/LabPage";
import { Segmented, Slider } from "../ui/controls";
import { face, P, Stage, tap } from "../ui/kit";
import { run, shuffled } from "../models/computing";

const ABOUT = {
  bubble: { name: "Bubble", text: "Simple, but slow on long lists. It can stop early if a pass makes no swaps.", worst: (n) => (n * (n - 1)) / 2, big: "n²" },
  insertion: { name: "Insertion", text: "Quick when the list is nearly in order already. Slow on long, jumbled lists.", worst: (n) => (n * (n - 1)) / 2, big: "n²" },
  merge: { name: "Merge", text: "Much faster on long lists, but it needs extra memory to merge into.", worst: (n) => { const f = (k) => (k < 2 ? 0 : f(k >> 1) + f(k - (k >> 1)) + k - 1); return f(n); }, big: "n log n" },
  linear: { name: "Linear", text: "Works on any list, in any order. On average it checks half of the list.", worst: (n) => n, big: "n" },
  binary: { name: "Binary", text: "Only works on a list in order. Each check removes half of what is left, so doubling the list adds just one more check.", worst: (n) => Math.floor(Math.log2(n)) + 1, big: "log n" },
};

function Bar({ value, n, step, id, onPick }) {
  const g = useRef(), mat = useRef();
  const colour = useMemo(() => new THREE.Color(), []);
  const h = 0.35 + (value / n) * 2.3, w = 5.6 / n;
  const [place, row] = step.at[id];
  const out = step.out?.includes(id), look = step.look.includes(id), done = step.done.includes(id);
  useFrame((_, dt) => {
    const k = 1 - Math.exp(-Math.min(dt, 0.05) * 11), p = g.current.position;
    p.x += ((place - (n - 1) / 2) * w - p.x) * k;
    p.z += ((row ? 1.5 : 0) - p.z) * k;
    p.y += ((look && !row ? 0.18 : 0) - p.y) * k;
    mat.current.color.lerp(colour.set(done ? "#58c7ba" : look ? "#f2b441" : out ? "#1d3f40" : "#7fa9d8"), k);
  });
  return (
    <group ref={g} position-x={(place - (n - 1) / 2) * w} {...(onPick ? tap(onPick) : {})}>
      <RoundedBox args={[w * 0.82, h, 0.62]} radius={Math.min(0.07, w * 0.2)} smoothness={4} position-y={h / 2} castShadow receiveShadow><meshStandardMaterial ref={mat} color="#7fa9d8" roughness={0.35} /></RoundedBox>
      <mesh position={[0, 0.2, 0.6]} rotation-x={-0.35}><planeGeometry args={[Math.min(0.42, w * 0.82), Math.min(0.42, w * 0.82)]} /><meshBasicMaterial map={face(String(value), "#0b3b3a")} toneMapped={false} /></mesh>
    </group>
  );
}

export default function SortingSearching() {
  const [job, setJob] = useState("sort");
  const [kind, setKind] = useState("bubble");
  const [n, setN] = useState(8);
  const [seed, setSeed] = useState(0);
  const [target, setTarget] = useState(6);
  const [i, setI] = useState(0);
  const [playing, setPlaying] = useState(false);
  const [speed, setSpeed] = useState(3);

  const values = useMemo(() => { const a = shuffled(n); return a.every((v, k) => v === k + 1) ? a.reverse() : a; }, [n, seed]); // eslint-disable-line react-hooks/exhaustive-deps
  const list = useMemo(() => (kind === "binary" ? values.slice().sort((a, b) => a - b) : values), [values, kind]);
  const steps = useMemo(() => run(kind, list, target), [kind, list, target]);
  const step = steps[Math.min(i, steps.length - 1)], end = i >= steps.length - 1;
  const reset = () => { setI(0); setPlaying(false); };

  useEffect(() => {
    if (!playing) return;
    if (end) { setPlaying(false); return; }
    const t = setTimeout(() => setI((x) => x + 1), [1800, 1200, 750, 380, 140][speed - 1]);
    return () => clearTimeout(t);
  }, [playing, i, end, speed]);

  const pick = (k) => { setKind(k); reset(); };
  const a = ABOUT[kind];
  return (
    <LabPage
      syllabus="sorting" title="Sorting and Searching" hint={job === "sort" ? "Yellow bars are being compared. Green bars are in order." : "Tap a bar to search for its number."}
      scene={
        <SimCanvas camera={{ position: [0, 3, 8], fov: 40 }}>
          <Stage view={{ at: [0, 3.2, 8.2], look: [0, 0.95, 0.3] }} viewKey="bars" width={6.8} floor={-0.02}>
            {step.range && <mesh position={[((step.range[0] + step.range[1]) / 2 - (n - 1) / 2) * (5.6 / n), 0.0, 1.5]} rotation-x={-Math.PI / 2}><planeGeometry args={[(step.range[1] - step.range[0] + 1) * (5.6 / n), 0.95]} /><meshBasicMaterial color="#f2b441" transparent opacity={0.16} /></mesh>}
            {list.map((v, id) => <Bar key={`${kind}-${seed}-${n}-${id}`} id={id} value={v} n={n} step={step} onPick={job === "search" ? () => { setTarget(v); reset(); } : null} />)}
          </Stage>
        </SimCanvas>
      }
    >
      <Segmented label="Job" options={[{ id: "sort", label: "Sort" }, { id: "search", label: "Search" }]} value={job} onChange={(j) => { setJob(j); pick(j === "sort" ? "bubble" : "linear"); }} />
      <Segmented label="Method" options={(job === "sort" ? ["bubble", "insertion", "merge"] : ["linear", "binary"]).map((id) => ({ id, label: ABOUT[id].name }))} value={kind} onChange={pick} className="mt-2" />
      <div className="mt-3 flex gap-2">
        <button className="btn-primary flex-1" onClick={() => { if (end) setI(0); setPlaying(!playing); }}>{playing ? <Pause className="h-4 w-4" /> : <Play className="h-4 w-4" />} {playing ? "Pause" : end ? "Play again" : "Play"}</button>
        {[["Previous step", SkipBack, () => setI(Math.max(0, i - 1)), i === 0], ["Next step", SkipForward, () => setI(Math.min(steps.length - 1, i + 1)), end], ["Shuffle", Shuffle, () => { setSeed(seed + 1); reset(); }, false]].map(([label, Icon, go, off]) => (
          <button key={label} aria-label={label} title={label} disabled={off} onClick={() => { if (label !== "Shuffle") setPlaying(false); go(); }} className="flex h-11 w-11 items-center justify-center rounded-xl bg-white/10 hover:bg-white/20 disabled:opacity-35"><Icon className="h-4 w-4" /></button>
        ))}
      </div>
      <p aria-live="polite" className="mt-3 min-h-[92px] rounded-xl bg-black/25 p-4 text-sm leading-relaxed">{step.text}</p>
      <div className="mt-2"><Facts rows={[["Step", `${Math.min(i, steps.length - 1)} of ${steps.length - 1}`], [job === "sort" ? "Comparisons" : "Items checked", step.compared], ...(job === "sort" ? [[kind === "bubble" ? "Swaps" : "Moves", step.moved]] : [["Looking for", target]]), ["Most it could need", a.worst(n)]]} /></div>
      <div className="mt-4 space-y-4">
        <Slider label="Items in the list" display={n} min={4} max={16} step={1} value={n} onChange={(v) => { setN(v); setTarget(Math.min(target, v)); reset(); }} />
        <Slider label="Speed" display={["Very slow", "Slow", "Medium", "Fast", "Very fast"][speed - 1]} min={1} max={5} step={1} value={speed} onChange={setSpeed} />
        {job === "search" && <Slider label="Number to find" display={target > n ? `${target} (not in the list)` : target} min={1} max={n + 1} step={1} value={target} onChange={(v) => { setTarget(v); reset(); }} />}
      </div>
      <P>{a.text}</P>
      <P quiet>At A Level this is written as O({a.big}), which says how the work grows as the list gets longer.</P>
    </LabPage>
  );
}
