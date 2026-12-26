import React, { useEffect, useMemo } from "react";
import { Line } from "@react-three/drei";
import * as THREE from "three";
import { Camera, Pulses, Studio, Tag } from "../../ui/lab3d";
import { YELLOW, colourOf, drawnIndex, lamp, move, prismShape, trace, upsideDown, yellowIndex } from "./optics";

const DEPTH = 1.5;
export const SCREEN_X = 4.5;
const WAVES = Array.from({ length: 41 }, (_, i) => 400 + i * 7.5);
const RIGHT_ANGLE = [[-1.25, -1.25], [1.25, -1.25], [-1.25, 1.25]];
const hex = (nm) => `#${new THREE.Color().setRGB(...colourOf(nm), THREE.SRGBColorSpace).getHexString()}`;
const flat = (points) => points.map(([x, y]) => [x, y, 0]);

/** Everything the page and the picture both need to know about this set-up. */
export function setUp({ mode, apex, incidence, glass, n }) {
  if (mode === "reflect") {
    const light = { origin: [-4.6, -0.2], dir: [1, 0] };
    const main = trace(light.origin, light.dir, [RIGHT_ANGLE], n, { reach: 3.4 });
    return { shapes: [RIGHT_ANGLE], light, main, index: () => n, stop: Infinity };
  }
  let shapes = [prismShape(apex)];
  if (mode === "rejoin") {
    const half = (Math.abs(shapes[0][0][0]) + 0.28) / 2;
    shapes = [move(shapes[0], -half, 0), move(upsideDown(shapes[0]), half, 0)];
  }
  const light = lamp(shapes[0], incidence);
  const stop = mode === "split" ? SCREEN_X : Infinity;
  const main = trace(light.origin, light.dir, shapes, yellowIndex(glass), { reach: 3.6, stopX: stop });
  return { shapes, light, main, index: (nm) => drawnIndex(glass, nm), stop };
}

function Glass({ shape }) {
  const { body, edges } = useMemo(() => {
    const s = new THREE.Shape(shape.map(([x, y]) => new THREE.Vector2(x, y)));
    const body = new THREE.ExtrudeGeometry(s, { depth: DEPTH, bevelEnabled: true, bevelSize: 0.018, bevelThickness: 0.018, bevelSegments: 2 }).translate(0, 0, -DEPTH / 2);
    return { body, edges: new THREE.EdgesGeometry(body, 25) };
  }, [shape]);
  useEffect(() => () => { body.dispose(); edges.dispose(); }, [body, edges]);
  return (
    <group>
      <mesh geometry={body} renderOrder={4}>
        <meshPhysicalMaterial color="#c9f7f3" transparent opacity={0.2} roughness={0.02} clearcoat={1} clearcoatRoughness={0.02} side={THREE.DoubleSide} depthWrite={false} envMapIntensity={1.5} />
      </mesh>
      <lineSegments geometry={edges}><lineBasicMaterial color="#d9fbf8" transparent opacity={0.55} /></lineSegments>
    </group>
  );
}

// The continuous fan of colour: a strip between each pair of neighbouring
// wavelengths, wherever both take the same path through the glass.
function Fan({ rays }) {
  const geometry = useMemo(() => {
    const pos = [], col = [];
    for (let i = 1; i < rays.length; i++) {
      const a = rays[i - 1], b = rays[i];
      if (a.path !== b.path || a.points.length !== b.points.length) continue;
      for (let k = 1; k < a.points.length; k++) {
        const quad = [[a, k - 1], [a, k], [b, k], [a, k - 1], [b, k], [b, k - 1]];
        for (const [r, j] of quad) { pos.push(r.points[j][0], r.points[j][1], 0); col.push(...r.rgb); }
      }
    }
    const g = new THREE.BufferGeometry();
    g.setAttribute("position", new THREE.Float32BufferAttribute(pos, 3));
    g.setAttribute("color", new THREE.Float32BufferAttribute(col, 3));
    return g;
  }, [rays]);
  useEffect(() => () => geometry.dispose(), [geometry]);
  return (
    <mesh geometry={geometry} renderOrder={2}>
      <meshBasicMaterial vertexColors transparent opacity={0.92} side={THREE.DoubleSide} depthWrite={false} toneMapped={false} />
    </mesh>
  );
}

