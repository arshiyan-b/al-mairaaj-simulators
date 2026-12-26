import React, { useEffect, useMemo, useRef, useState } from "react";
import { useFrame } from "@react-three/fiber";
import * as THREE from "three";
import { RoundedBox } from "@react-three/drei";
import { mergeGeometries } from "three/examples/jsm/utils/BufferGeometryUtils.js";
import { Camera, Studio, Tag } from "../../ui/lab3d";
import { getQuality, prefersReducedMotion } from "../../lib/quality";
import { ARM, CENTRE, PIVOT, R_IN, R_OUT, SECTORS, TRACKS, advance, armAngle } from "./drive";
import { PARTS } from "./parts";

const PLATTER_R = 1.62;
const HUB = 0.44;
const LEVELS = [0, 0.26, 0.52]; // heights of the three platters
const TOP = LEVELS[2];

function rounded(w, d, r) {
  const s = new THREE.Shape();
  const x = w / 2, y = d / 2;
  s.moveTo(-x + r, -y).lineTo(x - r, -y).quadraticCurveTo(x, -y, x, -y + r).lineTo(x, y - r).quadraticCurveTo(x, y, x - r, y);
  s.lineTo(-x + r, y).quadraticCurveTo(-x, y, -x, y - r).lineTo(-x, -y + r).quadraticCurveTo(-x, -y, -x + r, -y);
  return s;
}
const extrude = (shape, depth, bevel = 0.02) =>
  new THREE.ExtrudeGeometry(shape, { depth, bevelEnabled: bevel > 0, bevelSize: bevel, bevelThickness: bevel, bevelSegments: 3, curveSegments: 32 }).rotateX(-Math.PI / 2);

function build() {
  // Case: a floor plus a wall round the edge.
  const wall = rounded(5.5, 3.95, 0.3);
  const hole = rounded(5.24, 3.69, 0.22);
  wall.holes.push(hole);
  const screws = [];
  for (const x of [-2.6, 2.6]) for (const z of [-1.83, 0, 1.83]) screws.push(new THREE.CylinderGeometry(0.07, 0.07, 0.06, 20).translate(x, 0.03, z));

  // One arm: a tapered blade with weight-saving holes, along +x from the pivot.
  const blade = new THREE.Shape();
  blade.moveTo(-0.1, 0.24).lineTo(0.5, 0.2).lineTo(1.55, 0.075).lineTo(1.55, -0.075).lineTo(0.5, -0.2).lineTo(-0.1, -0.24).closePath();
  [[0.5, 0.1], [0.82, 0.075], [1.1, 0.055]].forEach(([x, r]) => blade.holes.push(new THREE.Path().absarc(x, 0, r, 0, Math.PI * 2, true)));
  const spring = new THREE.Shape();
  spring.moveTo(1.5, 0.06).lineTo(ARM + 0.03, 0.028).lineTo(ARM + 0.03, -0.028).lineTo(1.5, -0.06).closePath();
  const ys = [LEVELS[0] - 0.075, LEVELS[0] + 0.085, LEVELS[1] + 0.085, LEVELS[2] + 0.085];
  const flat = (shape, depth, y) => new THREE.ExtrudeGeometry(shape, { depth, bevelEnabled: false, curveSegments: 20 }).rotateX(-Math.PI / 2).translate(0, y, 0);

  // The coil behind the pivot.
  const coil = new THREE.Shape();
  coil.moveTo(-0.3, 0.2).lineTo(-0.85, 0.42).quadraticCurveTo(-1.0, 0, -0.85, -0.42).lineTo(-0.3, -0.2).closePath();
  const inner = new THREE.Path();
  inner.moveTo(-0.45, 0.12).lineTo(-0.74, 0.24).quadraticCurveTo(-0.82, 0, -0.74, -0.24).lineTo(-0.45, -0.12).closePath();
  coil.holes.push(inner);

  // Magnet plates: a sector of a ring around the pivot, opposite the platters.
  const back = armAngle(1.1) + Math.PI;
  const magnet = new THREE.Shape();
  magnet.absarc(0, 0, 0.98, back - 0.72, back + 0.72, false);
  magnet.absarc(0, 0, 0.38, back + 0.72, back - 0.72, true);

  const chips = [];
  [[-1.6, 0.6, 0.7, 0.7], [-0.4, -0.7, 0.45, 0.8], [0.7, 0.5, 0.5, 0.5], [1.7, -0.6, 0.6, 0.35], [-1.7, -0.9, 0.35, 0.35], [1.8, 0.9, 0.3, 0.5]].forEach(([x, z, w, d]) => chips.push(new THREE.BoxGeometry(w, 0.09, d).translate(x, 0, z)));

  return {
    floor: extrude(rounded(5.5, 3.95, 0.3), 0.1),
    wall: extrude(wall, 0.98),
    lid: extrude(rounded(5.5, 3.95, 0.3), 0.05),
    screws: mergeGeometries(screws),
    platter: new THREE.LatheGeometry([[HUB, -0.022], [PLATTER_R - 0.01, -0.022], [PLATTER_R, 0], [PLATTER_R - 0.01, 0.022], [HUB, 0.022]].map(([x, y]) => new THREE.Vector2(x, y)), 128),
    arms: mergeGeometries(ys.map((y) => flat(blade, 0.035, y))),
    springs: mergeGeometries(ys.map((y) => flat(spring, 0.012, y + 0.012))),
    heads: mergeGeometries(ys.map((y, i) => new THREE.BoxGeometry(0.09, 0.03, 0.075).translate(ARM, y + (i ? -0.02 : 0.035), 0))),
    coil: flat(coil, 0.09, 0.2),
    magnets: mergeGeometries([flat(magnet, 0.09, 0.02), flat(magnet, 0.09, 0.38)]),
    chips: mergeGeometries(chips),
  };
}

