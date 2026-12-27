import React, { useMemo, useRef, useState } from "react";
import { useFrame } from "@react-three/fiber";
import { RoundedBox } from "@react-three/drei";
import { Send } from "lucide-react";
import * as THREE from "three";
import SimCanvas from "../ui/SimCanvas";
import LabPage, { Facts } from "../ui/LabPage";
import { Segmented } from "../ui/controls";
import { Tag } from "../ui/lab3d";
import { face, Heading, P, Pipe, Result, Stage, tap, useLive } from "../ui/kit";
import { LINKS, NODES, routes, split } from "../models/computing";

const COLOURS = ["#f2b441", "#58c7ba", "#ff8f7a", "#8fb8ff", "#c79bff", "#b8d957"];
const ROUTERS = Object.keys(NODES).filter((n) => n !== "S" && n !== "R");
const Y = 0.42, LEN = (a, b) => Math.hypot(NODES[a][0] - NODES[b][0], NODES[a][1] - NODES[b][1]);
const any = (list) => list[Math.floor(Math.random() * list.length)];

const fresh = (parts, mode) => ({ mode, on: false, t: 0, arrived: [], sorted: false, sortAt: 0, resent: 0, failed: false, circuit: null, packets: parts.map((text, i) => ({ i, text, state: "wait", sendAt: i * 0.55, leg: 0, k: 0, path: null })) });

/** Moves everything on by one frame. */
function advance(s, dt, broken) {
  if (!s.on) return;
  s.t += dt;
  if (s.mode === "circuit" && s.circuit?.some((n) => broken.includes(n))) { s.failed = true; s.on = false; return; }
  for (const p of s.packets) {
    if ((p.state === "wait" || p.state === "lost") && s.t >= p.sendAt) {
      const open = s.mode === "circuit" ? [s.circuit] : routes(broken);
      if (!open.length) { s.stuck = true; continue; }
      s.stuck = false;
      // Try not to follow the packet in front, as a router would when a line is busy.
      const last = s.packets[p.i - 1]?.path?.join();
      const other = open.filter((r) => r.join() !== last);
      Object.assign(p, { path: any(other.length ? other : open), leg: 0, k: 0, pause: 0, speed: 1.5 + (s.mode === "circuit" ? 0 : Math.random() * 0.9), state: "move" });
    }
    if (p.state !== "move") continue;
    if (p.pause > 0) { p.pause -= dt; continue; }
    const [a, b] = [p.path[p.leg], p.path[p.leg + 1]];
    if (broken.includes(b) || broken.includes(a)) { p.state = "lost"; p.sendAt = s.t + 1.6; s.resent++; continue; }
    p.k += (p.speed * dt) / LEN(a, b);
    if (p.k >= 1) {
      p.k = 0; p.leg++; p.pause = s.mode === "circuit" ? 0 : 0.18;
      if (p.leg === p.path.length - 1) { p.state = "there"; s.arrived.push(p.i); if (s.arrived.length === s.packets.length) s.sortAt = s.t + 1.2; }
    }
  }
  if (s.sortAt && s.t > s.sortAt) { s.sorted = true; s.on = s.t < s.sortAt + 1.5; }
}

function Packet({ sim, i }) {
  const g = useRef(), to = useMemo(() => new THREE.Vector3(), []);
  useFrame((_, dt) => {
    const s = sim.current, p = s.packets[i];
    if (!p) return;
    let glide = 6;
    if (p.state === "move") { const a = NODES[p.path[p.leg]], b = NODES[p.path[p.leg + 1]] ?? a; to.set(a[0] + (b[0] - a[0]) * p.k, Y + 0.12, a[1] + (b[1] - a[1]) * p.k); glide = 18; }
    else if (p.state === "there") { const slot = s.sorted ? i : s.arrived.indexOf(i); to.set(3.45 + (slot % 3) * 0.42, 0.22, 1.05 + Math.floor(slot / 3) * 0.42); }
    else to.set(-4.35 + (i % 3) * 0.42, 0.22, 1.05 + Math.floor(i / 3) * 0.42);
    g.current.visible = p.state !== "lost";
    if (p.state === "lost") { g.current.position.set(-3.7, Y, 0); return; }
    g.current.position.lerp(to, 1 - Math.exp(-Math.min(dt, 0.05) * glide));
  });
  const c = COLOURS[i % 6];
  return <group ref={g} position={[-4.35 + (i % 3) * 0.42, 0.22, 1.05 + Math.floor(i / 3) * 0.42]}><RoundedBox args={[0.34, 0.34, 0.34]} radius={0.05} castShadow><meshStandardMaterial color={c} roughness={0.35} /></RoundedBox><mesh position-z={0.172}><planeGeometry args={[0.27, 0.27]} /><meshBasicMaterial map={face(String(i + 1), c, "#0b2b2a")} toneMapped={false} /></mesh></group>;
}

