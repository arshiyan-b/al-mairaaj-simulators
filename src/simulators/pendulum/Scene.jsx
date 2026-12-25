import React, { useEffect, useMemo, useRef } from "react";
import { useFrame, useThree } from "@react-three/fiber";
import { OrbitControls, Environment, Lightformer, Html } from "@react-three/drei";
import * as THREE from "three";
import { STEP, step, release } from "./physics";

const PIVOT_Y = 3.15;
const BOB = 0.17;
const TRAIL = 90;

// Floor and light colours change with the world you pick.
export const WORLDS = {
  Moon: { gravity: 1.6, floor: "#77787c", light: "#eef2ff" },
  Mars: { gravity: 3.7, floor: "#a8573a", light: "#ffd9c2" },
  Earth: { gravity: 9.8, floor: "#2a7a73", light: "#fff4e0" },
  Jupiter: { gravity: 24.8, floor: "#b08a62", light: "#ffe6c4" },
};

function Protractor({ length }) {
  const geometry = useMemo(() => {
    const pts = [];
    const r = length + BOB + 0.1;
    for (let d = -80; d <= 80; d += 2) {
      const a = (d * Math.PI) / 180, b = ((d + 2) * Math.PI) / 180;
      if (d < 80) pts.push(Math.sin(a) * r, -Math.cos(a) * r, 0, Math.sin(b) * r, -Math.cos(b) * r, 0);
      if (d % 10 === 0) {
        const r2 = r + (d % 30 === 0 ? 0.13 : 0.06);
        pts.push(Math.sin(a) * r, -Math.cos(a) * r, 0, Math.sin(a) * r2, -Math.cos(a) * r2, 0);
      }
    }
    return new THREE.BufferGeometry().setAttribute("position", new THREE.Float32BufferAttribute(pts, 3));
  }, [length]);
  useEffect(() => () => geometry.dispose(), [geometry]);

  return (
    <group position={[0, PIVOT_Y, -0.12]}>
      <lineSegments geometry={geometry}>
        <lineBasicMaterial color="#a9c6c2" transparent opacity={0.6} />
      </lineSegments>
      {[-60, -30, 0, 30, 60].map((d) => {
        const a = (d * Math.PI) / 180, r = length + BOB + 0.36;
        return (
          <Html key={d} center position={[Math.sin(a) * r, -Math.cos(a) * r, 0]} zIndexRange={[4, 0]} style={{ pointerEvents: "none" }}>
            <span className="scene-label !text-[11px] opacity-70">{Math.abs(d)}°</span>
          </Html>
        );
      })}
    </group>
  );
}

function Stand() {
  const steel = <meshStandardMaterial color="#c9d6d6" metalness={0.95} roughness={0.24} />;
  return (
    <group>
      <mesh position={[0, PIVOT_Y + 0.06, -0.45]} rotation-x={Math.PI / 2} castShadow>
        <cylinderGeometry args={[0.045, 0.045, 1.05, 20]} />{steel}
      </mesh>
      <mesh position={[0, PIVOT_Y / 2 + 0.1, -0.95]} castShadow>
        <cylinderGeometry args={[0.055, 0.055, PIVOT_Y + 0.2, 24]} />{steel}
      </mesh>
      <mesh position={[0, PIVOT_Y + 0.2, -0.95]}><sphereGeometry args={[0.075, 20, 20]} />{steel}</mesh>
      <mesh position={[0, 0.05, -0.95]} castShadow receiveShadow>
        <cylinderGeometry args={[0.6, 0.68, 0.1, 48]} />
        <meshStandardMaterial color="#143f3e" metalness={0.4} roughness={0.4} />
      </mesh>
      <mesh position={[0, PIVOT_Y, 0]} rotation-x={Math.PI / 2} castShadow>
        <cylinderGeometry args={[0.07, 0.07, 0.12, 24]} />
        <meshStandardMaterial color="#f2b441" metalness={0.9} roughness={0.25} />
      </mesh>
    </group>
  );
}