// Brushed metal with the track and sector grid drawn on top, and the sector
// being used lit up. Real tracks are far too narrow to see.
function Surface({ drive, grid }) {
  const material = useMemo(
    () => new THREE.ShaderMaterial({
      transparent: true, depthWrite: false,
      uniforms: { uGrid: { value: 0 }, uTrack: { value: -1 }, uSector: { value: -1 }, uGlow: { value: 0 }, uDone: { value: Array.from({ length: 6 }, () => new THREE.Vector2(-1, -1)) } },
      vertexShader: "varying vec2 vP; void main() { vP = position.xy; gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0); }",
      fragmentShader: `precision highp float; varying vec2 vP; uniform float uGrid, uTrack, uSector, uGlow; uniform vec2 uDone[6];
        const float TAU = 6.2831853;
        float line(float x, float w) { float d = abs(fract(x + 0.5) - 0.5); float f = fwidth(x); return 1.0 - smoothstep(w * f, (w + 1.0) * f, d); }
        void main() {
          float r = length(vP), a = mod(atan(vP.y, vP.x), TAU);
          float t = (${R_OUT.toFixed(3)} - r) / ${(R_OUT - R_IN).toFixed(3)} * ${TRACKS}.0;
          float s = a / TAU * ${SECTORS}.0;
          float on = step(0.0, t) * step(t, ${TRACKS}.0);
          float track = floor(t), sector = ${SECTORS - 1}.0 - floor(s);
          float edge = max(line(t, 0.6), line(s, 0.6)) * on;
          vec4 c = vec4(0.05, 0.25, 0.25, edge * 0.75 * uGrid);
          if (on > 0.5 && track == uTrack) c = mix(c, vec4(0.35, 0.8, 0.74, 1.0), 0.42);
          for (int i = 0; i < 6; i++) if (on > 0.5 && track == uDone[i].x && sector == uDone[i].y) c = vec4(0.2, 0.72, 0.66, 0.92);
          if (on > 0.5 && track == uTrack && sector == uSector) c = vec4(mix(vec3(0.95, 0.68, 0.2), vec3(1.0, 0.95, 0.75), uGlow), 0.95);
          if (edge > 0.4 && c.a > 0.5) c.rgb *= 0.55;
          gl_FragColor = c;
        }`,
    }),
    []
  );
  useEffect(() => () => material.dispose(), [material]);

  useFrame(() => {
    const u = material.uniforms;
    u.uGrid.value += ((grid ? 1 : 0) - u.uGrid.value) * 0.12;
    u.uTrack.value = grid && drive.target ? drive.target.track : -1;
    u.uSector.value = grid && drive.target ? drive.target.sector : -1;
    u.uGlow.value = drive.phase === "transfer" ? 0.7 + 0.3 * Math.sin(performance.now() / 45) : 0;
    u.uDone.value.forEach((v, i) => (grid && drive.done[i] ? v.set(drive.done[i].track, drive.done[i].sector) : v.set(-1, -1)));
  });

  return (
    <mesh rotation-x={-Math.PI / 2} position-y={TOP + 0.027} material={material}>
      <ringGeometry args={[HUB, PLATTER_R - 0.02, 128]} />
    </mesh>
  );
}

const COLOURS = { platters: "#93a5a9", spindle: "#aab6b8", heads: "#2b3a3b", arm: "#a9b7b9", actuator: "#d08a4a", board: "#12694f", case: "#5d6e72" };

