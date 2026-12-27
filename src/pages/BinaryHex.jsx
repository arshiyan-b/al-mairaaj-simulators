import React, { useEffect, useRef, useState } from "react";
import { useFrame } from "@react-three/fiber";
import { RoundedBox } from "@react-three/drei";
import { ArrowLeft, ArrowRight, Play } from "lucide-react";
import SimCanvas from "../ui/SimCanvas";
import LabPage, { Facts } from "../ui/LabPage";
import { Segmented, Slider } from "../ui/controls";
import { Tag } from "../ui/lab3d";
import { face, P, Result, Stage, tap } from "../ui/kit";
import { addBits, fromBits, hex, signed, toBits } from "../models/computing";

const X = (i) => (i - 3.5) * 0.8;
const minus = (n) => String(n).replace("-", "−");

/** A tile with 0 on one side and 1 on the other. It turns over when the bit changes. */
function Bit({ x, y = 0, on, onTap, dim, size = 0.68 }) {
  const g = useRef();
  useFrame((_, dt) => { g.current.rotation.x += ((on ? Math.PI : 0) - g.current.rotation.x) * (1 - Math.exp(-Math.min(dt, 0.05) * 12)); });
  return (
    <group position={[x, y, 0]}>
      <group ref={g} rotation-x={on ? Math.PI : 0} {...(onTap ? tap(onTap) : {})} visible={!dim}>
        <RoundedBox args={[size, size, 0.2]} radius={0.06} smoothness={4} castShadow><meshStandardMaterial color={on ? "#f2b441" : "#1f5655"} roughness={0.35} /></RoundedBox>
        <mesh position-z={0.106}><planeGeometry args={[size * 0.84, size * 0.84]} /><meshBasicMaterial map={face("0", "#1f5655", "#a9c6c2")} toneMapped={false} /></mesh>
        <mesh position-z={-0.106} rotation-x={Math.PI}><planeGeometry args={[size * 0.84, size * 0.84]} /><meshBasicMaterial map={face("1", "#f2b441", "#0b2b2a")} toneMapped={false} /></mesh>
      </group>
      {dim && <mesh><boxGeometry args={[size, size, 0.05]} /><meshStandardMaterial color="#0d3837" roughness={0.8} /></mesh>}
    </group>
  );
}

const Plate = ({ x, y, text, w = 0.8 }) => <group position={[x, y, 0]}><RoundedBox args={[w, 0.8, 0.2]} radius={0.07} castShadow><meshStandardMaterial color="#58c7ba" roughness={0.35} /></RoundedBox><mesh position-z={0.106}><planeGeometry args={[0.62, 0.62]} /><meshBasicMaterial map={face(text, "#58c7ba", "#06302f")} toneMapped={false} /></mesh></group>;

function Convert({ bits, flip, two }) {
  return (
    <>
      {bits.map((b, i) => <group key={i}><Bit x={X(i)} y={0.6} on={b} onTap={() => flip(i)} /><Tag at={[X(i), 1.25, 0]} strong={!!b}>{two && i === 0 ? "−128" : 2 ** (7 - i)}</Tag></group>)}
      {[0, 1].map((k) => (
        <group key={k}>
          <mesh position={[X(k * 4 + 1.5), 0.08, 0]}><boxGeometry args={[3.0, 0.035, 0.05]} /><meshBasicMaterial color="#58c7ba" /></mesh>
          <mesh position={[X(k * 4 + 1.5), -0.1, 0]}><boxGeometry args={[0.035, 0.36, 0.05]} /><meshBasicMaterial color="#58c7ba" /></mesh>
          <Plate x={X(k * 4 + 1.5)} y={-0.7} text={hex(bits.slice(k * 4, k * 4 + 4))} />
          <Tag at={[X(k * 4 + 1.5), -1.32, 0]}>{`${bits.slice(k * 4, k * 4 + 4).join("")} = ${fromBits(bits.slice(k * 4, k * 4 + 4))} = ${hex(bits.slice(k * 4, k * 4 + 4))}`}</Tag>
        </group>
      ))}
    </>
  );
}

function Add({ a, b, flipA, flipB, col }) {
  const { sum, carry, overflow } = addBits(a, b);
  return (
    <group position={[0.2, 0.1, 0]}>
      {a.map((x, i) => (
        <group key={i}>
          <Bit x={X(i)} y={1.0} on={x} onTap={() => flipA(i)} /><Bit x={X(i)} y={0.22} on={b[i]} onTap={() => flipB(i)} />
          <Bit x={X(i)} y={-0.95} on={sum[i]} dim={i < col} />
          {carry[i] === 1 && i >= col && i > 0 && <Tag at={[X(i - 1), 1.6, 0]} strong>1</Tag>}
          {i === col && col > 0 && <mesh position={[X(i), 0, -0.2]}><planeGeometry args={[0.8, 3.2]} /><meshBasicMaterial color="#f2b441" transparent opacity={0.2} /></mesh>}
        </group>
      ))}
      {overflow && col === 0 && <Bit x={X(-1)} y={-0.95} on={1} />}
      <mesh position={[0, -0.36, 0]}><boxGeometry args={[6.4, 0.04, 0.05]} /><meshBasicMaterial color="#eaf3f1" /></mesh>
      <Tag at={[X(-1), 1.6, 0]}>Carry</Tag><Tag at={[X(-1), 0.22, 0]}>+</Tag>
    </group>
  );
}

