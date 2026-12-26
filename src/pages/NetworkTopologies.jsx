import React, { useMemo, useState } from "react";
import { Check, Minus, RotateCcw, Send, Users } from "lucide-react";
import SimCanvas from "../ui/SimCanvas";
import LabPage, { Facts } from "../ui/LabPage";
import { Segmented, Slider } from "../ui/controls";
import Scene from "../simulators/topology/Scene";
import { LETTERS, cableCount, plan, working } from "../simulators/topology/network";
import { INFO, KINDS, REASONS, TOGETHER } from "../simulators/topology/data";

const MODES = [{ id: "send", label: "Send" }, { id: "break", label: "Break it" }, { id: "compare", label: "Compare" }];
const name = (kind) => KINDS.find((k) => k.id === kind).label;
const toggled = (set, id) => { const next = new Set(set); next.has(id) ? next.delete(id) : next.add(id); return next; };

export default function NetworkTopologies() {
  const [mode, setMode] = useState("send");
  const [kind, setKind] = useState("star");
  const [count, setCount] = useState(6);
  const [cut, setCut] = useState(() => new Set());
  const [off, setOff] = useState(() => new Set());
  const [from, setFrom] = useState(0);
  const [to, setTo] = useState(3);
  const [show, setShow] = useState(null);
  const [marks, setMarks] = useState({});
  const [result, setResult] = useState(null);

  const net = useMemo(() => ({ kind, count, cut, off }), [kind, count, cut, off]);
  const pairs = useMemo(() => working(net), [net]);
  const broken = cut.size + off.size > 0;
  const busy = !!show && !result;

  const clear = () => { setShow(null); setMarks({}); setResult(null); };
  const repair = () => { setCut(new Set()); setOff(new Set()); clear(); };
  const change = (nextKind, nextCount) => {
    setKind(nextKind);
    setCount(nextCount);
    if (from >= nextCount) setFrom(0);
    if (to >= nextCount) setTo(from === nextCount - 1 ? 0 : nextCount - 1);
    repair();
  };
  const play = (sends) => {
    setMarks({});
    setResult(null);
    setShow({ ...plan(net, sends), sends });
  };
  const second = () => {
    const [a, b] = Array.from({ length: count }, (_, i) => i).filter((i) => i !== from && i !== to).reverse();
    return { from: a, to: b };
  };
  const pick = (side, i) => {
    clear();
    if (side === "from") { if (i === to) setTo(from); setFrom(i); }
    else { if (i === from) setFrom(to); setTo(i); }
  };
  const onDevice = (i) => {
    if (mode === "break") { clear(); setOff((s) => toggled(s, i)); }
    else if (i !== from) pick("to", i);
  };
  const letters = Array.from({ length: count }, (_, i) => i);

  return (
    <LabPage
      syllabus="topology"
      title="Network Topologies"
      hint={{ send: "Tap a device to choose who gets the message.", break: "Tap a cable or a device to break it. Tap again to repair it.", compare: "" }[mode]}
      scene={
        <SimCanvas camera={{ position: [0, 6.9, 7.1], fov: 40 }}>
          <Scene
            key={`${kind}${count}`} net={net} breaking={mode === "break"} show={show} marks={marks}
            onMark={({ device, mark }) => setMarks((m) => ({ ...m, [device]: mark }))}
            onEnd={() => setResult(show)} onDevice={onDevice} onCable={(id) => { clear(); setCut((s) => toggled(s, id)); }}
          />
        </SimCanvas>
      }
    >
      <Segmented label="Topology" options={KINDS} value={kind} onChange={(k) => change(k, count)} />
      <Segmented label="Mode" options={MODES} value={mode} onChange={(m) => { setMode(m); repair(); }} className="mt-3" />

      {mode !== "compare" && (
        <>
          {mode === "send" && <p className="mt-4 text-sm leading-relaxed text-haze">{INFO[kind].how}</p>}
          <div className="mt-4 space-y-3">
            {[["from", "From", from], ["to", "To", to]].map(([side, label, value]) => (
              <div key={side} className="flex items-center gap-3">
                <span className="w-10 text-sm text-haze">{label}</span>
                <div role="group" aria-label={label} className="flex flex-1 rounded-xl bg-black/30 p-1">
                  {letters.map((i) => (
                    <button key={i} onClick={() => pick(side, i)} disabled={busy} aria-pressed={value === i} className={`min-h-[34px] min-w-0 flex-1 rounded-lg text-[13px] font-medium transition-colors ${value === i ? "bg-mist text-deep" : "text-haze hover:text-mist"}`}>{LETTERS[i]}</button>
                  ))}
                </div>
              </div>
            ))}
          </div>
          <button onClick={() => play([{ from, to }])} disabled={busy} className="btn-primary mt-4 w-full"><Send className="h-4 w-4" /> Send a message</button>
        </>
      )}

      {mode === "send" && (
        <button onClick={() => play([{ from, to }, second()])} disabled={busy} className="btn-quiet mt-2 w-full"><Users className="h-4 w-4" /> Two devices send at once</button>
      )}

      {mode === "break" && (
        <>
          <div className={`mt-4 rounded-xl p-4 ${!broken ? "bg-black/25" : pairs.ok === pairs.all ? "bg-[#58c7ba]/15" : pairs.ok ? "bg-marigold/15" : "bg-coral/20"}`} aria-live="polite">
            <p className="text-sm text-haze">Pairs of devices that can still talk</p>
            <p className="mt-1 text-2xl font-semibold tabular-nums">{pairs.ok} of {pairs.all}</p>
            <p className="mt-1 text-sm leading-relaxed">
              {!broken ? "Nothing is broken yet. Tap a cable or a device in the picture."
                : pairs.ok === pairs.all ? "Everyone can still talk. Messages find another route."
                : pairs.ok ? "Only the devices you broke are cut off. The rest carry on."
                : "The whole network has stopped."}
            </p>
          </div>
          <button onClick={repair} disabled={!broken} className="btn-quiet mt-2 w-full"><RotateCcw className="h-4 w-4" /> Repair everything</button>
        </>
      )}

      {mode !== "compare" && result && (
        <div className={`reveal mt-4 rounded-xl p-4 ${result.ok ? "bg-[#58c7ba]/15" : "bg-coral/20"}`} role="status">
          <p className="font-semibold">
            {result.reason === "collision" ? "Collision" : result.ok ? (result.sends.length > 1 ? "Both messages arrived" : `${LETTERS[result.sends[0].to]} got the message`) : "The message didn't get through"}
          </p>
          {(result.reason || result.sends.length > 1) && <p className="mt-1 text-sm leading-relaxed">{REASONS[result.reason] ?? TOGETHER[kind]}</p>}
          {result.ok && result.sends.length === 1 && (
            <div className="mt-2"><Facts rows={[["Devices the message reached", result.results[0].seen], ["Lengths of cable it used", result.results[0].used]]} /></div>
          )}
        </div>
      )}

      {mode === "compare" && (
        <>
          <div className="mt-5">
            <Slider label="Number of devices" display={count} min={4} max={8} step={1} value={count} onChange={(n) => change(kind, n)} />
          </div>
          <h2 className="mt-5 text-sm font-semibold">Cables needed for {count} devices</h2>
          <div className="mt-2 space-y-1.5">
            {KINDS.map(({ id, label }) => (
              <div key={id} className="flex items-center gap-3 text-sm">
                <span className={`w-10 ${id === kind ? "font-semibold text-marigold" : "text-haze"}`}>{label}</span>
                <span className="h-2.5 flex-1 rounded-full bg-black/30"><span className={`block h-full rounded-full transition-[width] duration-300 ${id === kind ? "bg-marigold" : "bg-haze/50"}`} style={{ width: `${(cableCount(id, count) / 28) * 100}%` }} /></span>
                <span className="w-6 text-right tabular-nums">{cableCount(id, count)}</span>
              </div>
            ))}
          </div>
          <p className="mt-2 text-xs leading-relaxed text-haze">
            A mesh of n devices needs n(n − 1) ÷ 2 cables. The bus count is one long backbone plus a short cable for each device.
          </p>

          <div key={kind} className="reveal mt-5">
            <h2 className="text-lg font-semibold">{name(kind)}</h2>
            <h3 className="mt-3 text-sm font-semibold">Advantages</h3>
            <Points items={INFO[kind].good} icon={Check} colour="text-[#58c7ba]" />
            <h3 className="mt-4 text-sm font-semibold">Disadvantages</h3>
            <Points items={INFO[kind].bad} icon={Minus} colour="text-coral" />
            <h3 className="mt-4 text-sm font-semibold">Used for</h3>
            <p className="mt-1.5 text-sm leading-relaxed text-haze">{INFO[kind].use}.</p>
          </div>
        </>
      )}
    </LabPage>
  );
}

function Points({ items, icon: Icon, colour }) {
  return (
    <ul className="mt-1.5 space-y-1.5 text-sm leading-relaxed">
      {items.map((text) => <li key={text} className="flex gap-2"><Icon className={`mt-1 h-4 w-4 flex-shrink-0 ${colour}`} aria-hidden="true" /> {text}</li>)}
    </ul>
  );
}
