import React, { useMemo, useRef, useState } from "react";
import { useFrame } from "@react-three/fiber";
import { Play, RotateCcw } from "lucide-react";
import * as THREE from "three";
import SimCanvas from "../ui/SimCanvas";
import LabPage, { Facts } from "../ui/LabPage";
import { Segmented } from "../ui/controls";
import { Tag } from "../ui/lab3d";
import { Balls, Choices, P, Stage } from "../ui/kit";
import { COVALENT, IONIC, outerCounts } from "../models/chemistry";

const INK = ["#f2b441", "#8fe0ff", "#ff9fb0", "#b7f0a0", "#d9b8ff"];
const rad = (d) => (d * Math.PI) / 180;
const ease = (t) => t * t * (3 - 2 * t);

/** One electron: a dot or a cross, so you can see which atom it came from. */
function Electron({ cross, colour }) {
  return cross
    ? <group>{[0.785, -0.785].map((r) => <mesh key={r} rotation-z={r}><boxGeometry args={[0.24, 0.055, 0.055]} /><meshBasicMaterial color={colour} toneMapped={false} /></mesh>)}</group>
    : <mesh><sphereGeometry args={[0.085, 18, 14]} /><meshBasicMaterial color={colour} toneMapped={false} /></mesh>;
}

// Even places round a shell, in pairs, starting away from any blocked directions.
function spots(n, blocked = []) {
  const sides = [90, 270, 0, 180, 45, 135, 225, 315].filter((a) => !blocked.some((b) => Math.abs(((a - b + 540) % 360) - 180) < 50));
  const out = [];
  for (let i = 0; out.length < n; i++) { const a = sides[i % sides.length] + (i >= sides.length ? 20 : 0); if (n - out.length === 1) out.push(a); else out.push(a - 9, a + 9); }
  return out.slice(0, n);
}

function build(kind, key) {
  const atoms = [], electrons = [];
  if (kind === "covalent") {
    const { centre, around } = COVALENT[key];
    const size = (s) => (s === "H" ? 0.72 : 1.12);
    const all = [{ s: centre[0], outer: centre[1], to: [0, 0], from: [0, 0], r: size(centre[0]) }];
    around.forEach(([s, outer, a, pairs]) => {
      const r = size(s), d = size(centre[0]) + r - 0.42 - (pairs - 1) * 0.08;
      all.push({ s, outer, r, to: [Math.cos(rad(a)) * d, Math.sin(rad(a)) * d], from: [Math.cos(rad(a)) * (d + 1.1), Math.sin(rad(a)) * (d + 1.1)], a, pairs });
    });
    const mid = [all.reduce((n, a) => n + a.to[0], 0) / all.length, all.reduce((n, a) => n + a.to[1], 0) / all.length];
    all.forEach((a) => { a.to = [a.to[0] - mid[0], a.to[1] - mid[1]]; a.from = [a.from[0] - mid[0], a.from[1] - mid[1]]; });
    const used = all.map(() => 0);
    all.slice(1).forEach((b, k) => {
      const c = all[0], dx = Math.cos(rad(b.a)), dy = Math.sin(rad(b.a));
      const x = c.to[0] + dx * (c.r - 0.21 - (b.pairs - 1) * 0.04), y = c.to[1] + dy * (c.r - 0.21 - (b.pairs - 1) * 0.04);
      for (let p = 0; p < b.pairs; p++) {
        const off = (p - (b.pairs - 1) / 2) * 0.27;
        [[0, -0.1], [k + 1, 0.1]].forEach(([owner, side]) => {
          used[owner]++;
          // Side by side across the overlap, one from each atom.
          electrons.push({ owner, shared: true, to: [x + dx * side - dy * off, y + dy * side + dx * off], startAngle: owner ? b.a + 180 + off * 60 : b.a + off * 60 });
        });
      }
    });
    all.forEach((a, i) => spots(a.outer - used[i], i ? [a.a + 180] : all.slice(1).map((b) => b.a)).forEach((ang) => electrons.push({ owner: i, angle: ang })));
    return { atoms: all, electrons };
  }
  const { metal, other, metals, others } = IONIC[key];
  const ms = Array.from({ length: metals }, (_, i) => ({ ...metal, metal: true, y: 0, i }));
  const os = Array.from({ length: others }, (_, i) => ({ ...other, i }));
  const order = metals === 2 ? [ms[0], os[0], ms[1]] : others === 2 ? [os[0], ms[0], os[1]] : [ms[0], os[0]];
  order.forEach((a, k) => { const x = (k - (order.length - 1) / 2) * 2.75; atoms.push({ ...a, r: 1.02, from: [x, 0], to: [x * 0.94, 0] }); });
  const need = atoms.map((a) => (a.metal ? 0 : 8 - a.outer));
  atoms.forEach((a, i) => {
    if (!a.metal) { const got = spots(8, []); a.free = got.slice(a.outer); spots(8, []).slice(0, a.outer).forEach((ang) => electrons.push({ owner: i, angle: ang })); return; }
  });
  atoms.forEach((a, i) => {
    if (!a.metal) return;
    for (let e = 0; e < a.outer; e++) {
      const t = atoms.findIndex((b, k) => !b.metal && need[k] > 0);
      need[t]--;
      electrons.push({ owner: i, startAngle: (atoms[t].from[0] > a.from[0] ? 0 : 180) + (e - (a.outer - 1) / 2) * 24, target: t, targetAngle: atoms[t].free.shift() });
    }
  });
  return { atoms, electrons };
}

