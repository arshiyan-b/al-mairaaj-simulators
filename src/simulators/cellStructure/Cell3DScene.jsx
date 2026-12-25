import React, { useEffect, useMemo, useRef, useState } from "react";
import { useFrame, useThree } from "@react-three/fiber";
import { OrbitControls, Environment, Lightformer, Html } from "@react-three/drei";
import * as THREE from "three";
import SimCanvas from "../../ui/SimCanvas";
import { getQuality, prefersReducedMotion } from "../../lib/quality";
import { getOrganellesForCell } from "./data";
import * as G from "./geometry";

// Where each structure sits. The cell is cut open facing +Z, and the
// cytoplasm's surface is at about z = -0.5.
const LAYOUT = {
  animal: {
    nucleus: { at: [-0.75, 0.35, -0.12], r: 0.98 },
    mitochondria: [[1.75, 1.05, -0.3, 0.5], [1.95, -0.75, -0.3, -0.7], [-0.2, -1.85, -0.3, 0.12], [-0.05, 1.98, -0.3, -0.15]],
    golgi: { at: [0.98, -0.95, -0.25], turn: -0.75, size: 0.92 },
    smoothER: { at: [0.92, 0.42, -0.25], turn: 0.25, size: 0.9 },
    centriole: { at: [0.5, 1.38, -0.2] },
    lysosome: [[2.45, 0.2, -0.35, 0.17], [-1.55, -1.4, -0.33, 0.19], [0.75, -2.12, -0.35, 0.14], [-1.55, 1.7, -0.33, 0.15]],
    labels: {
      membrane: [3.1, 0.9, 0.1], cytoplasm: [1.6, 1.75, -0.4], ribosomes: [-2.1, -0.95, -0.4], roughER: [-2.25, 0.35, 0.1],
      nucleolus: [-0.5, 0.05, 1.1], nucleus: [-0.95, 1.2, 0.6],
    },
  },
  plant: {
    nucleus: { at: [-1.62, 0.92, -0.12], r: 0.76 },
    vacuole: { at: [0.62, -0.25, -0.32], size: [1.62, 1.28, 0.62] },
    mitochondria: [[-0.35, 1.95, -0.3, 0.1], [-2.45, -1.0, -0.3, 1.2], [1.2, -1.95, -0.3, 0.05]],
    chloroplast: [[0.95, 1.72, -0.28, -0.08], [2.15, 1.5, -0.28, -0.5], [2.6, 0.1, -0.28, 1.5], [2.3, -1.6, -0.28, 0.65], [-0.05, -1.95, -0.28, -0.05], [-1.6, -1.75, -0.28, -0.4]],
    golgi: { at: [-1.62, -0.75, -0.25], turn: 1.75, size: 0.72 },
    smoothER: { at: [-0.62, 1.32, -0.25], turn: -0.9, size: 0.5 },
    lysosome: [[1.55, 1.36, -0.35, 0.1], [-2.75, -0.3, -0.35, 0.12], [-0.85, -1.62, -0.35, 0.1]],
    labels: {
      wall: [3.4, 1.35, 0.15], membrane: [3.0, -0.75, 0.05], cytoplasm: [-1.0, -2.1, -0.4], ribosomes: [-2.5, -0.2, -0.4], roughER: [-2.6, 1.3, 0.15],
      nucleolus: [-1.42, 0.65, 0.9], nucleus: [-1.5, 1.6, 0.5],
    },
  },
};

const HOME = new THREE.Vector3(1.4, 1.6, 9.3);

// One material setup for every organelle: moulded, slightly glossy, and
// dimmed when something else is selected.
function Organelle({ id, geometry, scene, position, rotation, scale, children, ...material }) {
  const { selectedId, hoveredId, setHovered, onSelect } = scene;
  const active = selectedId === id;
  const hovered = hoveredId === id;
  const dimmed = selectedId && !active;
  return (
    <mesh
      geometry={geometry} position={position} rotation={rotation} scale={scale}
      castShadow receiveShadow
      onClick={(e) => { if (e.delta > 6) return; e.stopPropagation(); onSelect(id); }}
      onPointerOver={(e) => { e.stopPropagation(); setHovered(id); }}
      onPointerOut={() => setHovered((h) => (h === id ? null : h))}
    >
      <meshPhysicalMaterial
        vertexColors
        color={dimmed ? "#7d8f8f" : "#ffffff"}
        emissive={active ? "#ffb52e" : "#ffffff"}
        emissiveIntensity={active ? 0.07 : hovered ? 0.08 : 0}
        roughness={0.42} clearcoat={0.35} clearcoatRoughness={0.35}
        {...material}
      />
      {children}
    </mesh>
  );
}

