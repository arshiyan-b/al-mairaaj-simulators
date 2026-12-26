import React, { useEffect, useMemo, useRef, useState } from "react";
import { useFrame } from "@react-three/fiber";
import { RoundedBox } from "@react-three/drei";
import * as THREE from "three";
import { Camera, Studio, Tag } from "../../ui/lab3d";
import { getQuality } from "../../lib/quality";
import { LETTERS, cables, place } from "./network";

const SENDER = ["#f2b441", "#58c7ba"];
const MARKS = {
  send: { text: "Sends", screen: "#f2b441" },
  got: { text: "Got it", screen: "#6fe08a" },
  ignore: { text: "Not for me", screen: "#3c5a63" },
  pass: { text: "Passes it on", screen: "#58c7ba" },
  garbled: { text: "Garbled", screen: "#e8604c" },
};

function curveOf(points) {
  const v = points.map((p) => new THREE.Vector3(...p));
  return v.length === 2 ? new THREE.LineCurve3(v[0], v[1]) : new THREE.QuadraticBezierCurve3(v[0], v[1].clone().multiplyScalar(2).sub(v[0].clone().add(v[2]).multiplyScalar(0.5)), v[2]);
}
const piece = (curve, from, to, r) => {
  const pts = Array.from({ length: 13 }, (_, i) => curve.getPointAt(from + ((to - from) * i) / 12));
  return new THREE.TubeGeometry(new THREE.CatmullRomCurve3(pts), 24, r, 10);
};

function Cable({ cable, broken, breaking, thin, onToggle }) {
  const [hover, setHover] = useState(false);
  const geo = useMemo(() => {
    const r = cable.trunk ? 0.075 : thin ? 0.022 : 0.036;
    const c = curveOf(cable.points);
    return { whole: piece(c, 0, 1, r), left: piece(c, 0, 0.42, r), right: piece(c, 0.58, 1, r), touch: piece(c, 0.12, 0.88, 0.17), ends: [c.getPointAt(0.42), c.getPointAt(0.58)], arrow: c.getPointAt(0.5), way: c.getTangentAt(0.5) };
  }, [cable, thin]);
  useEffect(() => () => [geo.whole, geo.left, geo.right, geo.touch].forEach((g) => g.dispose()), [geo]);
  const colour = broken ? "#e8604c" : hover ? "#ffe0a0" : cable.trunk ? "#8fb4b5" : "#7fa3a4";
  const material = <meshStandardMaterial color={colour} emissive={colour} emissiveIntensity={broken || hover ? 0.5 : 0.12} roughness={0.5} />;
  const turn = useMemo(() => new THREE.Quaternion().setFromUnitVectors(new THREE.Vector3(0, 1, 0), geo.way), [geo]);

  return (
    <group>
      {broken ? (
        <>
          <mesh geometry={geo.left}>{material}</mesh>
          <mesh geometry={geo.right}>{material}</mesh>
          {geo.ends.map((p, i) => <mesh key={i} position={p}><sphereGeometry args={[cable.trunk ? 0.11 : 0.07, 16, 12]} /><meshBasicMaterial color="#ff8f73" toneMapped={false} /></mesh>)}
        </>
      ) : <mesh geometry={geo.whole} castShadow>{material}</mesh>}
      {cable.id[0] === "r" && !broken && <mesh position={geo.arrow} quaternion={turn}><coneGeometry args={[0.1, 0.24, 20]} /><meshStandardMaterial color="#bcd6d5" emissive="#bcd6d5" emissiveIntensity={0.2} /></mesh>}
      {breaking && (
        <mesh
          geometry={geo.touch} visible={false}
          onClick={(e) => { if (e.delta > 6) return; e.stopPropagation(); onToggle(cable.id); }}
          onPointerOver={(e) => { e.stopPropagation(); setHover(true); document.body.style.cursor = "pointer"; }}
          onPointerOut={() => { setHover(false); document.body.style.cursor = "auto"; }}
        />
      )}
    </group>
  );
}