function Diagram({ kind, model, play, onDone, bonded }) {
  const t = useRef(0), done = useRef(false);
  const atoms = useRef([]), dots = useRef([]);
  useFrame((_, dt) => {
    if (!play) { t.current = 0; done.current = false; }
    else t.current = Math.min(1, t.current + Math.min(dt, 0.05) / 2.2);
    if (t.current >= 1 && !done.current) { done.current = true; onDone(); }
    const e = ease(t.current), at = model.atoms.map((a) => [a.from[0] + (a.to[0] - a.from[0]) * e, a.from[1] + (a.to[1] - a.from[1]) * e]);
    atoms.current.forEach((g, i) => g && g.position.set(at[i][0], at[i][1], 0));
    model.electrons.forEach((el, i) => {
      const g = dots.current[i]; if (!g) return;
      const a = model.atoms[el.owner], o = at[el.owner], ang = rad(el.angle ?? el.startAngle);
      let x = o[0] + Math.cos(ang) * a.r, y = o[1] + Math.sin(ang) * a.r;
      if (el.shared) { const k = ease(Math.max(0, t.current * 2 - 1)); x += (el.to[0] - x) * k; y += (el.to[1] - y) * k; }
      if (el.target !== undefined) {
        const b = model.atoms[el.target], p = at[el.target], tx = p[0] + Math.cos(rad(el.targetAngle)) * b.r, ty = p[1] + Math.sin(rad(el.targetAngle)) * b.r;
        y += (ty - y) * e + Math.sin(Math.PI * e) * 0.9; x += (tx - x) * e;
      }
      g.position.set(x, y, 0.06);
    });
  });
  return (
    <>
      {model.atoms.map((a, i) => (
        <group key={i} ref={(g) => (atoms.current[i] = g)}>
          <mesh><sphereGeometry args={[a.s === "H" ? 0.24 : 0.36, 32, 22]} /><meshStandardMaterial color={INK[i]} roughness={0.35} /></mesh>
          <mesh><torusGeometry args={[a.r, 0.014, 10, 96]} /><meshBasicMaterial color="#eaf3f1" transparent opacity={0.75} /></mesh>
          <mesh position-z={-0.05}><circleGeometry args={[a.r, 64]} /><meshBasicMaterial color={INK[i]} transparent opacity={0.09} depthWrite={false} /></mesh>
          <Tag at={[0, 0, 0.4]}>{a.s}{kind === "ionic" && bonded ? <sup>{a.charge}</sup> : null}</Tag>
          {kind === "ionic" && bonded && [-1, 1].map((s) => <group key={s} position-x={s * (a.r + 0.2)}><mesh><boxGeometry args={[0.035, 2.5, 0.03]} /><meshBasicMaterial color="#eaf3f1" /></mesh>{[-1, 1].map((v) => <mesh key={v} position={[-s * 0.07, v * 1.235, 0]}><boxGeometry args={[0.16, 0.035, 0.03]} /><meshBasicMaterial color="#eaf3f1" /></mesh>)}</group>)}
        </group>
      ))}
      {model.electrons.map((e, i) => <group key={i} ref={(g) => (dots.current[i] = g)}><Electron cross={kind === "ionic" ? !model.atoms[e.owner].metal : e.owner % 2 === 1 || (e.owner > 0)} colour={INK[e.owner]} /></group>)}
    </>
  );
}

function Lattice() {
  const n = 5;
  return (
    <group rotation={[0.1, 0.5, 0]}>
      <Balls
        count={n ** 3} size={0.36} detail={24}
        place={(i, v, dt, t) => { const x = i % n, y = Math.floor(i / n) % n, z = Math.floor(i / n / n); v.set((x - 2) * 0.66, (y - 2) * 0.66 + Math.sin(t * 9 + i) * 0.008, (z - 2) * 0.66); return (x + y + z) % 2 ? 1 : 0.62; }}
        tint={(i) => ((i % n) + (Math.floor(i / n) % n) + Math.floor(i / n / n)) % 2 ? "#7fd89a" : "#b58cff"}
      />
    </group>
  );
}