export default function Scene({ drive, mode, open, spread, selected, onSelect, onPick }) {
  const geo = useMemo(build, []);
  useEffect(() => () => Object.values(geo).forEach((g) => g.dispose()), [geo]);
  const { shadows } = getQuality();
  const refs = { spin: useRef(), arm: useRef(), lid: useRef(), stack: useRef(), arms: useRef(), board: useRef(), magnets: useRef() };
  const ease = useRef({ lid: 0, spread: 0 });
  const [hovered, setHovered] = useState(null);

  useFrame((_, dt) => {
    const step = Math.min(dt, 0.05);
    if (mode !== "parts" || !prefersReducedMotion()) advance(drive, step);
    refs.spin.current.rotation.y = drive.phi;
    refs.arm.current.rotation.y = armAngle(drive.r);

    const k = 1 - Math.exp(-step * 6);
    ease.current.lid += ((open ? 1 : 0) - ease.current.lid) * k;
    ease.current.spread += ((spread ? 1 : 0) - ease.current.spread) * k;
    const { lid, spread: s } = ease.current;
    refs.lid.current.position.set(0, 0.88 + lid * 0.4 + s * 1.7, -lid * 5);
    refs.lid.current.rotation.x = -lid * 0.9 * (1 - s);
    refs.lid.current.visible = lid < 0.97;
    refs.stack.current.position.y = s * 1.05;
    refs.arms.current.position.y = s * 1.75;
    refs.magnets.current.position.y = s * 0.55;
    refs.board.current.position.y = -0.34 - s * 1.1;
  });

  const bind = (id) => ({
    castShadow: true, receiveShadow: true,
    onClick: (e) => { if (e.delta > 6 || mode !== "parts") return; e.stopPropagation(); onSelect(id); },
    onPointerOver: (e) => { if (mode !== "parts") return; e.stopPropagation(); setHovered(id); document.body.style.cursor = "pointer"; },
    onPointerOut: () => { setHovered(null); document.body.style.cursor = "auto"; },
  });
  const look = (id, extra = {}) => {
    const on = selected === id, dim = selected && !on;
    return {
      color: dim ? "#46595a" : COLOURS[id], metalness: 0.85, roughness: 0.32,
      emissive: "#ffb52e", emissiveIntensity: on ? 0.28 : hovered === id ? 0.12 : 0, ...extra,
    };
  };

  const pick = (e) => {
    if (mode === "parts" || e.delta > 6) return;
    e.stopPropagation();
    const p = e.object.worldToLocal(e.point.clone());
    const r = Math.hypot(p.x, p.z);
    const track = Math.floor(((R_OUT - r) / (R_OUT - R_IN)) * TRACKS);
    if (track < 0 || track >= TRACKS) return;
    const a = (Math.atan2(-p.z, p.x) + Math.PI * 2) % (Math.PI * 2);
    onPick({ track, sector: SECTORS - 1 - Math.floor((a / (Math.PI * 2)) * SECTORS) });
  };

  const working = mode !== "parts";
  const view = working ? { at: [-0.2, 6.6, 3.9], look: [0.1, 0.3, 0] } : spread ? { at: [4.6, 4.2, 8.4], look: [0, 0.75, 0] } : { at: [3.4, 5.0, 6.2], look: [0, 0.2, 0] };

  return (
    <>
      <color attach="background" args={["#062627"]} />
      <fog attach="fog" args={["#062627", 9, 19]} />
      <ambientLight intensity={0.3} />
      <directionalLight
        position={[3, 8, 4]} intensity={1.5} color="#fff4e0" castShadow={shadows} shadow-mapSize={[2048, 2048]} shadow-bias={-0.0004} shadow-normalBias={0.02}
        shadow-camera-left={-4} shadow-camera-right={4} shadow-camera-top={4} shadow-camera-bottom={-4}
      />
      <Studio />
      <Camera view={view} viewKey={`${working}${spread}`} width={working ? 5.4 : 6.6} />

      <group position-y={0.1}>
        <mesh geometry={geo.floor} position-y={-0.28} {...bind("case")}><meshStandardMaterial {...look("case", { roughness: 0.55, metalness: 0.35 })} /></mesh>
        <mesh geometry={geo.wall} position-y={-0.18} {...bind("case")}><meshStandardMaterial {...look("case", { roughness: 0.55, metalness: 0.35 })} /></mesh>
        <group ref={refs.lid}>
          <mesh geometry={geo.lid} {...bind("case")}><meshStandardMaterial {...look("case", { roughness: 0.4, metalness: 0.6 })} /></mesh>
          <mesh geometry={geo.screws} position-y={0.07}><meshStandardMaterial color="#39474a" metalness={0.9} roughness={0.3} /></mesh>
        </group>

        <group ref={refs.stack}>
          <group position={[CENTRE[0], 0, CENTRE[1]]}>
            <group ref={refs.spin}>
              {LEVELS.map((y) => (
                <mesh key={y} geometry={geo.platter} position-y={y} {...bind("platters")} {...(working && { onClick: pick })}>
                  <meshStandardMaterial {...look("platters", { metalness: 1, roughness: 0.17, side: THREE.DoubleSide })} />
                </mesh>
              ))}
              <Surface drive={drive} grid={working} />
              <mesh position-y={0.24} {...bind("spindle")}><cylinderGeometry args={[HUB, HUB, 0.68, 64]} /><meshStandardMaterial {...look("spindle")} /></mesh>
              <mesh position-y={0.61} {...bind("spindle")}><cylinderGeometry args={[HUB + 0.12, HUB + 0.12, 0.07, 64]} /><meshStandardMaterial {...look("spindle", { roughness: 0.22 })} /></mesh>
              {[0, 1, 2, 3, 4, 5].map((i) => (
                <mesh key={i} position={[Math.cos((i * Math.PI) / 3) * 0.34, 0.66, Math.sin((i * Math.PI) / 3) * 0.34]}><cylinderGeometry args={[0.045, 0.045, 0.04, 16]} /><meshStandardMaterial color="#2b3a3b" metalness={0.8} roughness={0.35} /></mesh>
              ))}
            </group>
          </group>
        </group>

        <group position={[PIVOT[0], 0, PIVOT[1]]}>
          <group ref={refs.arms}>
            <group ref={refs.arm}>
              <mesh position-y={0.25} {...bind("arm")}><cylinderGeometry args={[0.26, 0.26, 0.78, 40]} /><meshStandardMaterial {...look("arm")} /></mesh>
              <mesh position-y={0.66}><cylinderGeometry args={[0.1, 0.1, 0.06, 24]} /><meshStandardMaterial color="#2b3a3b" metalness={0.8} roughness={0.3} /></mesh>
              <mesh geometry={geo.arms} {...bind("arm")}><meshStandardMaterial {...look("arm")} /></mesh>
              <mesh geometry={geo.springs} {...bind("heads")}><meshStandardMaterial {...look("heads", { color: selected === "heads" ? "#e8d3a0" : selected ? "#46595a" : "#d9c79a" })} /></mesh>
              <mesh geometry={geo.heads} {...bind("heads")}><meshStandardMaterial {...look("heads", { metalness: 0.4 })} /></mesh>
              <mesh geometry={geo.coil} {...bind("actuator")}><meshStandardMaterial {...look("actuator")} /></mesh>
              {working && <HeadGlow drive={drive} />}
            </group>
          </group>
          <mesh ref={refs.magnets} geometry={geo.magnets} {...bind("actuator")}><meshStandardMaterial {...look("actuator", { color: selected && selected !== "actuator" ? "#46595a" : "#87959a" })} /></mesh>
        </group>

        <group ref={refs.board}>
          <RoundedBox args={[5.0, 0.07, 3.5]} radius={0.03} {...bind("board")}><meshStandardMaterial {...look("board", { metalness: 0, roughness: 0.8, envMapIntensity: 0.25 })} /></RoundedBox>
          <mesh geometry={geo.chips} position-y={0.07}><meshStandardMaterial color="#16211f" roughness={0.5} metalness={0.2} /></mesh>
          <mesh position={[2.2, 0.06, -1.62]}><boxGeometry args={[0.9, 0.14, 0.3]} /><meshStandardMaterial color="#c79a3a" metalness={0.9} roughness={0.3} /></mesh>
        </group>
      </group>

      {!working && open && !spread && PARTS.filter((p) => (selected ? p.id === selected : p.id === hovered)).map((p) => <Tag key={p.id} at={p.at} strong={p.id === selected}>{p.name}</Tag>)}
      <mesh rotation-x={-Math.PI / 2} position-y={-1.9} receiveShadow>
        <circleGeometry args={[24, 48]} />
        <meshStandardMaterial color="#0b3b3a" roughness={0.9} envMapIntensity={0.2} />
      </mesh>
    </>
  );
}

function HeadGlow({ drive }) {
  const ref = useRef();
  useFrame(() => {
    const on = drive.phase === "transfer";
    ref.current.scale.setScalar(on ? 1 + 0.25 * Math.sin(performance.now() / 50) : 0.7);
    ref.current.material.opacity = on ? 0.95 : 0.55;
  });
  return (
    <mesh ref={ref} position={[ARM, TOP + 0.17, 0]} rotation-x={-Math.PI / 2}>
      <ringGeometry args={[0.07, 0.11, 32]} />
      <meshBasicMaterial color="#f2b441" transparent toneMapped={false} depthWrite={false} />
    </mesh>
  );
}
