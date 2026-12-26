import React, { useEffect, useRef, useState } from "react";
import { Pause, Play } from "lucide-react";
import SimCanvas from "../ui/SimCanvas";
import LabPage, { Facts } from "../ui/LabPage";
import { Segmented, Slider } from "../ui/controls";
import DriveScene from "../simulators/opticalDisc/DriveScene";
import { Layers, Spiral } from "../simulators/opticalDisc/DiscScene";
import BitsScene from "../simulators/opticalDisc/BitsScene";
import CompareScene from "../simulators/opticalDisc/CompareScene";
import { FORMATS, LAYERS, PARTS, bitsOf, levelsOf, radiusAt, rpmAt, spotSize } from "../simulators/opticalDisc/data";

const MODES = [
  { id: "parts", label: "Parts" },
  { id: "disc", label: "Disc" },
  { id: "bits", label: "Bits" },
  { id: "compare", label: "Compare" },
];
const VIEWS = [{ id: "tray", label: "Tray out" }, { id: "playing", label: "Playing" }, { id: "spread", label: "Taken apart" }];
const FORMAT_OPTIONS = Object.entries(FORMATS).map(([id, f]) => ({ id, label: f.label }));

function List({ items, selected, onSelect }) {
  const item = items.find((p) => p.id === selected);
  return (
    <>
      {item && (
        <div key={item.id} className="reveal mt-4 rounded-xl bg-black/25 p-4">
          <h2 className="text-lg font-semibold">{item.name}</h2>
          <p className="mt-1 text-sm leading-relaxed text-haze">{item.text}</p>
        </div>
      )}
      <ul className="mt-3 divide-y divide-white/10">
        {items.map((p) => (
          <li key={p.id}>
            <button
              onClick={() => onSelect(selected === p.id ? null : p.id)}
              aria-pressed={selected === p.id}
              className={`flex w-full items-baseline justify-between gap-3 rounded-lg px-2 py-2.5 text-left text-sm transition-colors ${selected === p.id ? "text-marigold" : "hover:bg-white/5"}`}
            >
              <span className="font-medium">{p.name}</span>
              {p.role && <span className="text-right text-xs text-haze">{p.role}</span>}
            </button>
          </li>
        ))}
      </ul>
    </>
  );
}

function SpiralPanel({ player }) {
  const [now, setNow] = useState({ part: player.current.part, playing: player.current.playing });
  useEffect(() => {
    const id = setInterval(() => setNow({ part: player.current.part, playing: player.current.playing }), 120);
    return () => { clearInterval(id); player.current.playing = false; };
  }, [player]);
  const change = (next) => { Object.assign(player.current, next); setNow({ ...now, ...next }); };

  return (
    <>
      <p className="mt-4 text-sm leading-relaxed text-haze">
        A hard disk has separate circular tracks. A CD has one track, a spiral that starts near the centre and winds outwards to the edge.
      </p>
      <button onClick={() => change(now.playing ? { playing: false } : { playing: true, part: now.part >= 1 ? 0 : now.part })} className="btn-primary mt-4 w-full">
        {now.playing ? <Pause className="h-4 w-4" /> : <Play className="h-4 w-4" />} {now.playing ? "Pause" : "Follow the track"}
      </button>
      <div className="mt-4">
        <Slider label="Distance from the centre" display={`${radiusAt(now.part).toFixed(0)} mm`} min={0} max={1} step={0.01} value={now.part} onChange={(part) => change({ part, playing: false })} />
      </div>
      <div className="mt-3">
        <Facts rows={[["Disc turns at", `${Math.round(rpmAt(now.part))} rpm`], ["Track passes the laser at", "1.3 m/s"], ["Turns on a real CD", "More than 20,000"], ["Length of the track", "More than 5 km"]]} />
      </div>
      <p className="mt-3 text-xs leading-relaxed text-haze">
        A turn near the edge is longer than one near the centre. To keep the track passing at a steady speed, a music CD turns more slowly as the laser moves outwards. The picture shows 14 turns, slowed down.
      </p>
    </>
  );
}

