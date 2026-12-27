import React, { useEffect, useMemo, useRef, useState } from "react";
import { useFrame } from "@react-three/fiber";
import * as THREE from "three";
import { Camera, Studio } from "./lab3d";
import { getQuality } from "../lib/quality";

/** Background, lights, floor and camera, the same for every experiment. */
export function Stage({ view, viewKey, width = 7, floor = -1.5, light = [4, 8, 5], children, ...limits }) {
  const { shadows } = getQuality();
  return (
    <>
      <color attach="background" args={["#062627"]} />
      <fog attach="fog" args={["#062627", 13, 26]} />
      <ambientLight intensity={0.45} />
      <directionalLight
        position={light} intensity={1.6} color="#fff4e0" castShadow={shadows} shadow-mapSize={[2048, 2048]} shadow-bias={-0.0004} shadow-normalBias={0.02}
        shadow-camera-left={-6} shadow-camera-right={6} shadow-camera-top={6} shadow-camera-bottom={-6}
      />
      <Studio />
      <Camera view={view} viewKey={viewKey} width={width} {...limits} />
      {floor !== null && <mesh rotation-x={-Math.PI / 2} position-y={floor} receiveShadow><circleGeometry args={[26, 64]} /><meshStandardMaterial color="#0b3b3a" roughness={0.9} envMapIntensity={0.2} /></mesh>}
      {children}
    </>
  );
}

/** Many small balls. `place(i, position, dt, t)` moves ball i and may return its size, 0 to hide it. */
export function Balls({ count, size = 0.08, colour = "#f2b441", place, tint, glow = false, detail = 14 }) {
  const ref = useRef();
  const { m, v, c } = useMemo(() => ({ m: new THREE.Matrix4(), v: new THREE.Vector3(), c: new THREE.Color() }), []);
  useFrame(({ clock }, dt) => {
    const step = Math.min(dt, 0.05);
    for (let i = 0; i < count; i++) {
      const s = place(i, v, step, clock.elapsedTime) ?? 1;
      ref.current.setMatrixAt(i, m.makeScale(s, s, s).setPosition(v));
      if (tint) ref.current.setColorAt(i, c.set(tint(i)));
    }
    ref.current.instanceMatrix.needsUpdate = true;
    if (tint) ref.current.instanceColor.needsUpdate = true;
  });
  return (
    <instancedMesh key={count} ref={ref} args={[null, null, Math.max(1, count)]} frustumCulled={false}>
      <sphereGeometry args={[size, detail, Math.ceil(detail * 0.7)]} />
      {glow ? <meshBasicMaterial color={tint ? "#fff" : colour} toneMapped={false} /> : <meshStandardMaterial color={tint ? "#fff" : colour} roughness={0.35} />}
    </instancedMesh>
  );
}