export default function ChemicalBonding() {
  const [kind, setKind] = useState("ionic");
  const [key, setKey] = useState("NaCl");
  const [play, setPlay] = useState(false);
  const [bonded, setBonded] = useState(false);
  const model = useMemo(() => (kind === "lattice" ? null : build(kind, key)), [kind, key]);
  const list = kind === "ionic" ? IONIC : COVALENT;
  const item = kind === "lattice" ? null : list[key];
  const reset = () => { setPlay(false); setBonded(false); };
  const pick = (k, first) => { setKind(k); setKey(first); reset(); };
  const pairs = kind === "covalent" ? item.around.reduce((s, a) => s + a[3], 0) : 0;
  const width = !model ? 6 : Math.max(5.2, 2 * Math.max(...model.atoms.map((a) => Math.abs(a.from[0]) + a.r)) + 1.2, 1.35 * 2 * Math.max(...model.atoms.map((a) => Math.abs(a.from[1]) + a.r)) + 1);

  return (
    <LabPage
      syllabus="bonding" title="Ionic and Covalent Bonding" hint={kind === "lattice" ? "Drag to turn the lattice." : "Only the outer electrons are drawn. Dots and crosses show which atom each one came from."}
      scene={
        <SimCanvas camera={{ position: [0, 0, 8], fov: 40 }}>
          <Stage view={{ at: [0, 0, kind === "lattice" ? 8 : 7.6], look: [0, -0.1, 0] }} viewKey={`${kind}${key}`} width={width} floor={null}>
            {kind === "lattice" ? <Lattice /> : <Diagram key={`${kind}${key}`} kind={kind} model={model} play={play} bonded={bonded} onDone={() => setBonded(true)} />}
          </Stage>
        </SimCanvas>
      }
    >
      <Segmented label="Bond" options={[{ id: "ionic", label: "Ionic" }, { id: "covalent", label: "Covalent" }, { id: "lattice", label: "Lattice" }]} value={kind} onChange={(k) => pick(k, k === "covalent" ? "H2O" : "NaCl")} />
      {item && (
        <>
          <Choices label="Substance" options={Object.entries(list).map(([id, m]) => ({ id, label: m.formula }))} value={key} onChange={(k) => { setKey(k); reset(); }} />
          <h2 className="mt-4 text-lg font-semibold">{item.name}, {item.formula}</h2>
          <button className="btn-primary mt-3 w-full" onClick={() => (bonded ? reset() : setPlay(true))} disabled={play && !bonded}>{bonded ? <RotateCcw className="h-4 w-4" /> : <Play className="h-4 w-4" />} {bonded ? "Separate the atoms" : "Make the bond"}</button>
        </>
      )}
      {kind === "ionic" && (
        <>
          <P>{bonded ? `Each ${item.metal.s} atom has lost ${item.metal.outer === 1 ? "1 electron" : `${item.metal.outer} electrons`} and is now a ${item.metal.s}${item.metal.charge} ion. Each ${item.other.s} atom has gained ${8 - item.other.outer === 1 ? "1 electron" : `${8 - item.other.outer} electrons`} and is now an ion with a ${item.other.charge} charge.` : "A metal atom gives its outer electrons to a non-metal atom, so both end up with full outer shells."}</P>
          <P>The ions have opposite charges, so they attract each other strongly. This attraction is the ionic bond.</P>
          {bonded && <P quiet>The metal's old outer shell is now empty, so its ion really has one shell fewer. The full shell underneath isn't drawn.</P>}
        </>
      )}
      {kind === "covalent" && (
        <>
          <div className="mt-3"><Facts rows={[["Shared pairs", pairs], ["Kind of bond", { 1: "Single", 2: "Double", 3: "Triple" }[item.around[0][3]]], [`Outer electrons on ${item.centre[0]}`, bonded ? `${outerCounts(item)[0]}, full` : item.centre[1]]]} /></div>
          <P>Two non-metal atoms each put electrons into a shared pair. Both nuclei attract the pair, and that attraction is the covalent bond.</P>
          <P>Shared electrons count for both atoms. Hydrogen is full with 2 outer electrons, and the others here with 8.</P>
        </>
      )}
      {kind === "lattice" && (
        <>
          <P>Solid sodium chloride isn't made of pairs. It is a <strong>giant lattice</strong>, with sodium ions (small, purple) and chloride ions (large, green) alternating in every direction.</P>
          <P>Every ion is held by all the opposite ions around it. Breaking these strong attractions takes a lot of energy, so ionic compounds have high melting points.</P>
          <P>They conduct electricity when molten or dissolved, because the ions can then move. In the solid, the ions are fixed in place.</P>
          <P>Substances like water and methane are small separate molecules with only weak forces between them, so they melt and boil at low temperatures.</P>
        </>
      )}
    </LabPage>
  );
}