function Device({ at, letter, state, off, onClick, clickable, facing }) {
  const [hover, setHover] = useState(false);
  const mark = off ? null : MARKS[state];
  const screen = off ? "#0a1516" : mark ? mark.screen : "#1c7f86";
  return (
    <group
      position={at}
      onClick={(e) => { if (e.delta > 6 || !clickable) return; e.stopPropagation(); onClick(); }}
      onPointerOver={(e) => { if (!clickable) return; e.stopPropagation(); setHover(true); document.body.style.cursor = "pointer"; }}
      onPointerOut={() => { setHover(false); document.body.style.cursor = "auto"; }}
    >
      <group rotation-y={facing}>
        <RoundedBox args={[1.0, 0.07, 0.62]} radius={0.03} position={[0, 0.09, 0.1]} castShadow><meshStandardMaterial color={off ? "#4b5a5c" : hover ? "#f3f8f7" : "#c3d0d1"} metalness={0.55} roughness={0.35} /></RoundedBox>
        <mesh position={[0, 0.129, 0.04]} rotation-x={-Math.PI / 2}><planeGeometry args={[0.84, 0.3]} /><meshStandardMaterial color="#26383b" roughness={0.8} /></mesh>
        <group position={[0, 0.12, -0.2]} rotation-x={-0.28}>
          <RoundedBox args={[1.0, 0.68, 0.045]} radius={0.03} position-y={0.34} castShadow><meshStandardMaterial color={off ? "#4b5a5c" : hover ? "#f3f8f7" : "#c3d0d1"} metalness={0.55} roughness={0.35} /></RoundedBox>
          <mesh position={[0, 0.345, 0.026]}><planeGeometry args={[0.9, 0.57]} /><meshStandardMaterial color="#000" emissive={screen} emissiveIntensity={off ? 0.2 : mark ? 1.1 : 0.65} /></mesh>
        </group>
      </group>
      <Tag at={[0, 1.08, 0]} strong={state === "send" || state === "got"}>{letter}{off ? " is off" : mark ? `: ${mark.text}` : ""}</Tag>
    </group>
  );
}

function Switch({ off, clickable, onClick }) {
  const lights = useRef();
  useFrame(({ clock }) => lights.current.children.forEach((l, i) => { l.material.color.set(off ? "#223" : Math.sin(clock.elapsedTime * (5 + i) + i * 2) > -0.2 ? "#8dff9c" : "#1d5a3a"); }));
  return (
    <group
      onClick={(e) => { if (e.delta > 6 || !clickable) return; e.stopPropagation(); onClick(); }}
      onPointerOver={(e) => { if (clickable) { e.stopPropagation(); document.body.style.cursor = "pointer"; } }}
      onPointerOut={() => { document.body.style.cursor = "auto"; }}
    >
      <RoundedBox args={[1.25, 0.28, 0.72]} radius={0.05} position-y={0.16} castShadow><meshStandardMaterial color={off ? "#4b5a5c" : "#22434a"} metalness={0.5} roughness={0.4} /></RoundedBox>
      {Array.from({ length: 6 }, (_, i) => <mesh key={i} position={[-0.45 + i * 0.18, 0.11, 0.362]}><planeGeometry args={[0.12, 0.09]} /><meshBasicMaterial color="#071213" /></mesh>)}
      <group ref={lights}>{Array.from({ length: 6 }, (_, i) => <mesh key={i} position={[-0.45 + i * 0.18, 0.22, 0.366]}><planeGeometry args={[0.06, 0.03]} /><meshBasicMaterial toneMapped={false} /></mesh>)}</group>
      <Tag at={[0, 0.58, 0]}>{off ? "Switch is off" : "Switch"}</Tag>
    </group>
  );
}