export default function BinaryHex() {
  const [mode, setMode] = useState("convert");
  const [bits, setBits] = useState(toBits(77));
  const [two, setTwo] = useState("no");
  const [lost, setLost] = useState(null);
  const [a, setA] = useState(toBits(53)), [b, setB] = useState(toBits(30));
  const [col, setCol] = useState(0), [playing, setPlaying] = useState(false);
  const flip = (set) => (i) => { set((x) => x.map((q, k) => (k === i ? 1 - q : q))); setLost(null); setPlaying(false); setCol(0); };

  useEffect(() => {
    if (!playing) return;
    if (col === 0) { setPlaying(false); return; }
    const t = setTimeout(() => setCol(col - 1), 1500);
    return () => clearTimeout(t);
  }, [playing, col]);

  const shift = (d) => { const out = d < 0 ? bits[0] : bits[7]; setBits(d < 0 ? [...bits.slice(1), 0] : [0, ...bits.slice(0, 7)]); setLost({ d, out }); };
  const isTwo = two === "yes", value = isTwo ? signed(bits) : fromBits(bits);
  const parts = bits.map((q, i) => (q ? (isTwo && i === 0 ? -128 : 2 ** (7 - i)) : 0)).filter(Boolean);
  const { sum, carry, overflow } = addBits(a, b);
  const inC = col < 8 ? carry[col + 1] : 0;

  return (
    <LabPage
      syllabus="binary" title="Binary and Hexadecimal" hint="Tap a tile to switch it between 0 and 1."
      scene={
        <SimCanvas camera={{ position: [0, 0.6, 7], fov: 40 }}>
          <Stage view={{ at: [0.4, 0.7, 7.2], look: [0, 0.15, 0] }} viewKey={mode} width={mode === "add" ? 8 : 7.2} floor={-1.75}>
            {mode === "convert" ? <Convert bits={bits} flip={flip(setBits)} two={isTwo} /> : <Add a={a} b={b} flipA={flip(setA)} flipB={flip(setB)} col={col} />}
          </Stage>
        </SimCanvas>
      }
    >
      <Segmented label="Mode" options={[{ id: "convert", label: "Convert" }, { id: "add", label: "Add" }]} value={mode} onChange={setMode} />
      {mode === "convert" ? (
        <>
          <div className="mt-4"><Facts rows={[["Binary", `${bits.slice(0, 4).join("")} ${bits.slice(4).join("")}`], ["Denary", minus(value)], ["Hexadecimal", hex(bits)]]} /></div>
          <div className="mt-4"><Slider label="Set the number" display={minus(value)} min={isTwo ? -128 : 0} max={isTwo ? 127 : 255} step={1} value={value} onChange={(v) => { setBits(toBits(v & 255)); setLost(null); }} /></div>
          <Segmented label="Kind of number" options={[{ id: "no", label: "Positive only" }, { id: "yes", label: "Two's complement" }]} value={two} onChange={setTwo} className="mt-4" />
          <Result tone="plain" title="Binary to denary">{parts.length ? <>Add the place values that have a 1: {minus(parts.map((p, i) => (i && p > 0 ? `+ ${p}` : p)).join(" "))}{parts.length > 1 && ` = ${minus(value)}`}.</> : "There are no 1s, so the number is 0."}</Result>
          {isTwo && <P>In two's complement the first bit is worth −128, so any number starting with 1 is negative. To change the sign, flip every bit and add 1.</P>}
          <Result tone="plain" title="Binary to hexadecimal">Split the byte into two groups of four bits. Each group is one hexadecimal digit, where A to F stand for 10 to 15.</Result>
          <h2 className="mt-5 text-sm font-semibold">Logical shift</h2>
          <div className="mt-2 grid grid-cols-2 gap-2">
            {[[-1, "Left", ArrowLeft], [1, "Right", ArrowRight]].map(([d, t, Icon]) => <button key={t} onClick={() => shift(d)} className="flex min-h-[44px] items-center justify-center gap-2 rounded-xl bg-white/10 text-sm font-medium hover:bg-white/20"><Icon className="h-4 w-4" /> {t}</button>)}
          </div>
          <P quiet>{lost ? `${lost.d < 0 ? "Shifting left multiplies by 2." : "Shifting right divides by 2."} ${lost.out ? "A 1 fell off the end, so the answer isn't exact." : "Only a 0 fell off the end, so nothing was lost."}${isTwo ? " This holds for positive-only numbers." : ""}` : "Every bit moves one place, and a 0 fills the gap."}</P>
        </>
      ) : (
        <>
          <div className="mt-4"><Facts rows={[["First number", `${a.join("")} = ${fromBits(a)}`], ["Second number", `${b.join("")} = ${fromBits(b)}`], ["Answer", col ? "Working…" : `${sum.join("")} = ${fromBits(sum)}`]]} /></div>
          <button className="btn-primary mt-3 w-full" onClick={() => { setCol(8); setPlaying(true); }}><Play className="h-4 w-4" /> Add column by column</button>
          {col > 0 && col < 8 && <Result key={col} tone="warn" title={`Column worth ${2 ** (7 - col)}`}>{a[col]} + {b[col]}{inC ? " + 1 carried" : ""} = {a[col] + b[col] + inC}. Write {sum[col]}{carry[col] ? " and carry 1" : ""}.</Result>}
          {col === 0 && (overflow
            ? <Result tone="bad" title="Overflow">{fromBits(a)} + {fromBits(b)} = {fromBits(a) + fromBits(b)}, but 8 bits can only hold up to 255. The ninth bit doesn't fit, so the computer is left with {fromBits(sum)}.</Result>
            : <Result title="It fits">{fromBits(a)} + {fromBits(b)} = {fromBits(sum)}, which is no more than 255.</Result>)}
          <P>0 + 0 = 0<br />0 + 1 = 1<br />1 + 1 = 0, carry 1<br />1 + 1 + 1 = 1, carry 1</P>
        </>
      )}
    </LabPage>
  );
}
