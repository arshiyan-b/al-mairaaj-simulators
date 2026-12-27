import React, { useMemo, useRef, useState } from "react";
import { useFrame } from "@react-three/fiber";
import { RoundedBox } from "@react-three/drei";
import * as THREE from "three";
import SimCanvas from "../ui/SimCanvas";
import LabPage, { Facts } from "../ui/LabPage";
import { Segmented, Slider } from "../ui/controls";
import { Tag } from "../ui/lab3d";
import { Graph, P, Pipe, Stage, useLive } from "../ui/kit";
import { generatorVolts, motorTorque } from "../models/physics";

const HALF = 1.05, LONG = 1.15; // half width and half length of the coil
const Z = new THREE.Vector3(0, 1, 0);

function Arrow({ innerRef, colour }) {
  return (
    <group ref={innerRef}>
      <mesh position-y={0.35}><cylinderGeometry args={[0.045, 0.045, 0.7, 14]} /><meshBasicMaterial color={colour} toneMapped={false} /></mesh>
      <mesh position-y={0.8}><coneGeometry args={[0.13, 0.28, 20]} /><meshBasicMaterial color={colour} toneMapped={false} /></mesh>
    </group>
  );
}

function Machine({ mode, amps, field, turns, rpm, split, sim }) {
  const coil = useRef(), left = useRef(), right = useRef(), lamp = useRef();
  const v = useMemo(() => new THREE.Vector3(), []);
  const loops = Array.from({ length: turns }, (_, i) => (i - (turns - 1) / 2) * 0.075);

  useFrame((_, dt) => {
    const s = sim.current, step = Math.min(dt, 0.04);
    if (mode === "motor") {
      const push = motorTorque(s.angle, amps, field, turns);
      s.spin += (push * 1.5 - s.spin * 0.9) * step;
      // A motor resting at the dead point needs a nudge, as a real one does.
      if (amps && Math.abs(s.spin) < 0.15 && Math.abs(Math.cos(s.angle)) < 0.08) s.spin += Math.sign(amps) * 0.4;
      s.volts = 0;
    } else {
      s.spin = (rpm / 60) * Math.PI * 2;
      s.volts = generatorVolts(s.angle, s.spin, field, turns, split);
    }
    s.angle += s.spin * step;
    s.t += step;
    s.trace.push([s.t, s.volts]);
    while (s.trace.length && s.trace[0][0] < s.t - 4) s.trace.shift();
    coil.current.rotation.z = s.angle;

    // Forces on the two long sides: always up on one side of the machine, down on the other.
    [[left, -1], [right, 1]].forEach(([ref, side]) => {
      const x = side * HALF * Math.cos(s.angle), y = side * HALF * Math.sin(s.angle);
      const size = mode === "motor" ? Math.min(1.3, (Math.abs(amps) * field * turns) / 12) : 0;
      ref.current.visible = size > 0.02;
      ref.current.position.set(x, y, 0.25);
      const up = Math.sign(amps) * (Math.sign(x) || 1) > 0;
      ref.current.quaternion.setFromUnitVectors(Z, v.set(0, up ? 1 : -1, 0));
      ref.current.scale.setScalar(size || 0.001);
    });
    if (lamp.current) lamp.current.material.emissiveIntensity = Math.min(3, Math.abs(s.volts) * 0.35);
  });

  const wire = <meshStandardMaterial color="#d9813f" metalness={0.75} roughness={0.3} />;
  const ringZ = 1.95;
  return (
    <>
      {[[-1, "#d9534a", "N"], [1, "#3f86c9", "S"]].map(([side, colour, name]) => (
        <group key={name} position={[side * 2.15, 0, 0]}>
          <RoundedBox args={[1.1, 1.9, 2.3]} radius={0.08} castShadow><meshStandardMaterial color={colour} roughness={0.45} emissive={colour} emissiveIntensity={field * 0.05} /></RoundedBox>
          <Tag at={[0, 1.25, 0]}>{name === "N" ? "North pole" : "South pole"}</Tag>
        </group>
      ))}
      {Array.from({ length: field * 2 + 1 }, (_, i) => {
        const y = (i - field) * (1.3 / field / 1.6);
        return <group key={i} position={[0, y, -0.2]}><mesh rotation-z={Math.PI / 2}><cylinderGeometry args={[0.012, 0.012, 3.2, 8]} /><meshBasicMaterial color="#eaf3f1" transparent opacity={0.35} /></mesh><mesh position-x={0.2} rotation-z={-Math.PI / 2}><coneGeometry args={[0.05, 0.14, 12]} /><meshBasicMaterial color="#eaf3f1" transparent opacity={0.6} /></mesh></group>;
      })}
      <group ref={coil}>
        <mesh rotation-x={Math.PI / 2} position-z={0.35}><cylinderGeometry args={[0.05, 0.05, 4.4, 18]} /><meshStandardMaterial color="#b9c6c8" metalness={0.9} roughness={0.25} /></mesh>
        {loops.map((o) => <Pipe key={o} smooth={false} r={0.035} points={[[-0.12, o, 1.85], [-0.12, o, LONG], [-HALF, o, LONG], [-HALF, o, -LONG], [HALF, o, -LONG], [HALF, o, LONG], [0.12, o, LONG], [0.12, o, 1.85]]} castShadow>{wire}</Pipe>)}
        {split ? (
          [0, Math.PI].map((a) => <mesh key={a} position-z={ringZ} rotation-x={Math.PI / 2} rotation-y={0}><cylinderGeometry args={[0.24, 0.24, 0.4, 28, 1, true, a + Math.PI / 2 + 0.16, Math.PI - 0.32]} /><meshStandardMaterial color="#e0a24f" metalness={0.85} roughness={0.25} side={THREE.DoubleSide} /></mesh>)
        ) : [ringZ - 0.16, ringZ + 0.2].map((z) => <mesh key={z} position-z={z} rotation-x={Math.PI / 2}><cylinderGeometry args={[0.24, 0.24, 0.15, 32]} /><meshStandardMaterial color="#e0a24f" metalness={0.85} roughness={0.25} /></mesh>)}
      </group>
      <Arrow innerRef={left} colour="#8dff9c" /><Arrow innerRef={right} colour="#8dff9c" />
      {[-1, 1].map((side) => {
        const z = split ? ringZ : side < 0 ? ringZ - 0.16 : ringZ + 0.2;
        return (
          <group key={side}>
            <mesh position={[side * 0.33, 0, z]}><boxGeometry args={[0.18, 0.2, 0.16]} /><meshStandardMaterial color="#22343a" roughness={0.6} /></mesh>
            <Pipe smooth={false} r={0.03} points={[[side * 0.4, 0, z], [side * 0.8, 0, z], [side * 0.8, -1.05, z], [side * 0.4, -1.05, 2.7]]}>{wire}</Pipe>
          </group>
        );
      })}
      <Tag at={[0, 0.5, ringZ]}>{split ? "Split ring and brushes" : "Slip rings and brushes"}</Tag>
      <group position={[0, -1.05, 2.7]}>
        {mode === "motor" ? (
          <mesh rotation-z={Math.PI / 2}><cylinderGeometry args={[0.2, 0.2, 0.8, 28]} /><meshStandardMaterial color="#1d2c30" /></mesh>
        ) : <mesh ref={lamp} position-y={0.12}><sphereGeometry args={[0.26, 28, 20]} /><meshStandardMaterial color="#fff2cf" emissive="#ffc24d" transparent opacity={0.85} /></mesh>}
        <Tag at={[0, -0.42, 0]}>{mode === "motor" ? "Battery" : "Lamp"}</Tag>
      </group>
    </>
  );
}