/** A tube through some points. */
export function Pipe({ points, r = 0.05, closed = false, smooth = true, children, ...props }) {
  const key = JSON.stringify(points);
  const geo = useMemo(() => {
    const v = points.map((p) => new THREE.Vector3(...p));
    let curve;
    if (smooth) curve = new THREE.CatmullRomCurve3(v, closed);
    else { curve = new THREE.CurvePath(); v.slice(1).forEach((b, i) => curve.add(new THREE.LineCurve3(v[i], b))); }
    return new THREE.TubeGeometry(curve, points.length * (smooth ? 14 : 24), r, 12, closed);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [key, r, closed, smooth]);
  useEffect(() => () => geo.dispose(), [geo]);
  return <mesh geometry={geo} {...props}>{children}</mesh>;
}

export const Glass = (props) => <meshStandardMaterial color="#cfeeea" roughness={0.05} metalness={0} transparent opacity={0.2} depthWrite={false} side={THREE.DoubleSide} {...props} />;

/** Pointer behaviour for something in the scene that can be tapped. */
export const tap = (fn) => ({
  onClick: (e) => { if (e.delta > 6) return; e.stopPropagation(); fn(); },
  onPointerOver: (e) => { e.stopPropagation(); document.body.style.cursor = "pointer"; },
  onPointerOut: () => { document.body.style.cursor = "auto"; },
});

/** Reads values out of a running simulation a few times a second. */
export function useLive(read, every = 100) {
  const [value, set] = useState(read);
  const latest = useRef(read);
  latest.current = read;
  useEffect(() => {
    const id = setInterval(() => set(latest.current()), every);
    return () => clearInterval(id);
  }, [every]);
  return value;
}

export const P = ({ children, quiet, className = "" }) => <p className={`mt-3 leading-relaxed ${quiet ? "text-xs text-haze" : "text-sm"} ${className}`}>{children}</p>;
export const Heading = ({ children }) => <h2 className="mt-5 text-sm font-semibold">{children}</h2>;

export function Result({ title, children, tone = "good" }) {
  const back = { good: "bg-[#58c7ba]/15", warn: "bg-marigold/15", bad: "bg-coral/20", plain: "bg-black/25" }[tone];
  return (
    <div className={`mt-4 rounded-xl p-4 ${back}`}>
      <p className="font-semibold">{title}</p>
      {children && <div className="mt-1 text-sm leading-relaxed">{children}</div>}
    </div>
  );
}

/** Buttons that wrap, for more choices than fit in one row. */
export function Choices({ options, value, onChange, label }) {
  return (
    <div role="group" aria-label={label} className="mt-2 flex flex-wrap gap-1.5">
      {options.map((o) => {
        const { id, label: text } = typeof o === "string" ? { id: o, label: o } : o;
        return <button key={id} onClick={() => onChange(id)} aria-pressed={value === id} className={`min-h-[34px] rounded-lg px-3 text-[13px] font-medium transition-colors ${value === id ? "bg-mist text-deep" : "bg-black/30 text-haze hover:text-mist"}`}>{text}</button>;
      })}
    </div>
  );
}

/** Names in a list. Tapping one opens what it does. */
export function PartList({ items, selected, onSelect }) {
  const item = items.find((p) => p.id === selected);
  return (
    <>
      {item && <div key={item.id} className="reveal mt-4 rounded-xl bg-black/25 p-4"><h2 className="text-lg font-semibold">{item.name}</h2><p className="mt-1 text-sm leading-relaxed text-haze">{item.text}</p></div>}
      <ul className="mt-3 divide-y divide-white/10">
        {items.map((p) => (
          <li key={p.id}><button onClick={() => onSelect(selected === p.id ? null : p.id)} aria-pressed={selected === p.id} className={`w-full rounded-lg px-2 py-2.5 text-left text-sm font-medium transition-colors ${selected === p.id ? "text-marigold" : "hover:bg-white/5"}`}>{p.name}</button></li>
        ))}
      </ul>
    </>
  );
}

/** A line graph. lines: [{ points: [[x, y]], colour, dashed }], dot: [x, y]. */
export function Graph({ lines, x, y, dot, height = 150, label }) {
  const W = 320, L = 34, B = 26, T = 8, R = 8;
  const px = (v) => L + ((v - x.min) / (x.max - x.min)) * (W - L - R);
  const py = (v) => T + (1 - (v - y.min) / (y.max - y.min)) * (height - T - B);
  const clamp = (v, a) => Math.min(a.max, Math.max(a.min, v));
  return (
    <svg viewBox={`0 0 ${W} ${height}`} className="mt-3 w-full rounded-lg bg-black/30" role="img" aria-label={label ?? `${y.label} against ${x.label}`}>
      {[0, 0.25, 0.5, 0.75, 1].map((k) => <line key={k} x1={L} x2={W - R} y1={T + k * (height - T - B)} y2={T + k * (height - T - B)} stroke="#fff" strokeOpacity={k === 1 ? 0.35 : 0.09} />)}
      <line x1={L} x2={L} y1={T} y2={height - B} stroke="#fff" strokeOpacity="0.35" />
      {y.min < 0 && y.max > 0 && <line x1={L} x2={W - R} y1={py(0)} y2={py(0)} stroke="#fff" strokeOpacity="0.4" />}
      {lines.map((l, i) => l.points.length > 1 && <polyline key={i} points={l.points.map(([a, b]) => `${px(clamp(a, x)).toFixed(1)},${py(clamp(b, y)).toFixed(1)}`).join(" ")} fill="none" stroke={l.colour ?? "#f2b441"} strokeWidth="2.5" strokeLinejoin="round" strokeDasharray={l.dashed ? "4 4" : undefined} />)}
      {dot && <circle cx={px(clamp(dot[0], x))} cy={py(clamp(dot[1], y))} r="5" fill="#eaf3f1" stroke="#041b1c" strokeWidth="2" />}
      <text x={(L + W - R) / 2} y={height - 7} textAnchor="middle" fill="#a9c6c2" fontSize="11">{x.label}</text>
      <text transform={`translate(11 ${(T + height - B) / 2}) rotate(-90)`} textAnchor="middle" fill="#a9c6c2" fontSize="11">{y.label}</text>
      {y.top !== undefined && <text x={L - 4} y={T + 9} textAnchor="end" fill="#a9c6c2" fontSize="10">{y.top}</text>}
    </svg>
  );
}

/** Writing on a face, drawn on a canvas so no font file has to be fetched for the scene. */
const faces = {};
export function face(text, back = "#123f3e", ink = "#eaf3f1") {
  const key = `${text}|${back}|${ink}`;
  if (faces[key]) return faces[key];
  const c = document.createElement("canvas");
  c.width = c.height = 128;
  const g = c.getContext("2d");
  g.fillStyle = back; g.fillRect(0, 0, 128, 128);
  g.fillStyle = ink; g.textAlign = "center"; g.textBaseline = "middle";
  g.font = `600 ${text.length > 2 ? 52 : text.length > 1 ? 72 : 92}px Lexend, sans-serif`;
  g.fillText(text, 64, 70);
  const t = new THREE.CanvasTexture(c);
  t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 4;
  return (faces[key] = t);
}
