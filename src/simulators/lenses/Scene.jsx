import React, { useEffect, useMemo, useRef } from "react";
import { useThree } from "@react-three/fiber";
import { Line } from "@react-three/drei";
import * as THREE from "three";
import { Camera, Pulses, Studio, Tag } from "../../ui/lab3d";
import { APERTURE, FAR, OBJECT, SCALE as S, constructionRays, imageOf, slopeAfter } from "./optics";

export const RAY_COLOURS = { parallel: "#ffc24d", centre: "#ff8f73", focus: "#5fe0d0" };
const BENCH = -1.32;

/** Biconvex or biconcave glass; a shorter focal length is more curved. */
export function Lens({ f, x = 0, radius = APERTURE * S }) {
  const geometry = useMemo(() => {
    const sag = Math.min(0.42, 3.4 / Math.abs(f)) * radius;
    const profile = [];
    const N = 28;
    const half = (r) => (f > 0 ? 0.03 + sag * (1 - (r / radius) ** 2) : 0.045 + sag * (r / radius) ** 2);
    for (let i = 0; i <= N; i++) { const r = (i / N) * radius; profile.push(new THREE.Vector2(Math.max(r, 1e-4), -half(r))); }
    for (let i = N; i >= 0; i--) { const r = (i / N) * radius; profile.push(new THREE.Vector2(Math.max(r, 1e-4), half(r))); }
    return new THREE.LatheGeometry(profile, 72).rotateZ(-Math.PI / 2);
  }, [f, radius]);
  useEffect(() => () => geometry.dispose(), [geometry]);
  return (
    <group position-x={x}>
      <mesh geometry={geometry} renderOrder={5}>
        <meshPhysicalMaterial color="#bdf3ee" transparent opacity={0.34} roughness={0.03} metalness={0} clearcoat={1} clearcoatRoughness={0.02} side={THREE.DoubleSide} depthWrite={false} envMapIntensity={1.6} />
      </mesh>
      <mesh rotation-y={Math.PI / 2}><torusGeometry args={[radius + 0.02, 0.035, 12, 72]} /><meshStandardMaterial color="#c9d6d6" metalness={0.95} roughness={0.25} /></mesh>
      <Post height={-BENCH - radius} top={-radius} />
    </group>
  );
}

function Post({ height, top }) {
  return (
    <group>
      <mesh position-y={top - height / 2}><cylinderGeometry args={[0.035, 0.035, height, 16]} /><meshStandardMaterial color="#c9d6d6" metalness={0.95} roughness={0.25} /></mesh>
      <mesh position-y={BENCH + 0.05}><boxGeometry args={[0.36, 0.12, 0.42]} /><meshStandardMaterial color="#143f3e" roughness={0.45} metalness={0.4} /></mesh>
    </group>
  );
}

// One candle-height tall, standing on the principal axis.
function Candle({ opacity = 1 }) {
  const h = OBJECT * S;
  const see = { transparent: opacity < 1, opacity, depthWrite: opacity === 1 };
  return (
    <group>
      <mesh position-y={h * 0.29}><cylinderGeometry args={[h * 0.15, h * 0.17, h * 0.58, 28]} /><meshStandardMaterial color="#f7efdc" roughness={0.6} {...see} /></mesh>
      <mesh position-y={h * 0.61}><cylinderGeometry args={[h * 0.012, h * 0.012, h * 0.09, 8]} /><meshStandardMaterial color="#1b1b1b" {...see} /></mesh>
      <mesh position-y={h * 0.79} scale={[0.55, 1.35, 0.55]}><sphereGeometry args={[h * 0.155, 20, 16]} /><meshBasicMaterial color="#ffb13b" toneMapped={false} {...see} /></mesh>
      <mesh position-y={h * 0.745} scale={[0.5, 1.1, 0.5]}><sphereGeometry args={[h * 0.09, 16, 12]} /><meshBasicMaterial color="#fff6cf" toneMapped={false} {...see} /></mesh>
      {/* A cork tip off to one side, so you can see left and right swap too. */}
      <mesh position={[0, h * 0.4, h * 0.17]}><sphereGeometry args={[h * 0.07, 14, 12]} /><meshStandardMaterial color="#e2553d" roughness={0.5} {...see} /></mesh>
    </group>
  );
}

const Ray = ({ points, colour, dashed, width = 2.6 }) => (
  <Line points={points} color={colour} lineWidth={dashed ? 1.6 : width} dashed={dashed} dashSize={0.12} gapSize={0.09} transparent opacity={dashed ? 0.75 : 0.95} toneMapped={false} />
);

