import React, { useEffect, useMemo, useRef } from "react";
import { useFrame, useThree } from "@react-three/fiber";
import { Environment, Html, Lightformer, OrbitControls } from "@react-three/drei";
import * as THREE from "three";
import { prefersReducedMotion } from "../lib/quality";

/** Soft studio reflections, made in code so nothing is downloaded. */
export function Studio() {
  return (
    <Environment resolution={128} frames={1}>
      <Lightformer form="rect" intensity={4} position={[0, 6, 0]} rotation-x={Math.PI / 2} scale={[12, 6, 1]} color="#e8f7f4" />
      <Lightformer form="rect" intensity={5} position={[6, 3, 5]} scale={[4, 6, 1]} color="#fff0d2" />
      <Lightformer form="rect" intensity={3} position={[-7, 2, 3]} scale={[4, 6, 1]} color="#8fe0d6" />
      <Lightformer form="rect" intensity={2.4} position={[0, 3, -7]} scale={[14, 5, 1]} color="#cfeeea" />
    </Environment>
  );
}

/**
 * Glides to `view` ({ at, look }) when `viewKey` changes, then leaves the
 * camera to the student. Keeps the subject clear of the side panel and steps
 * back on narrow screens.
 */
export function Camera({ view, viewKey, width = 7, ...limits }) {
  const controls = useRef();
  const flight = useRef(null);
  const { camera, size, invalidate } = useThree();

  useEffect(() => {
    if (size.width >= 1024) camera.setViewOffset(size.width, size.height, 190, 0, size.width, size.height);
    else camera.clearViewOffset();
    const look = new THREE.Vector3(...view.look);
    const to = new THREE.Vector3(...view.at);
    // Step back until `width` scene units fit across the free part of the screen.
    const free = size.width >= 1024 ? size.width - 380 : size.width;
    const visible = 2 * to.distanceTo(look) * Math.tan((camera.fov * Math.PI) / 360) * (free / size.height);
    if (visible < width) to.sub(look).multiplyScalar(width / visible).add(look);
    const first = !flight.current;
    flight.current = { t: first || prefersReducedMotion() ? 1 : 0, from: camera.position.clone(), fromLook: controls.current.target.clone(), to, look, active: true };
    invalidate();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [viewKey, size.width, size.height, camera, invalidate, width]);

  useFrame((_, dt) => {
    const f = flight.current;
    if (!f?.active) return;
    f.t = Math.min(1, f.t + Math.min(dt, 0.05) / 0.9);
    const e = f.t * f.t * (3 - 2 * f.t);
    camera.position.lerpVectors(f.from, f.to, e);
    controls.current.target.lerpVectors(f.fromLook, f.look, e);
    controls.current.update();
    if (f.t >= 1) f.active = false;
    else invalidate();
  });

  return (
    <OrbitControls
      ref={controls} enablePan={false} maxPolarAngle={Math.PI * 0.52} minDistance={2} maxDistance={24}
      onStart={() => { if (flight.current) flight.current.active = false; }} {...limits}
    />
  );
}

export function Tag({ at, children, strong }) {
  return (
    <Html position={at} center zIndexRange={[6, 0]} style={{ pointerEvents: "none" }}>
      <span className={`pointer-events-none select-none whitespace-nowrap rounded-md px-1.5 py-0.5 text-xs font-medium ${strong ? "bg-marigold text-[#0b2b2a]" : "bg-abyss/75 text-mist"}`}>{children}</span>
    </Html>
  );
}

/** Bright beads running along light rays, to show which way the light goes. */
export function Pulses({ paths, colours, speed = 2.4, gap = 1.8, size = 0.03 }) {
  const ref = useRef();
  const lines = useMemo(
    () => paths.map((points) => {
      const lengths = [0];
      for (let i = 1; i < points.length; i++)
        lengths.push(lengths[i - 1] + Math.hypot(...points[i].map((c, k) => c - points[i - 1][k])));
      return { points, lengths, total: lengths[lengths.length - 1] };
    }),
    [paths]
  );
  const count = Math.min(240, lines.reduce((n, l) => n + Math.ceil(l.total / gap), 0));
  const clock = useRef(0);
  const m = useMemo(() => new THREE.Matrix4(), []);

  useEffect(() => {
    let i = 0;
    const c = new THREE.Color();
    lines.forEach((l, k) => {
      for (let j = 0; j < Math.ceil(l.total / gap) && i < count; j++) ref.current.setColorAt(i++, c.set(colours?.[k] || "#fff6d8"));
    });
    if (ref.current.instanceColor) ref.current.instanceColor.needsUpdate = true;
  }, [lines, colours, count, gap]);

  useFrame((_, dt) => {
    if (!prefersReducedMotion()) clock.current += Math.min(dt, 0.05) * speed;
    let i = 0;
    for (const l of lines)
      for (let j = 0; j < Math.ceil(l.total / gap) && i < count; j++, i++) {
        const s = (clock.current + j * gap) % (Math.ceil(l.total / gap) * gap);
        if (s > l.total) { ref.current.setMatrixAt(i, m.makeScale(0, 0, 0)); continue; }
        let k = 1;
        while (k < l.lengths.length - 1 && l.lengths[k] < s) k++;
        const t = (s - l.lengths[k - 1]) / (l.lengths[k] - l.lengths[k - 1] || 1);
        const a = l.points[k - 1], b = l.points[k];
        ref.current.setMatrixAt(i, m.makeTranslation(a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t, (a[2] || 0) + ((b[2] || 0) - (a[2] || 0)) * t));
      }
    ref.current.instanceMatrix.needsUpdate = true;
  });

  return (
    <instancedMesh key={count} ref={ref} args={[null, null, Math.max(1, count)]} frustumCulled={false}>
      <sphereGeometry args={[size, 10, 8]} />
      <meshBasicMaterial toneMapped={false} />
    </instancedMesh>
  );
}