function Spectrum({ rays, single }) {
  // The patch of light on the screen, as tall as the beam is deep.
  const geometry = useMemo(() => {
    const pos = [], col = [];
    const hit = rays.filter((r) => r.onScreen).map((r) => ({ y: r.points[r.points.length - 1][1], rgb: r.rgb }));
    const Z = 0.42;
    if (single && hit[0]) {
      const { y, rgb } = hit[0];
      for (const [dy, z] of [[-0.03, -Z], [0.03, -Z], [0.03, Z], [-0.03, -Z], [0.03, Z], [-0.03, Z]]) { pos.push(0, y + dy, z); col.push(...rgb); }
    }
    for (let i = 1; i < hit.length; i++) {
      const a = hit[i - 1], b = hit[i];
      for (const [h, z] of [[a, -Z], [b, -Z], [b, Z], [a, -Z], [b, Z], [a, Z]]) { pos.push(0, h.y, z); col.push(...h.rgb); }
    }
    const g = new THREE.BufferGeometry();
    g.setAttribute("position", new THREE.Float32BufferAttribute(pos, 3));
    g.setAttribute("color", new THREE.Float32BufferAttribute(col, 3));
    return g;
  }, [rays, single]);
  useEffect(() => () => geometry.dispose(), [geometry]);
  return <mesh geometry={geometry} position-x={SCREEN_X - 0.03}><meshBasicMaterial vertexColors side={THREE.DoubleSide} toneMapped={false} /></mesh>;
}

function Normal({ event, before, after }) {
  const [x, y] = event.at, [nx, ny] = event.normal;
  return (
    <>
      <Line points={[[x - nx * 0.75, y - ny * 0.75, 0], [x + nx * 0.75, y + ny * 0.75, 0]]} color="#eaf3f1" lineWidth={1.4} dashed dashSize={0.08} gapSize={0.06} transparent opacity={0.8} />
      {event.before > 0.02 && <Tag at={before}>{(event.before * 57.2958).toFixed(0)}°</Tag>}
      {event.after > 0.02 && <Tag at={after}>{(event.after * 57.2958).toFixed(0)}°</Tag>}
    </>
  );
}

// Beside the ray, between it and the normal.
function beside(at, dir, normal, d = 0.62) {
  const s = Math.sign(dir[0] * normal[0] + dir[1] * normal[1]) || 1;
  const v = [dir[0] + normal[0] * s, dir[1] + normal[1] * s], l = Math.hypot(...v) || 1;
  return [at[0] + (v[0] / l) * d, at[1] + (v[1] / l) * d, 0];
}
const between = (a, b) => { const l = Math.hypot(b[0] - a[0], b[1] - a[1]) || 1; return [(b[0] - a[0]) / l, (b[1] - a[1]) / l]; };