/** Messages moving along the cables, played from a plan. */
function Traffic({ show, curves, onMark, onEnd }) {
  const packets = useRef(), burst = useRef();
  const run = useRef({ show: null, t: 0, next: 0, done: false });
  const POOL = 24;
  useFrame((_, dt) => {
    const r = run.current;
    if (r.show !== show) Object.assign(r, { show, t: 0, next: 0, done: !show, events: show ? [...show.events].sort((a, b) => a.t - b.t) : [] });
    packets.current.children.forEach((p) => { p.visible = false; });
    burst.current.visible = false;
    if (!show) return;
    r.t += Math.min(dt, 0.05);

    let i = 0;
    for (const h of show.hops) {
      const curve = curves[h.cable];
      // A message that hits a break stays there, turning red, for a moment.
      const stuck = h.stop < 1 && !show.crash && r.t >= h.t1 && r.t < h.t1 + 0.7;
      if (!curve || i >= POOL || r.t < h.t0 || (r.t >= h.t1 && !stuck)) continue;
      const part = h.stop * Math.min(1, (r.t - h.t0) / (h.t1 - h.t0));
      const p = packets.current.children[i++];
      p.visible = true;
      curve.getPointAt(h.back ? 1 - part : part, p.position);
      p.position.y += 0.14;
      p.rotation.y = r.t * 2.4;
      p.scale.setScalar(stuck ? 1 + 0.4 * Math.sin((r.t - h.t1) * 22) : 1);
      p.children.forEach((m) => m.material.color.set(stuck ? "#e8604c" : SENDER[h.who]));
    }
    while (r.next < r.events.length && r.events[r.next].t <= r.t) onMark(r.events[r.next++]);
    if (show.crash && r.t >= show.crash.t) {
      const age = r.t - show.crash.t;
      burst.current.visible = age < 1.6;
      burst.current.position.set(...show.crash.at);
      burst.current.scale.setScalar(0.4 + Math.min(age, 1) * 1.8);
      burst.current.children.forEach((m) => { m.material.opacity = Math.max(0, 0.75 - age * 0.47); });
    }
    if (!r.done && r.t >= show.end + (show.ok ? 0.1 : 0.6)) { r.done = true; onEnd(); }
  });
  return (
    <>
      <group ref={packets}>
        {Array.from({ length: POOL }, (_, i) => (
          <group key={i} visible={false}>
            <mesh><boxGeometry args={[0.24, 0.17, 0.24]} /><meshBasicMaterial toneMapped={false} /></mesh>
            <mesh><sphereGeometry args={[0.25, 16, 12]} /><meshBasicMaterial transparent opacity={0.2} depthWrite={false} blending={THREE.AdditiveBlending} toneMapped={false} /></mesh>
          </group>
        ))}
      </group>
      <group ref={burst} visible={false}>
        <mesh><sphereGeometry args={[0.45, 28, 18]} /><meshBasicMaterial color="#ff5a3c" transparent depthWrite={false} blending={THREE.AdditiveBlending} toneMapped={false} /></mesh>
        <mesh rotation-x={-Math.PI / 2} position-y={0.05}><ringGeometry args={[0.55, 0.68, 48]} /><meshBasicMaterial color="#ffb08f" transparent depthWrite={false} side={THREE.DoubleSide} toneMapped={false} /></mesh>
      </group>
    </>
  );
}

export default function Scene({ net, breaking, show, marks, onMark, onEnd, onDevice, onCable }) {
  const { kind, count, cut, off } = net;
  const list = useMemo(() => cables(kind, count), [kind, count]);
  const curves = useMemo(() => Object.fromEntries(list.map((c) => [c.id, curveOf(c.points)])), [list]);
  const { shadows } = getQuality();
  useEffect(() => () => { document.body.style.cursor = "auto"; }, []);

  return (
    <>
      <color attach="background" args={["#062627"]} />
      <fog attach="fog" args={["#062627", 12, 24]} />
      <ambientLight intensity={0.45} />
      <directionalLight
        position={[4, 9, 5]} intensity={1.7} color="#fff4e0" castShadow={shadows} shadow-mapSize={[2048, 2048]} shadow-bias={-0.0004} shadow-normalBias={0.02}
        shadow-camera-left={-6} shadow-camera-right={6} shadow-camera-top={6} shadow-camera-bottom={-6}
      />
      <Studio />
      <Camera view={{ at: [0, 6.9, 7.1], look: [0, 0.2, 0.15] }} viewKey={kind} width={kind === "bus" ? 9.8 : 8.6} />

      <mesh rotation-x={-Math.PI / 2} position-y={-0.02} receiveShadow><circleGeometry args={[26, 64]} /><meshStandardMaterial color="#0b3b3a" roughness={0.9} envMapIntensity={0.2} /></mesh>

      {list.map((c) => <Cable key={`${count}${c.id}`} cable={c} thin={kind === "mesh"} broken={cut.has(c.id)} breaking={breaking} onToggle={onCable} />)}
      {kind === "bus" && [-3.75, 3.75].map((x) => (
        <group key={x} position={[x, 0.06, 0]}>
          <mesh rotation-z={Math.PI / 2} castShadow><cylinderGeometry args={[0.15, 0.15, 0.26, 24]} /><meshStandardMaterial color="#d08a4a" metalness={0.8} roughness={0.35} /></mesh>
          <Tag at={[0, 0.34, 0]}>Terminator</Tag>
        </group>
      ))}
      {kind === "star" && <Switch off={off.has("switch")} clickable={breaking} onClick={() => onDevice("switch")} />}
      {Array.from({ length: count }, (_, i) => {
        const at = place(kind, count, i);
        return <Device key={`${kind}${count}${i}`} at={at} letter={LETTERS[i]} state={marks[i]} off={off.has(i)} clickable onClick={() => onDevice(i)} facing={-at[0] * 0.07} />;
      })}
      <Traffic show={show} curves={curves} onMark={onMark} onEnd={onEnd} />
    </>
  );
}