// What the light sensor reports: high over a land, low over a pit.
function Signal({ levels, bit, writing }) {
  const seen = bit.over ? 8 : bit.at === null ? 0 : bit.at + 1;
  let d = "M0 10";
  let y = 10;
  levels.slice(0, seen).forEach((pit, i) => {
    const next = pit ? 46 : 10;
    if (next !== y) d += ` L${i * 40} ${y} L${i * 40 + 3} ${next}`;
    y = next;
    d += ` L${(i + 1) * 40} ${y}`;
  });
  return (
    <figure className="mt-4">
      <figcaption className="mb-2 text-sm text-haze">{writing ? "Marks burned so far" : "Light reaching the sensor"}</figcaption>
      <svg viewBox="0 0 320 56" className="w-full rounded-lg bg-black/30" aria-hidden="true">
        {[1, 2, 3, 4, 5, 6, 7].map((i) => <line key={i} x1={i * 40} x2={i * 40} y1="0" y2="56" stroke="#fff" strokeOpacity=".1" />)}
        <path d={d} fill="none" stroke="#f2b441" strokeWidth="3" strokeLinejoin="round" />
      </svg>
    </figure>
  );
}

export default function OpticalStorage() {
  const [mode, setMode] = useState("parts");
  const [view, setView] = useState("playing");
  const [selected, setSelected] = useState(null);
  const [discView, setDiscView] = useState("spiral");
  const [layer, setLayer] = useState(null);
  const [writing, setWriting] = useState(false);
  const [char, setChar] = useState("A");
  const [run, setRun] = useState(0);
  const [bit, setBit] = useState({ at: null, over: false });
  const [format, setFormat] = useState("cd");
  const player = useRef({ part: 0.15, playing: false });
  const bits = bitsOf(char);
  const levels = levelsOf(bits);
  const f = FORMATS[format];
  const again = () => { setRun((n) => n + 1); setBit({ at: null, over: false }); };

  return (
    <LabPage
      syllabus="optical"
      title="Optical Storage"
      hint={{ parts: "Tap a part to see what it does. Drag to look around.", disc: "Drag to look around.", bits: "One track cut down the middle, magnified thousands of times.", compare: "The same tiny patch of each disc. The yellow bar is one thousandth of a millimetre." }[mode]}
      scene={
        <SimCanvas camera={{ position: [3.2, 4.6, 5.4], fov: 40 }} onPointerMissed={(e) => { if (e.type === "click") { setSelected(null); setLayer(null); } }}>
          {mode === "parts" && <DriveScene view={view} selected={selected} onSelect={setSelected} />}
          {mode === "disc" && (discView === "spiral" ? <Spiral player={player} /> : <Layers selected={layer} onSelect={setLayer} />)}
          {mode === "bits" && <BitsScene key={`${writing}${char}`} char={char} writing={writing} run={run} onBit={(at, over) => setBit({ at, over })} />}
          {mode === "compare" && <CompareScene format={format} />}
        </SimCanvas>
      }
    >
      <Segmented label="Mode" options={MODES} value={mode} onChange={(m) => { setMode(m); setSelected(null); again(); }} />

      {mode === "parts" && (
        <>
          <Segmented label="View" options={VIEWS} value={view} onChange={setView} className="mt-3" />
          <List items={PARTS} selected={selected} onSelect={(id) => { setSelected(id); if (id && id !== "disc" && id !== "tray") setView("spread"); }} />
        </>
      )}

      {mode === "disc" && (
        <>
          <Segmented label="Disc view" options={[{ id: "spiral", label: "Spiral track" }, { id: "layers", label: "Layers" }]} value={discView} onChange={setDiscView} className="mt-3" />
          {discView === "spiral" ? <SpiralPanel player={player} /> : <List items={LAYERS} selected={layer} onSelect={setLayer} />}
        </>
      )}

      {mode === "bits" && (
        <>
          <Segmented label="Laser" options={[{ id: "read", label: "Reading" }, { id: "write", label: "Writing" }]} value={writing ? "write" : "read"} onChange={(v) => { setWriting(v === "write"); again(); }} className="mt-3" />
          <div className="mt-4 flex items-end gap-3">
            <label className="flex-1 text-sm">
              <span className="text-haze">Character to store</span>
              <input
                value={char} maxLength={2} autoComplete="off" autoCapitalize="off"
                onChange={(e) => { const c = [...e.target.value].reverse().find((x) => x.charCodeAt(0) > 32 && x.charCodeAt(0) < 127); if (c) { setChar(c); again(); } }}
                className="mt-1 h-11 w-full rounded-xl bg-black/30 px-4 text-lg font-semibold outline-none ring-1 ring-white/10 focus:ring-2 focus:ring-marigold"
              />
            </label>
            <button onClick={again} className="btn-primary h-11"><Play className="h-4 w-4" /> Again</button>
          </div>
          <div className="mt-4 grid grid-cols-8 gap-1" aria-label={`${char} in ASCII is ${bits.join("")}`}>
            {bits.map((b, i) => {
              const passed = bit.over || (bit.at !== null && i <= bit.at);
              return (
                <span key={i} className={`rounded-lg py-2 text-center text-lg font-semibold tabular-nums transition-colors ${i === bit.at ? "bg-mist text-deep" : passed ? (b ? "bg-marigold text-[#0b2b2a]" : "bg-[#58c7ba] text-[#0b2b2a]") : "bg-black/30 text-haze"}`}>
                  {writing || passed ? b : "?"}
                </span>
              );
            })}
          </div>
          <Signal levels={levels} bit={bit} writing={writing} />
          <p className="mt-4 text-sm leading-relaxed">
            {writing
              ? "On a recordable disc a stronger laser heats spots in a layer of dye. The burned marks reflect less light, so they work like pits. Read with the laser on low power, they give the same signal."
              : "A land is the flat surface, and it reflects the laser straight back to the sensor. A pit scatters the light, so much less returns. Every change between pit and land is read as a 1, and no change is read as a 0."}
          </p>
          <p className="mt-3 text-xs leading-relaxed text-haze">
            Some textbooks use a simpler model, where a land is a 1 and a pit is a 0. Real discs also add extra bits, so that 1s are never too close together and errors can be corrected. {char} is {char.charCodeAt(0)} in ASCII.
          </p>
        </>
      )}

      {mode === "compare" && (
        <>
          <Segmented label="Disc type" options={FORMAT_OPTIONS} value={format} onChange={setFormat} className="mt-3" />
          <div className="mt-4">
            <Facts rows={[["Laser", f.laser], ["Width of the laser spot", `${spotSize(f).toFixed(1)} µm`], ["Gap between tracks", `${f.pitch} µm`], ["Shortest pit", `${f.pit} µm`], ["Holds, on one layer", f.capacity], ["Used for", f.use]]} />
          </div>
          <div className="mt-4 space-y-2" aria-hidden="true">
            {FORMAT_OPTIONS.map(({ id, label }) => (
              <div key={id} className="flex items-center gap-3 text-xs">
                <span className={`w-12 ${id === format ? "font-semibold text-marigold" : "text-haze"}`}>{label}</span>
                <span className="h-2.5 flex-1 rounded-full bg-black/30"><span className={`block h-full rounded-full ${id === format ? "bg-marigold" : "bg-haze/50"}`} style={{ width: `${(FORMATS[id].bytes / FORMATS.bluray.bytes) * 100}%` }} /></span>
              </div>
            ))}
          </div>
          <p className="mt-4 text-sm leading-relaxed">
            A shorter wavelength can be focused to a smaller spot. A smaller spot can read smaller pits on tracks that are closer together, so more data fits on a disc of the same size.
          </p>
          <p className="mt-3 text-sm leading-relaxed text-haze">
            Compared with a hard disk, optical discs are cheap, light and easy to remove, but they hold less and are slower to read.
          </p>
        </>
      )}
    </LabPage>
  );
}