function Computer({ x, name }) {
  return (
    <group position={[x, 0, 0]}>
      <RoundedBox args={[1, 0.08, 0.7]} radius={0.03} position={[0, 0.05, 0.1]} castShadow><meshStandardMaterial color="#8fa3a6" metalness={0.7} roughness={0.3} /></RoundedBox>
      <group position={[0, 0.42, -0.3]} rotation-x={-0.22}><RoundedBox args={[1, 0.68, 0.05]} radius={0.03} castShadow><meshStandardMaterial color="#8fa3a6" metalness={0.7} roughness={0.3} /></RoundedBox><mesh position-z={0.028}><planeGeometry args={[0.9, 0.57]} /><meshBasicMaterial color="#1c6a72" /></mesh></group>
      <Tag at={[0, 1.05, -0.2]}>{name}</Tag>
    </group>
  );
}

function Router({ id, broken, inCircuit, onTap }) {
  const light = useRef();
  useFrame(({ clock }) => { if (light.current) light.current.visible = broken || Math.sin(clock.elapsedTime * 7 + id.charCodeAt(0)) > -0.4; });
  return (
    <group position={[NODES[id][0], 0, NODES[id][1]]} {...tap(onTap)}>
      <RoundedBox args={[0.78, 0.2, 0.52]} radius={0.05} position-y={0.12} castShadow><meshStandardMaterial color={broken ? "#6a2f2c" : inCircuit ? "#2f6f6a" : "#24505a"} roughness={0.4} metalness={0.2} /></RoundedBox>
      {[-0.28, 0.28].map((x) => <mesh key={x} position={[x, 0.44, -0.2]}><cylinderGeometry args={[0.022, 0.022, 0.5, 10]} /><meshStandardMaterial color="#8fa3a6" /></mesh>)}
      <mesh ref={light} position={[0, 0.13, 0.265]}><boxGeometry args={[0.4, 0.05, 0.01]} /><meshBasicMaterial color={broken ? "#ff5a4d" : "#7dffb0"} toneMapped={false} /></mesh>
      <Tag at={[0, -0.12, 0.45]} strong={broken}>{broken ? "Broken" : `Router ${id}`}</Tag>
    </group>
  );
}

function Net({ sim, broken, toggle, circuit }) {
  const ref = useRef(broken); ref.current = broken;
  useFrame((_, dt) => advance(sim.current, Math.min(dt, 0.05), ref.current));
  const used = (l) => circuit?.some((n, k) => k && l.includes(n) && l.includes(circuit[k - 1]));
  return (
    <>
      {LINKS.map((l) => { const [a, b] = l, dead = broken.includes(a) || broken.includes(b); return <Pipe key={`${l}${dead}`} smooth={false} r={used(l) ? 0.05 : 0.028} points={[[NODES[a][0], 0.1, NODES[a][1]], [NODES[b][0], 0.1, NODES[b][1]]]}><meshStandardMaterial color={dead ? "#4a2f2e" : used(l) ? "#f2b441" : "#4f8f90"} roughness={0.5} /></Pipe>; })}
      <Computer x={-3.9} name="Sender" /><Computer x={3.9} name="Receiver" />
      {ROUTERS.map((id) => <Router key={id} id={id} broken={broken.includes(id)} inCircuit={circuit?.includes(id)} onTap={() => toggle(id)} />)}
      {sim.current.packets.map((p) => <Packet key={p.i} sim={sim} i={p.i} />)}
    </>
  );
}

