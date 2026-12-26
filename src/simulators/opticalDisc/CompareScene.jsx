import React, { useEffect, useMemo, useRef } from "react";
import { useFrame } from "@react-three/fiber";
import * as THREE from "three";
import { Camera, Studio, Tag } from "../../ui/lab3d";
import { FORMATS, spotSize } from "./data";

const ACROSS = 9, DEEP = 6; // the patch shown, in µm: 1 scene unit = 1 µm

function layPits({ pitch, pit }) {
  let seed = 7;
  const rand = () => ((seed = (seed * 16807) % 2147483647) / 2147483647);
  const out = [];
  const rows = Math.floor(DEEP / 2 / pitch);
  for (let row = -rows; row <= rows; row++) {
    let x = -ACROSS / 2 - rand() * pit;
    while (x < ACROSS / 2) {
      const length = pit * (1 + Math.floor(rand() * rand() * 8) / 3);
      const from = Math.max(x, -ACROSS / 2), to = Math.min(x + length, ACROSS / 2);
      if (to - from > pit * 0.5) out.push([(from + to) / 2, row * pitch, to - from]);
      x += length + pit * (1 + Math.floor(rand() * rand() * 8) / 3);
    }
  }
  return out;
}

/** The same patch of disc surface for each format, all to the same scale. */
export default function CompareScene({ format }) {
  const f = FORMATS[format];
  const pits = useMemo(() => layPits(f), [f]);
  const bars = useRef(), ends = useRef(), light = useRef();
  const spot = spotSize(f);
  // A pit near the front left, away from the laser, to put a name on.
  const named = pits.filter(([x, z]) => z > DEEP / 4 && x < -1).sort((a, b) => b[2] - a[2])[0];
  const glow = useMemo(() => {
    const size = 128, data = new Uint8Array(size * size * 4);
    for (let i = 0; i < size * size; i++) {
      const x = ((i % size) / (size - 1)) * 2 - 1, y = (Math.floor(i / size) / (size - 1)) * 2 - 1;
      data.set([255, 255, 255, 255 * Math.exp(-3.2 * (x * x + y * y)) * (x * x + y * y < 1 ? 1 : 0)], i * 4);
    }
    const t = new THREE.DataTexture(data, size, size);
    t.needsUpdate = true;
    return t;
  }, []);
  useEffect(() => () => glow.dispose(), [glow]);

  useEffect(() => {
    const m = new THREE.Matrix4();
    pits.forEach(([x, z, length], i) => {
      const straight = Math.max(0.001, length - f.width);
      bars.current.setMatrixAt(i, m.makeScale(straight, 1, f.width).setPosition(x, 0, z));
      [-1, 1].forEach((side, k) => ends.current.setMatrixAt(i * 2 + k, m.makeScale(f.width, 1, f.width).setPosition(x + (side * straight) / 2, 0, z)));
    });
    bars.current.instanceMatrix.needsUpdate = ends.current.instanceMatrix.needsUpdate = true;
  }, [pits, f]);

  useFrame(({ clock }) => { light.current.position.x = Math.sin(clock.elapsedTime * 0.45) * 2.4; });

  return (
    <>
      <color attach="background" args={["#062627"]} />
      <ambientLight intensity={0.5} />
      <directionalLight position={[-5, 6, 3]} intensity={1.6} color="#fff4e0" />
      <Studio />
      <Camera view={{ at: [0, 7.2, 5.2], look: [0, 0, 0.45] }} viewKey="compare" width={11.6} />

      <mesh position-y={-0.16}><boxGeometry args={[ACROSS, 0.3, DEEP]} /><meshStandardMaterial color="#9fb0b4" metalness={0.85} roughness={0.36} /></mesh>
      <instancedMesh key={`b${format}`} ref={bars} args={[null, null, pits.length]} frustumCulled={false}><boxGeometry args={[1, 0.02, 1]} /><meshStandardMaterial color="#20363a" roughness={0.75} /></instancedMesh>
      <instancedMesh key={`e${format}`} ref={ends} args={[null, null, pits.length * 2]} frustumCulled={false}><cylinderGeometry args={[0.5, 0.5, 0.02, 18]} /><meshStandardMaterial color="#20363a" roughness={0.75} /></instancedMesh>

      <group ref={light}>
        <mesh rotation-x={-Math.PI / 2} position-y={0.03}><planeGeometry args={[spot * 1.5, spot * 1.5]} /><meshBasicMaterial map={glow} color={f.colour} transparent depthWrite={false} toneMapped={false} /></mesh>
        <mesh rotation-x={-Math.PI / 2} position-y={0.035}><ringGeometry args={[spot / 2 - 0.02, spot / 2 + 0.02, 64]} /><meshBasicMaterial color="#fff2c4" toneMapped={false} /></mesh>
        <mesh position-y={1.13}><cylinderGeometry args={[spot / 2 + 2.2 * Math.tan(Math.asin(f.na / 1.55)), spot / 2, 2.2, 48, 1, true]} /><meshBasicMaterial color={f.colour} transparent opacity={0.2} depthWrite={false} side={THREE.DoubleSide} toneMapped={false} /></mesh>
      </group>

      <Tag at={[named[0], 0.25, named[1]]}>Pit</Tag>
      <Tag at={[named[0] + named[2] / 2 + 0.55, 0.05, named[1] + f.pitch / 2]}>Land</Tag>

      {/* Scale bar */}
      <group position={[-ACROSS / 2 + 1.1, 0.02, DEEP / 2 + 0.35]}>
        <mesh><boxGeometry args={[1, 0.03, 0.05]} /><meshBasicMaterial color="#f2b441" toneMapped={false} /></mesh>
        {[-0.5, 0.5].map((x) => <mesh key={x} position-x={x}><boxGeometry args={[0.03, 0.03, 0.2]} /><meshBasicMaterial color="#f2b441" toneMapped={false} /></mesh>)}
      </group>
    </>
  );
}