export function Bench({ marks }) {
  return (
    <group>
      <mesh position={[0, BENCH - 0.07, 0]}><boxGeometry args={[15.4, 0.14, 0.62]} /><meshStandardMaterial color="#7f9092" metalness={0.8} roughness={0.38} /></mesh>
      <mesh position={[0, BENCH - 0.62, 0]} rotation-x={-Math.PI / 2}><circleGeometry args={[26, 48]} /><meshStandardMaterial color="#0f4a47" roughness={0.75} envMapIntensity={0.25} /></mesh>
      <Line points={[[-7.6, 0, 0], [7.6, 0, 0]]} color="#a9c6c2" lineWidth={1.2} transparent opacity={0.6} />
      {marks.map(([x, label]) => (
        <group key={label + x} position-x={x}>
          <Line points={[[0, -0.09, 0], [0, 0.09, 0]]} color="#eaf3f1" lineWidth={2.4} />
          <Tag at={[0, -0.27, 0]}>{label}</Tag>
        </group>
      ))}
    </group>
  );
}

function ImageForming({ u, f, bundle, onMove }) {
  const image = imageOf(u, f);
  const shown = image && Math.abs(image.v) <= FAR && image.m < 6 ? image : null;
  const tip = [-u * S, OBJECT * S, 0];

  const { solid, dashed, colours } = useMemo(() => {
    const solid = [], dashed = [], colours = [];
    const reach = image?.real && image.v <= FAR ? Math.min(FAR, image.v + 10) : FAR * 0.8;
    const rays = bundle
      ? Array.from({ length: 14 }, (_, i) => {
          const a = (i / 14) * Math.PI * 2, r = APERTURE * 0.82;
          return { y: Math.sin(a) * r, z: Math.cos(a) * r, id: "parallel" };
        })
      : constructionRays(u, f).map((r) => ({ ...r, z: 0 }));

    for (const { y, z, id } of rays) {
      const my = slopeAfter(u, f, y), mz = z / u - z / f;
      const colour = RAY_COLOURS[id];
      // Stop before a steep ray leaves the picture.
      const end = Math.min(reach, ...[my, mz].map((m) => (Math.abs(m) > 1e-6 ? (Math.sign(m) * 22 - (m === my ? y : z)) / m : Infinity)).filter((x) => x > 0));
      solid.push([tip, [0, y * S, z * S], [end * S, (y + my * end) * S, (z + mz * end) * S]]);
      colours.push(colour);
      if (image && !image.real) {
        // Where the ray seems to come from.
        const back = id === "parallel" && !bundle ? -Math.max(Math.abs(image.v), Math.abs(f)) : image.v;
        if (Math.abs(back) <= FAR) dashed.push({ colour, points: [[0, y * S, z * S], [back * S, (y + my * back) * S, (z + mz * back) * S]] });
      }
      if (id === "focus" && !bundle && f > 0 && u < f) dashed.push({ colour, points: [[-f * S, 0, 0], tip] });
      if (id === "focus" && !bundle && f < 0) dashed.push({ colour, points: [[0, y * S, 0], [-f * S, 0, 0]] });
    }
    return { solid, dashed, colours };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [u, f, bundle]);

  return (
    <>
      <Draggable x={-u * S} onMove={onMove}><Candle /></Draggable>
      {solid.map((points, i) => <Ray key={`s${i}`} points={points} colour={colours[i]} width={bundle ? 1.6 : 2.6} />)}
      {dashed.map((d, i) => <Ray key={`d${i}`} points={d.points} colour={d.colour} dashed />)}
      <Pulses paths={solid} colours={colours} size={bundle ? 0.024 : 0.032} />
      {shown && (
        <group position-x={shown.v * S}>
          {/* Upside down and swapped left to right when real. */}
          <group scale={shown.real ? [shown.m, -shown.m, -shown.m] : shown.m}><Candle opacity={shown.real ? 0.92 : 0.42} /></group>
          {shown.real && (
            <mesh rotation-y={Math.PI / 2} position-y={shown.height * S * 0.5}>
              <planeGeometry args={[Math.max(1.1, shown.m * 0.6), Math.max(1.1, shown.m * 0.62)]} />
              <meshStandardMaterial color="#eaf3f1" transparent opacity={0.16} side={THREE.DoubleSide} depthWrite={false} />
            </mesh>
          )}
          <Tag at={[0, shown.height * S + (shown.height > 0 ? 0.24 : -0.24), 0]} strong>{shown.real ? "Real image" : "Virtual image"}</Tag>
        </group>
      )}
      <Tag at={[-u * S, OBJECT * S + 0.24, 0]}>Object</Tag>
    </>
  );
}

function Draggable({ x, onMove, children }) {
  const controls = useThree((s) => s.controls);
  const held = useRef(false);
  const plane = useMemo(() => new THREE.Plane(new THREE.Vector3(0, 0, 1), 0), []);
  const hit = useMemo(() => new THREE.Vector3(), []);
  const hold = (on) => { held.current = on; if (controls) controls.enabled = !on; };
  useEffect(() => () => { document.body.style.cursor = "auto"; }, []);
  return (
    <group position-x={x}>
      {children}
      <Post height={-BENCH} top={0} />
      <mesh
        position-y={0.1}
        onPointerDown={(e) => { e.stopPropagation(); e.target.setPointerCapture(e.pointerId); hold(true); }}
        onPointerMove={(e) => { if (held.current && e.ray.intersectPlane(plane, hit)) onMove(-hit.x / S); }}
        onPointerUp={(e) => { e.target.releasePointerCapture(e.pointerId); hold(false); }}
        onPointerCancel={() => hold(false)}
        onPointerOver={() => { document.body.style.cursor = "ew-resize"; }}
        onPointerOut={() => { document.body.style.cursor = "auto"; }}
      >
        <boxGeometry args={[0.6, 1.1, 0.6]} />
        <meshBasicMaterial transparent opacity={0} depthWrite={false} />
      </mesh>
    </group>
  );
}

function ParallelBeam({ f }) {
  const { solid, dashed } = useMemo(() => {
    const solid = [], dashed = [];
    const at = [[0, 0]];
    for (const r of [4.2, 8.2]) for (let i = 0; i < 8; i++) at.push([Math.sin((i * Math.PI) / 4) * r, Math.cos((i * Math.PI) / 4) * r]);
    for (const [y, z] of at) {
      const end = f > 0 ? Math.min(FAR, f * 2.6) : 34;
      solid.push([[-6.5, y * S, z * S], [0, y * S, z * S], [end * S, (y - (y / f) * end) * S, (z - (z / f) * end) * S]]);
      if (f < 0 && (y || z)) dashed.push([[0, y * S, z * S], [f * S, 0, 0]]);
    }
    return { solid, dashed };
  }, [f]);
  return (
    <>
      {solid.map((p, i) => <Ray key={i} points={p} colour={RAY_COLOURS.parallel} width={1.8} />)}
      {dashed.map((p, i) => <Ray key={`d${i}`} points={p} colour={RAY_COLOURS.focus} dashed />)}
      <Pulses paths={solid} colours={solid.map(() => RAY_COLOURS.parallel)} size={0.024} />
      <mesh position-x={f * S}><sphereGeometry args={[0.06, 20, 16]} /><meshBasicMaterial color={f > 0 ? "#fff2c4" : "#5fe0d0"} toneMapped={false} /></mesh>
      <Tag at={[f * S, 0.32, 0]} strong>Principal focus{f < 0 ? " (virtual)" : ""}</Tag>
    </>
  );
}

// A schematic eye. Its lens is at x = 1; the retina is where light should focus.
const EYE = { front: 1.0, retina: 3.1, glasses: -0.9 };
function Eye({ sight, corrected }) {
  const near = sight === "long"; // long sight fails for near things, short sight for far ones
  const focus = corrected || sight === "normal" ? EYE.retina : sight === "short" ? 2.35 : 4.15;

  const { solid, dashed } = useMemo(() => {
    const solid = [], dashed = [];
    for (const [y, z] of [[0.42, 0], [-0.42, 0], [0, 0.42], [0, -0.42], [0.21, 0], [-0.21, 0]]) {
      const start = near ? [-4.6, 0, 0] : [-5.4, y, z];
      const points = [start];
      let k = 1; // height at the eye, relative to the ray's own
      if (corrected) {
        const g = near ? 0.95 : 1;
        points.push([EYE.glasses, y * g, z * g]);
        k = near ? 1.02 : 1.28;
      }
      points.push([EYE.front, y * k, z * k]);
      const t = (EYE.retina - EYE.front) / (focus - EYE.front);
      points.push([EYE.retina, y * k * (1 - t), z * k * (1 - t)]);
      solid.push(points);
      if (focus > EYE.retina + 0.01) dashed.push([points[points.length - 1], [focus, 0, 0]]);
    }
    return { solid, dashed };
  }, [near, corrected, focus]);
  const blurred = Math.abs(focus - EYE.retina) > 0.01;
  const cx = (EYE.front + EYE.retina) / 2 + 0.02, R = 1.12;

  return (
    <>
      <mesh position-x={cx} renderOrder={3}><sphereGeometry args={[R, 56, 40]} /><meshPhysicalMaterial color="#eaf3f1" transparent opacity={0.16} roughness={0.15} clearcoat={0.6} side={THREE.DoubleSide} depthWrite={false} /></mesh>
      {/* Retina: the back third of the eyeball. */}
      <mesh position-x={cx} rotation-z={-Math.PI / 2}><sphereGeometry args={[R - 0.02, 48, 20, 0, Math.PI * 2, 0, 0.85]} /><meshStandardMaterial color="#e0705c" roughness={0.7} side={THREE.DoubleSide} transparent opacity={0.72} /></mesh>
      <mesh position-x={cx - R * 0.86} rotation-y={Math.PI / 2}><ringGeometry args={[0.46, 0.62, 48]} /><meshStandardMaterial color="#0f766e" side={THREE.DoubleSide} roughness={0.5} /></mesh>
      <mesh position-x={EYE.front + 0.06} scale={[0.34, 1, 1]} renderOrder={4}><sphereGeometry args={[0.5, 32, 24]} /><meshPhysicalMaterial color="#bdf3ee" transparent opacity={0.45} roughness={0.05} clearcoat={1} depthWrite={false} /></mesh>
      <mesh position={[EYE.retina + 0.35, -0.3, 0]} rotation-z={Math.PI / 2 + 0.35}><cylinderGeometry args={[0.13, 0.15, 0.7, 24]} /><meshStandardMaterial color="#e8c9a0" roughness={0.7} /></mesh>

      {corrected && sight !== "normal" && <Lens f={near ? 12 : -12} x={EYE.glasses} radius={0.72} />}
      {solid.map((p, i) => <Ray key={i} points={p} colour={RAY_COLOURS.parallel} width={2} />)}
      {dashed.map((p, i) => <Ray key={`d${i}`} points={p} colour={RAY_COLOURS.centre} dashed />)}
      <Pulses paths={solid} colours={solid.map(() => RAY_COLOURS.parallel)} size={0.026} />
      <mesh position-x={focus}><sphereGeometry args={[0.055, 16, 12]} /><meshBasicMaterial color={blurred ? "#ff8f73" : "#fff2c4"} toneMapped={false} /></mesh>
      <Tag at={[EYE.retina + 0.1, 1.35, 0]}>Retina</Tag>
      <Tag at={[focus, -0.32, 0]} strong>{blurred ? (focus < EYE.retina ? "Focuses too early" : "Would focus here") : "In focus"}</Tag>
      <Tag at={[near ? -4.6 : -4.4, 0.7, 0]}>{near ? "Near object" : "Light from a distant object"}</Tag>
      {near && <group position={[-4.6, 0, 0]}><mesh><sphereGeometry args={[0.07, 16, 12]} /><meshBasicMaterial color="#fff2c4" toneMapped={false} /></mesh></group>}
    </>
  );
}

export default function Scene({ mode, u, f, bundle, sight, corrected, onMove }) {
  const F = Math.abs(f) * S;
  const marks = mode === "eye" ? [] : [[-F, "F"], [F, "F"], ...(mode === "image" && f > 0 ? [[-2 * F, "2F"], [2 * F, "2F"]] : [])];
  return (
    <>
      <color attach="background" args={["#052223"]} />
      <fog attach="fog" args={["#052223", 13, 27]} />
      <ambientLight intensity={0.45} />
      <directionalLight position={[3, 7, 6]} intensity={1.8} color="#fff4e0" />
      <Studio />
      <Camera view={mode === "eye" ? { at: [0.4, 1.5, 8.8], look: [-0.1, 0, 0] } : { at: [1.1, 1.35, 9.6], look: [0, -0.1, 0] }} viewKey={mode === "eye" ? "eye" : "bench"} width={mode === "eye" ? 10.4 : 11.5} makeDefault />
      <Bench marks={marks} />
      {mode !== "eye" && <Lens f={f} />}
      {mode === "image" && <ImageForming u={u} f={f} bundle={bundle} onMove={onMove} />}
      {mode === "beam" && <ParallelBeam f={f} />}
      {mode === "eye" && <Eye sight={sight} corrected={corrected} />}
    </>
  );
}