function Ribosomes({ points, scene, color, id = "ribosomes", position, size = 0.034 }) {
  const ref = useRef();
  const { selectedId, hoveredId, setHovered, onSelect } = scene;
  const active = selectedId === id || (id !== "ribosomes" && selectedId === "ribosomes");
  useEffect(() => {
    const m = new THREE.Matrix4();
    points.forEach((p, i) => ref.current.setMatrixAt(i, m.makeTranslation(...p)));
    ref.current.instanceMatrix.needsUpdate = true;
    ref.current.computeBoundingSphere();
  }, [points]);
  return (
    <instancedMesh
      ref={ref} args={[null, null, points.length]} position={position}
      onClick={(e) => { if (e.delta > 6) return; e.stopPropagation(); onSelect(id); }}
      onPointerOver={(e) => { e.stopPropagation(); setHovered(id); }}
      onPointerOut={() => setHovered((h) => (h === id ? null : h))}
    >
      <sphereGeometry args={[size, 10, 8]} />
      <meshStandardMaterial
        color={selectedId && !active ? "#7a7668" : color} roughness={0.5}
        emissive="#ffb52e" emissiveIntensity={active ? 0.7 : hoveredId === id ? 0.25 : 0}
      />
    </instancedMesh>
  );
}

function useGeometry(factory, deps) {
  // eslint-disable-next-line react-hooks/exhaustive-deps
  const value = useMemo(factory, deps);
  useEffect(
    () => () => [value, ...Object.values(value || {})].forEach((g) => g?.isBufferGeometry && g.dispose()),
    [value]
  );
  return value;
}

// Free ribosomes, kept clear of the large organelles.
function scatter(cellType, layout) {
  const rand = G.random(cellType === "plant" ? 411 : 97);
  const blocks = [[...layout.nucleus.at.slice(0, 2), layout.nucleus.r + 0.05]];
  layout.mitochondria.forEach(([x, y]) => blocks.push([x, y, 0.45]));
  (layout.chloroplast || []).forEach(([x, y]) => blocks.push([x, y, 0.5]));
  const out = [];
  while (out.length < 170) {
    const x = (rand() * 2 - 1) * 3, y = (rand() * 2 - 1) * 2.5;
    const inside = cellType === "plant" ? Math.abs(x) < 2.75 && Math.abs(y) < 2.05 : (x / 2.75) ** 2 + (y / 2.45) ** 2 < 1;
    if (!inside || blocks.some(([bx, by, r]) => Math.hypot(x - bx, y - by) < r)) continue;
    if (layout.vacuole) {
      const { at, size } = layout.vacuole;
      if (Math.abs((x - at[0]) / size[0]) ** 2.7 + Math.abs((y - at[1]) / size[1]) ** 2.7 < 1.1) continue;
    }
    out.push([x, y, -0.46 + rand() * 0.05]);
  }
  return out;
}

function Label({ at, children, strong }) {
  return (
    <Html position={at} center zIndexRange={[6, 0]} style={{ pointerEvents: "none" }}>
      <span className={`pointer-events-none select-none whitespace-nowrap rounded-md px-2 py-1 text-xs font-medium ${strong ? "bg-marigold text-[#0b2b2a]" : "bg-abyss/80 text-mist"}`}>
        {children}
      </span>
    </Html>
  );
}