export default function MotorGenerator() {
  const [mode, setMode] = useState("motor");
  const [amps, setAmps] = useState(2);
  const [field, setField] = useState(2);
  const [turns, setTurns] = useState(3);
  const [rpm, setRpm] = useState(40);
  const [ring, setRing] = useState("slip");
  const sim = useRef({ angle: 0.4, spin: 0, volts: 0, t: 0, trace: [] });
  const live = useLive(() => ({ rpm: Math.round((Math.abs(sim.current.spin) * 60) / (2 * Math.PI)), way: Math.sign(sim.current.spin), volts: sim.current.volts, t: sim.current.t, trace: [...sim.current.trace] }));
  const split = mode === "motor" || ring === "split";

  return (
    <LabPage
      syllabus="motor" title="Motor and Generator" hint="Drag to look around the coil."
      scene={
        <SimCanvas camera={{ position: [3.5, 3, 6], fov: 40 }}>
          <Stage view={{ at: [3.6, 3.1, 6.6], look: [0, -0.1, 0.5] }} viewKey="machine" width={6.8} floor={-1.6}>
            <Machine {...{ mode, amps, field, turns, rpm, split, sim }} />
          </Stage>
        </SimCanvas>
      }
    >
      <Segmented label="Machine" options={[{ id: "motor", label: "Motor" }, { id: "generator", label: "Generator" }]} value={mode} onChange={(m) => { setMode(m); sim.current.trace = []; }} />
      <div className="mt-4 space-y-4">
        {mode === "motor"
          ? <Slider label="Current" display={`${amps} A${amps < 0 ? " (reversed)" : ""}`} min={-5} max={5} step={1} value={amps} onChange={setAmps} />
          : <Slider label="Turning speed" display={`${rpm} rpm`} min={0} max={90} step={5} value={rpm} onChange={setRpm} />}
        <Slider label="Magnet strength" display={["Weak", "Medium", "Strong"][field - 1]} min={1} max={3} step={1} value={field} onChange={setField} />
        <Slider label="Turns on the coil" display={turns} min={1} max={5} step={1} value={turns} onChange={setTurns} />
      </div>

      {mode === "motor" ? (
        <>
          <div className="mt-3"><Facts rows={[["The coil turns at", `${live.rpm} rpm`], ["Direction", live.rpm < 1 ? "Not turning" : live.way > 0 ? "Anticlockwise" : "Clockwise"]]} /></div>
          <P>A current in a magnetic field feels a force. The current runs opposite ways in the two sides of the coil, so one side is pushed up and the other down (green arrows). Together they turn it.</P>
          <P>The <strong>split ring</strong> swaps the current every half turn. Without it, the forces would pull the coil back and it would stop.</P>
          <P quiet>More current, a stronger magnet or more turns gives a bigger turning effect. Reversing the current reverses the direction.</P>
        </>
      ) : (
        <>
          <Segmented label="Rings" options={[{ id: "slip", label: "a.c. (slip rings)" }, { id: "split", label: "d.c. (split ring)" }]} value={ring} onChange={(r) => { setRing(r); sim.current.trace = []; }} className="mt-4" />
          <Graph lines={[{ points: live.trace }]} x={{ min: live.t - 4, max: live.t, label: "Time" }} y={{ min: -14, max: 14, label: "Voltage" }} />
          <div className="mt-2"><Facts rows={[["Voltage now", `${live.volts.toFixed(1)} V`]]} /></div>
          <P>Turning the coil makes its sides cut through the magnetic field, which induces a voltage. It is largest when the coil is flat, because the sides then cut straight across the field. It is zero when the coil is upright.</P>
          <P>{ring === "slip" ? "Slip rings keep each side joined to the same wire, so the voltage swaps direction every half turn. This is alternating current." : "A split ring swaps the connections every half turn, so the voltage always points the same way. It is direct, but not steady."}</P>
          <P quiet>Turning faster, a stronger magnet or more turns gives a larger voltage.</P>
        </>
      )}
    </LabPage>
  );
}