export default function PacketSwitching() {
  const [mode, setMode] = useState("packet");
  const [text, setText] = useState("Meet me after class 4pm");
  const [broken, setBroken] = useState([]);
  const [open, setOpen] = useState(0);
  const [runId, setRunId] = useState(0);
  const parts = useMemo(() => split(text || " "), [text]);
  const sim = useRef(null);
  if (!sim.current) sim.current = fresh(parts, mode);
  const load = (p, m) => { sim.current = fresh(p, m); setRunId((n) => n + 1); };
  const live = useLive(() => { const s = sim.current; return { on: s.on, arrived: s.arrived.slice(), sorted: s.sorted, resent: s.resent, failed: s.failed, stuck: s.stuck && s.on, circuit: s.circuit }; });

  const send = () => {
    load(parts, mode);
    if (mode === "circuit") { const r = routes(broken); if (!r.length) { sim.current.failed = true; return; } sim.current.circuit = any(r); }
    sim.current.on = true;
  };
  const toggle = (id) => setBroken((b) => (b.includes(id) ? b.filter((x) => x !== id) : [...b, id]));
  const p = Math.min(open, parts.length - 1), all = live.arrived.length === parts.length;

  return (
    <LabPage
      syllabus="packets" title="Packet Switching" hint="Tap a router to break it or mend it, even while packets are moving."
      scene={
        <SimCanvas camera={{ position: [0, 6, 8], fov: 40 }}>
          <Stage view={{ at: [0, 6.4, 8.2], look: [0, 0, 0.25] }} viewKey="net" width={10.4} floor={0}>
            <Net key={runId} sim={sim} broken={broken} toggle={toggle} circuit={mode === "circuit" ? live.circuit : null} />
          </Stage>
        </SimCanvas>
      }
    >
      <Segmented label="Mode" options={[{ id: "packet", label: "Packets" }, { id: "circuit", label: "Circuit" }]} value={mode} onChange={(m) => { setMode(m); load(parts, m); }} />
      <label className="mt-4 block text-sm"><span className="text-haze">Message</span>
        <input value={text} maxLength={24} onChange={(e) => { setText(e.target.value); load(split(e.target.value || " "), mode); }} className="mt-1 h-11 w-full rounded-xl bg-black/30 px-3 text-base text-mist outline-none ring-1 ring-white/15 focus:ring-marigold" />
      </label>
      <button className="btn-primary mt-3 w-full" disabled={live.on} onClick={send}><Send className="h-4 w-4" /> {live.on ? "Sending…" : live.arrived.length || live.failed ? "Send again" : "Send"}</button>

      {live.failed && <Result tone="bad" title="The connection was lost">{broken.length ? "A router on the only path stopped working, so everything stops. A new path must be set up and the message sent again." : "No path could be set up."}</Result>}
      {live.stuck && <Result tone="bad" title="No route left">Every route is blocked. Mend a router and the packets carry on.</Result>}
      {all && live.sorted && <Result title="Message received">{text}</Result>}
      <div className="mt-3"><Facts rows={[["Packets", parts.length], ["Order they arrived", live.arrived.length ? live.arrived.map((x) => x + 1).join(", ") : live.on ? "None yet" : "Not sent yet"], ...(mode === "packet" ? [["Lost and sent again", live.resent]] : [["Path in use", live.circuit ? live.circuit.slice(1, -1).join(" → ") : "None yet"]])]} /></div>

      {mode === "packet" ? (
        <>
          <Heading>Inside a packet</Heading>
          <div className="mt-2 flex flex-wrap gap-1.5">{parts.map((_, i) => <button key={i} aria-label={`Packet ${i + 1}`} aria-pressed={p === i} onClick={() => setOpen(i)} style={{ background: COLOURS[i % 6] }} className={`h-9 w-9 rounded-lg text-sm font-semibold text-deep ${p === i ? "ring-2 ring-mist" : "opacity-60 hover:opacity-100"}`}>{i + 1}</button>)}</div>
          <dl className="mt-3 space-y-1.5 text-sm">
            {[["Header", `From 192.168.1.10, to 203.0.113.25, packet ${p + 1} of ${parts.length}`], ["Payload", `“${parts[p]}”`], ["Trailer", "Marks the end, with a check for errors"]].map(([k, v]) => <div key={k} className="rounded-lg bg-black/25 px-3 py-2"><dt className="font-semibold text-marigold">{k}</dt><dd className="mt-0.5 leading-relaxed">{v}</dd></div>)}
          </dl>
          <P>The message is split into packets. Each router picks the next step, so packets can take different routes and arrive out of order. The receiver uses the packet numbers to put them back, and asks again for any that are missing.</P>
          <P quiet>Good points: one broken router doesn't stop the message, and many people share the same lines. Weak points: packets can be delayed or lost, and there is extra work putting them in order.</P>
        </>
      ) : (
        <>
          <P>In <strong>circuit switching</strong> one path is set up first and kept only for this message. Everything follows it, so it arrives in order.</P>
          <P quiet>Good points: a steady speed and no reordering. Weak points: nobody else can use the path, even when it is silent, and one broken router ends the connection. Older telephone networks worked this way.</P>
        </>
      )}
    </LabPage>
  );
}