export default function Scene({ options, setup, white, nm, angles }) {
  const { shapes, light, main, index, stop } = setup;
  const { mode } = options;
  const coloured = mode !== "reflect" && white;

  const rays = useMemo(() => {
    const list = coloured ? WAVES : [mode === "reflect" ? YELLOW : nm];
    return list.map((w) => {
      const t = trace(light.origin, light.dir, shapes, index(w), { reach: 3.6, stopX: stop });
      return { ...t, nm: w, rgb: new THREE.Color().setRGB(...colourOf(w), THREE.SRGBColorSpace).toArray(), path: t.events.map((e) => e.type).join() };
    });
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [setup, coloured, nm]);

  const pulses = useMemo(() => {
    const some = coloured ? [660, 580, 530, 470, 410].map((w) => rays[Math.round((w - 400) / 7.5)]) : rays;
    return { paths: some.map((r) => flat(r.points)), colours: some.map(() => "#ffffff") };
  }, [rays, coloured, mode]);

  const solid = mode === "reflect" ? "#fff3cf" : hex(nm);
  const aim = Math.atan2(light.dir[1], light.dir[0]);
  const ends = coloured && rays.every((r) => r.path === rays[0].path) ? [rays[rays.length - 1], rays[0]] : [];
  const spot = main.points[main.points.length - 1];
  const middle = (k) => { const pts = rays.map((r) => r.points[r.points.length + k]); return [pts.reduce((s, p) => s + p[0], 0) / pts.length, pts.reduce((s, p) => s + p[1], 0) / pts.length, 0]; };

  return (
    <>
      <color attach="background" args={["#041416"]} />
      <fog attach="fog" args={["#041416", 12, 24]} />
      <ambientLight intensity={0.3} />
      <directionalLight position={[3, 7, 6]} intensity={1.2} color="#fff4e0" />
      <Studio />
      <Camera view={{ at: [1.4, 1.5, 9.2], look: [mode === "split" ? 0.4 : 0, -0.25, 0] }} viewKey={mode} width={mode === "split" ? 9.8 : 9} />

      {shapes.map((s, i) => <Glass key={i} shape={s} />)}

      {/* Ray box */}
      <group position={[light.origin[0] - light.dir[0] * 0.36, light.origin[1] - light.dir[1] * 0.36, 0]} rotation-z={aim}>
        <mesh><boxGeometry args={[0.72, 0.42, 0.62]} /><meshStandardMaterial color="#233f40" metalness={0.6} roughness={0.4} /></mesh>
        <mesh position-x={0.365}><boxGeometry args={[0.012, 0.05, 0.34]} /><meshBasicMaterial color={coloured || mode === "reflect" ? "#ffffff" : solid} toneMapped={false} /></mesh>
      </group>

      {coloured ? (
        <>
          <Line points={flat(main.points.slice(0, 2))} color="#ffffff" lineWidth={4} toneMapped={false} />
          <Fan rays={rays} />
          {mode === "rejoin" && ends.length > 0 && <Line points={[middle(-2), middle(-1)]} color="#ffffff" lineWidth={7} transparent opacity={0.9} toneMapped={false} renderOrder={3} />}
        </>
      ) : (
        <Line points={flat(rays[0].points)} color={solid} lineWidth={4} toneMapped={false} />
      )}
      <Pulses paths={pulses.paths} colours={pulses.colours} size={0.02} speed={2} />

      {angles && main.events.map((e, i) => {
        if (mode === "rejoin" && i > 0) return null;
        const back = between(e.at, main.points[i]), on = between(e.at, main.points[i + 2]);
        return <Normal key={i} event={e} before={beside(e.at, back, e.normal, e.type === "in" ? 0.62 : 0.4)} after={beside(e.at, on, e.normal, e.type === "out" ? 0.62 : 0.4)} />;
      })}

      {mode === "split" && (
        <group>
          <mesh position={[SCREEN_X + 0.03, spot[1], 0]}><boxGeometry args={[0.06, 3.1, 1.7]} /><meshStandardMaterial color="#dfe9e7" roughness={0.9} envMapIntensity={0.25} /></mesh>
          <Spectrum rays={rays} single={!coloured} />
          {ends.length === 2 && ends[0].onScreen && ends[1].onScreen && (
            <>
              <Tag at={[SCREEN_X + 0.02, ends[0].points[ends[0].points.length - 1][1] + 0.2, 0.5]}>Red</Tag>
              <Tag at={[SCREEN_X + 0.02, ends[1].points[ends[1].points.length - 1][1] - 0.2, 0.5]}>Violet</Tag>
            </>
          )}
        </group>
      )}
      <mesh rotation-x={-Math.PI / 2} position-y={-3.2}><circleGeometry args={[24, 48]} /><meshStandardMaterial color="#0a3331" roughness={0.85} envMapIntensity={0.2} /></mesh>
    </>
  );
}