function CameraRig({ focus, resetKey }) {
  const controls = useRef();
  const { camera, size, invalidate } = useThree();
  const flight = useRef(null);
  const portrait = size.width / size.height;
  const fit = portrait < 1.15 ? Math.min(1.9, 1.15 / portrait) : 1;

  useEffect(() => {
    camera.position.copy(HOME).multiplyScalar(fit);
    controls.current?.target.set(0, 0, 0);
    flight.current = null;
    invalidate();
  }, [camera, fit, resetKey, invalidate]);

  useEffect(() => {
    const target = focus ? new THREE.Vector3(focus[0], focus[1], focus[2]).multiplyScalar(0.8) : new THREE.Vector3();
    const dir = camera.position.clone().sub(controls.current.target).normalize();
    if (dir.z < 0.5) dir.copy(HOME).normalize();
    flight.current = {
      t: 0, from: camera.position.clone(), fromTarget: controls.current.target.clone(), target,
      to: target.clone().addScaledVector(dir, (focus ? 5.4 : HOME.length()) * fit),
    };
    invalidate();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [focus && focus.join()]);

  useFrame((_, dt) => {
    const f = flight.current;
    if (!f) return;
    f.t = prefersReducedMotion() ? 1 : Math.min(1, f.t + Math.min(dt, 0.04) / 0.8);
    const e = 1 - (1 - f.t) ** 3;
    camera.position.lerpVectors(f.from, f.to, e);
    controls.current.target.lerpVectors(f.fromTarget, f.target, e);
    controls.current.update();
    if (f.t >= 1) flight.current = null;
    else invalidate();
  });

  return (
    <OrbitControls
      ref={controls} enablePan={false} minDistance={2.6} maxDistance={16 * fit}
      onStart={() => { flight.current = null; }}
    />
  );
}

function Scene({ cellType, level, selectedId, onSelect, showLabels, labelHover }) {
  const organelles = getOrganellesForCell(cellType, level);
  const byId = Object.fromEntries(organelles.map((o) => [o.id, o]));
  const layout = LAYOUT[cellType];
  const [hoveredId, setHovered] = useState(null);
  const invalidate = useThree((s) => s.invalidate);
  const scene = { selectedId, hoveredId, setHovered, onSelect };
  const plant = cellType === "plant";
  const { shadows } = getQuality();
  const color = (id) => byId[id]?.color;

  useEffect(() => {
    document.body.style.cursor = hoveredId ? "pointer" : "auto";
    return () => { document.body.style.cursor = "auto"; };
  }, [hoveredId]);
  useEffect(() => { invalidate(); });

  const body = useGeometry(() => (plant ? G.plantBody(byId.wall.color, byId.membrane.color) : G.animalBody(byId.membrane.color)), [plant]);
  const nucleus = useGeometry(() => G.nucleus(byId.nucleus.color, layout.nucleus.r), [plant]);
  const mito = useGeometry(() => G.mitochondrion(byId.mitochondria.color), []);
  const chloro = useGeometry(() => (plant ? G.chloroplast(byId.chloroplast.color) : null), [plant]);
  const vacuole = useGeometry(() => (plant ? G.vacuoleShape(layout.vacuole.size) : null), [plant]);
  const extended = level === "a-level";
  const rough = useGeometry(() => (extended ? G.roughERSheets(color("roughER"), layout.nucleus.r, plant ? 0.095 : 0.135) : null), [plant, extended]);
  const smooth = useGeometry(() => (extended ? G.smoothERTubes(color("smoothER")) : null), [extended]);
  const golgi = useGeometry(() => (extended ? G.golgiStack(color("golgi")) : null), [extended]);
  const centrioles = useGeometry(() => (extended && !plant ? G.centriolePair(color("centriole")) : null), [plant, extended]);
  const lyso = useGeometry(() => (extended ? G.lysosomes(color("lysosome"), layout.lysosome) : null), [plant, extended]);
  const free = useMemo(() => scatter(cellType, layout), [cellType, layout]);

  const anchor = (id) => {
    if (layout.labels[id]) return layout.labels[id];
    const v = layout[id];
    if (!v) return null;
    if (Array.isArray(v)) return [v[0][0], v[0][1], v[0][2] + 0.35];
    return [v.at[0], v.at[1], v.at[2] + 0.45];
  };

  return (
    <>
      <color attach="background" args={["#06302f"]} />
      <ambientLight intensity={0.35} />
      <directionalLight
        position={[4.5, 6, 8]} intensity={2.1} color="#fff4e2" castShadow={shadows}
        shadow-mapSize={[2048, 2048]} shadow-bias={-0.0004} shadow-normalBias={0.02} shadow-radius={5}
        shadow-camera-left={-4.5} shadow-camera-right={4.5} shadow-camera-top={4.5} shadow-camera-bottom={-4.5}
      />
      <directionalLight position={[-6, -2, 3]} intensity={0.55} color="#7fe3d6" />
      <Environment resolution={64} frames={1}>
        <Lightformer form="rect" intensity={2.4} position={[0, 6, 4]} scale={[8, 4, 1]} />
        <Lightformer form="rect" intensity={1.2} position={[-6, 0, 3]} scale={[4, 6, 1]} color="#8fe0d6" />
        <Lightformer form="rect" intensity={0.9} position={[0, 0, -7]} scale={[10, 8, 1]} color="#2a8f86" />
      </Environment>

      {/* Cell body */}
      {plant && <Organelle id="wall" geometry={body.wall} scene={scene} roughness={0.75} clearcoat={0} />}
      <Organelle id="membrane" geometry={body.membrane} scene={scene} side={THREE.DoubleSide} />
      <Organelle
        id="cytoplasm" geometry={body.cytoplasm} scene={scene} side={THREE.DoubleSide}
        vertexColors={false} color={selectedId && selectedId !== "cytoplasm" ? "#46686a" : plant ? "#a9cf9f" : "#8fc3d6"}
        roughness={0.5} clearcoat={0.6}
      />

      {/* Organelles */}
      <Organelle id="nucleus" geometry={nucleus} scene={scene} position={layout.nucleus.at} rotation={[0.1, 0.8, 0]} />
      {byId.nucleolus && (
        <mesh
          position={[layout.nucleus.at[0] + 0.24 * layout.nucleus.r, layout.nucleus.at[1] - 0.22 * layout.nucleus.r, layout.nucleus.at[2] + 0.72 * layout.nucleus.r]}
          castShadow
          onClick={(e) => { if (e.delta > 6) return; e.stopPropagation(); onSelect("nucleolus"); }}
          onPointerOver={(e) => { e.stopPropagation(); setHovered("nucleolus"); }}
          onPointerOut={() => setHovered((h) => (h === "nucleolus" ? null : h))}
        >
          <sphereGeometry args={[0.3 * layout.nucleus.r, 32, 24]} />
          <meshPhysicalMaterial
            color={selectedId && selectedId !== "nucleolus" ? "#8d8698" : "#e9d9ff"} roughness={0.6}
            emissive="#ffb52e" emissiveIntensity={selectedId === "nucleolus" ? 0.35 : hoveredId === "nucleolus" ? 0.12 : 0}
          />
        </mesh>
      )}
      {layout.mitochondria.map(([x, y, z, turn], i) => (
        <Organelle key={i} id="mitochondria" geometry={mito} scene={scene} position={[x, y, z]} rotation={[0, 0, turn]} scale={i % 2 ? 0.95 : 1.08} />
      ))}
      {plant && layout.chloroplast.map(([x, y, z, turn], i) => (
        <Organelle key={i} id="chloroplast" geometry={chloro} scene={scene} position={[x, y, z]} rotation={[0, 0, turn]} />
      ))}
      {plant && (
        <Organelle
          id="vacuole" geometry={vacuole} scene={scene} position={layout.vacuole.at} vertexColors={false}
          color={selectedId && selectedId !== "vacuole" ? "#5d8a8c" : "#8fdcea"} transparent opacity={0.72} roughness={0.12} clearcoat={1} clearcoatRoughness={0.08}
        />
      )}
      <Ribosomes points={free} scene={scene} color="#f0c878" />

      {/* A Level structures */}
      {rough && (
        <group position={[layout.nucleus.at[0], layout.nucleus.at[1], -0.3]}>
          <Organelle id="roughER" geometry={rough.geometry} scene={scene} />
          <Ribosomes points={rough.ribosomes} scene={scene} color="#ffe0a3" id="roughER" size={0.021} />
        </group>
      )}
      {smooth && <Organelle id="smoothER" geometry={smooth} scene={scene} position={layout.smoothER.at} rotation={[0, 0, layout.smoothER.turn]} scale={layout.smoothER.size} />}
      {golgi && <Organelle id="golgi" geometry={golgi} scene={scene} position={layout.golgi.at} rotation={[0, 0, layout.golgi.turn]} scale={layout.golgi.size} />}
      {centrioles && <Organelle id="centriole" geometry={centrioles} scene={scene} position={layout.centriole.at} />}
      {lyso && <Organelle id="lysosome" geometry={lyso} scene={scene} />}

      {organelles.map((o) => {
        const strong = o.id === selectedId && labelHover;
        if (!(showLabels || strong || (labelHover && o.id === hoveredId))) return null;
        const at = anchor(o.id);
        return at && <Label key={o.id} at={at} strong={strong}>{o.name}</Label>;
      })}

      <CameraRig focus={selectedId ? anchor(selectedId) : null} resetKey={cellType} />
    </>
  );
}

// `labelHover` is off while a student is being asked to find a structure,
// so the model never gives the answer away.
export default function Cell3DScene({ onSelect, ...props }) {
  return (
    <SimCanvas frameloop="demand" camera={{ position: HOME.toArray(), fov: 42 }} onPointerMissed={(e) => e.type === "click" && onSelect(null)}>
      <Scene onSelect={onSelect} {...props} />
    </SimCanvas>
  );
}