export default function Scene({ sim, settings, running, world, onGrab, onRelease }) {
  const { length, gravity, drag } = settings;
  const arm = useRef();
  const bob = useRef();
  const acc = useRef(0);
  const grabbing = useRef(false);
  const { camera, size, invalidate } = useThree();
  const look = WORLDS[world] || WORLDS.Earth;

  // Ribbon that follows the bob, fading out behind it.
  const trail = useMemo(() => {
    const g = new THREE.BufferGeometry();
    g.setAttribute("position", new THREE.BufferAttribute(new Float32Array(TRAIL * 6), 3));
    const fade = new Float32Array(TRAIL * 2);
    const index = [];
    for (let i = 0; i < TRAIL; i++) {
      fade[i * 2] = fade[i * 2 + 1] = 1 - i / (TRAIL - 1);
      if (i < TRAIL - 1) index.push(i * 2, i * 2 + 1, i * 2 + 2, i * 2 + 1, i * 2 + 3, i * 2 + 2);
    }
    g.setAttribute("fade", new THREE.BufferAttribute(fade, 1));
    g.setIndex(index);
    return { geometry: g, angles: [] };
  }, []);

  useEffect(() => {
    // Fit the whole swing on both wide and tall screens, clear of the panel.
    const portrait = size.width < size.height;
    camera.position.set(portrait ? 1.2 : 2.1, 2.5, portrait ? 9.6 : 7.2);
    if (size.width >= 1024) camera.setViewOffset(size.width, size.height, 175, 0, size.width, size.height);
    else camera.clearViewOffset();
  }, [camera, size]);

  useEffect(() => { invalidate(); });

  useFrame((_, dt) => {
    if (running && !grabbing.current) {
      acc.current += Math.min(dt, 0.1);
      while (acc.current >= STEP) {
        step(sim, settings);
        acc.current -= STEP;
        trail.sub = (trail.sub || 0) + 1;
        if (trail.sub % 3 === 0) {
          trail.angles.unshift(sim.theta);
          if (trail.angles.length > TRAIL) trail.angles.pop();
        }
      }
    }
    if (sim.time === 0) trail.angles.length = 0;

    arm.current.rotation.z = sim.theta;
    const p = trail.geometry.attributes.position;
    for (let i = 0; i < TRAIL; i++) {
      const th = trail.angles[Math.min(i, trail.angles.length - 1)] ?? sim.theta;
      const w = 0.055 * (1 - i / TRAIL);
      const s = Math.sin(th), c = -Math.cos(th);
      p.setXYZ(i * 2, s * (length - w), c * (length - w), 0);
      p.setXYZ(i * 2 + 1, s * (length + w), c * (length + w), 0);
    }
    p.needsUpdate = true;
  });

  // Drag the bob to set the release angle.
  const drag3d = useMemo(() => {
    const plane = new THREE.Plane(new THREE.Vector3(0, 0, 1), 0);
    const hit = new THREE.Vector3();
    return (e) => {
      if (!e.ray.intersectPlane(plane, hit)) return null;
      const a = Math.atan2(hit.x, PIVOT_Y - hit.y);
      return THREE.MathUtils.clamp(a, -1.4, 1.4);
    };
  }, []);

  return (
    <>
      <color attach="background" args={["#062627"]} />
      <fog attach="fog" args={["#062627", 7, 15]} />
      <ambientLight intensity={0.25} />
      <spotLight
        position={[3.2, 7, 4.2]} angle={0.55} penumbra={0.9} intensity={330} color={look.light}
        castShadow shadow-mapSize={[1024, 1024]} shadow-bias={-0.0004} shadow-radius={6}
      />
      <Environment resolution={128} frames={1}>
        <Lightformer form="rect" intensity={5} position={[0, 6, -3]} rotation-x={Math.PI / 2} scale={[12, 6, 1]} color="#dff5f1" />
        <Lightformer form="rect" intensity={9} position={[6, 3, 5]} scale={[4, 7, 1]} color="#fff0d2" />
        <Lightformer form="rect" intensity={5} position={[-7, 2, 4]} scale={[5, 6, 1]} color="#8fe0d6" />
      </Environment>

      <mesh rotation-x={-Math.PI / 2} receiveShadow>
        <circleGeometry args={[24, 64]} />
        <meshStandardMaterial color={look.floor} roughness={0.55} metalness={0.05} envMapIntensity={0.25} />
      </mesh>

      <Stand />
      <Protractor length={length} />

      <mesh geometry={trail.geometry} position={[0, PIVOT_Y, -0.03]} frustumCulled={false}>
        <shaderMaterial
          transparent depthWrite={false} side={THREE.DoubleSide} blending={THREE.AdditiveBlending}
          vertexShader="attribute float fade; varying float vF; void main() { vF = fade; gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0); }"
          fragmentShader="varying float vF; void main() { gl_FragColor = vec4(1.0, 0.72, 0.26, vF * vF * 0.75); }"
        />
      </mesh>

      <group position={[0, PIVOT_Y, 0]} ref={arm}>
        <mesh position={[0, -length / 2, 0]} castShadow>
          <cylinderGeometry args={[0.011, 0.011, length, 8]} />
          <meshStandardMaterial color="#f3efe2" roughness={0.7} />
        </mesh>
        <group position={[0, -length, 0]}>
          <mesh ref={bob} castShadow>
            <sphereGeometry args={[BOB, 48, 48]} />
            <meshStandardMaterial color="#f0b04a" metalness={0.92} roughness={0.27} />
          </mesh>
          <mesh position={[0, BOB + 0.015, 0]}>
            <cylinderGeometry args={[0.03, 0.05, 0.07, 16]} />
            <meshStandardMaterial color="#c9d6d6" metalness={0.95} roughness={0.25} />
          </mesh>
          <mesh
            onPointerDown={(e) => {
              e.stopPropagation();
              e.target.setPointerCapture(e.pointerId);
              grabbing.current = true;
              onGrab();
            }}
            onPointerMove={(e) => {
              if (!grabbing.current) return;
              const a = drag3d(e);
              if (a !== null) { release(sim, a, settings); invalidate(); }
            }}
            onPointerUp={(e) => {
              if (!grabbing.current) return;
              e.target.releasePointerCapture(e.pointerId);
              grabbing.current = false;
              onRelease(sim.theta);
            }}
            onPointerOver={() => { document.body.style.cursor = "grab"; }}
            onPointerOut={() => { document.body.style.cursor = "auto"; }}
          >
            <sphereGeometry args={[BOB * 2.2, 12, 12]} />
            <meshBasicMaterial transparent opacity={0} depthWrite={false} />
          </mesh>
        </group>
      </group>

      <Controls />
    </>
  );
}

function Controls() {
  return (
    <OrbitControls
      makeDefault enablePan={false} target={[0, 1.75, 0]} minDistance={4} maxDistance={12}
      minPolarAngle={0.9} maxPolarAngle={Math.PI / 2 - 0.03} minAzimuthAngle={-1} maxAzimuthAngle={1}
    />
  );
}
