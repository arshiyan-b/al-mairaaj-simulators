import React, { useEffect, useMemo, useRef, useState } from "react";
import { BookOpen, PenLine, Play } from "lucide-react";
import SimCanvas from "../ui/SimCanvas";
import LabPage, { Facts } from "../ui/LabPage";
import Syllabus from "../ui/Syllabus";
import { Segmented, Slider } from "../ui/controls";
import Scene from "../simulators/hardDisk/Scene";
import Magnetism, { bitsOf } from "../simulators/hardDisk/Magnetism";
import { PARTS } from "../simulators/hardDisk/parts";
import { SCATTERED_FILE, SECTORS, TIDY_FILE, TRACKS, createDrive, park, request, turnMs } from "../simulators/hardDisk/drive";

const MODES = [
  { id: "parts", label: "Parts" },
  { id: "access", label: "Access" },
  { id: "bits", label: "Bits" },
  { id: "files", label: "Files" },
];
const VIEWS = [{ id: "closed", label: "Closed" }, { id: "open", label: "Open" }, { id: "spread", label: "Taken apart" }];
const SPEEDS = [{ id: 5400, label: "5,400" }, { id: 7200, label: "7,200" }, { id: 15000, label: "15,000" }];

const SYLLABUS = [
  { level: "O Level", code: "2210", ref: "3.3", text: "Secondary storage. How magnetic storage works: platters divided into tracks and sectors, with data read and written using electromagnets." },
  { level: "AS Level", code: "9618", ref: "3.1", text: "The principal operations of a magnetic hard disk, and the need for secondary storage." },
  { level: "AS Level", code: "9618", ref: "5.1", text: "Utility software, including defragmentation. See the Files tab." },
];

const STEPS = [
  { id: "seek", title: "Seek", text: "The arm moves the heads to the right track." },
  { id: "wait", title: "Wait for the sector", text: "The platter turns until the sector is under the head. This is the latency." },
  { id: "transfer", title: "Transfer", text: "The head reads or writes the data as the sector passes." },
];

// Reads the drive a few times a second, so the numbers move without
// re-rendering the scene.
function useDrive(drive) {
  const [state, setState] = useState({ phase: drive.phase, times: drive.times, done: 0 });
  useEffect(() => {
    const id = setInterval(() => setState({ phase: drive.phase, times: { ...drive.times }, done: drive.done.length }), 100);
    return () => clearInterval(id);
  }, [drive]);
  return state;
}
const ms = (n) => `${n.toFixed(1)} ms`;
const total = (t) => t.seek + t.wait + t.transfer;

function Steps({ drive, writing }) {
  const { phase, times } = useDrive(drive);
  const order = ["seek", "wait", "transfer", "done"];
  const now = order.indexOf(phase);
  return (
    <>
      <ol className="mt-4 space-y-2">
        {STEPS.map((s, i) => (
          <li key={s.id} className={`rounded-xl px-4 py-3 text-sm transition-colors ${now === i ? "bg-marigold text-[#0b2b2a]" : "bg-black/25"}`}>
            <div className="flex items-baseline justify-between gap-3 font-semibold">
              <span>{i + 1}. {s.id === "transfer" ? (writing ? "Write" : "Read") : s.title}</span>
              <span className="tabular-nums">{now >= i ? ms(times[s.id]) : ""}</span>
            </div>
            <p className={`mt-0.5 leading-relaxed ${now === i ? "" : "text-haze"}`}>{s.text}</p>
          </li>
        ))}
      </ol>
      <div className="mt-3"><Facts rows={[["Access time in total", now >= 0 ? ms(total(times)) : "Press Read or Write"]]} /></div>
    </>
  );
}

function Files({ drive }) {
  const [playing, setPlaying] = useState(null);
  const [results, setResults] = useState({});
  const { phase, times, done } = useDrive(drive);
  useEffect(() => {
    // Ask the drive itself: `phase` can still be from the read before.
    if (playing && drive.phase === "done") {
      setResults((r) => ({ ...r, [playing]: total(drive.times) }));
      setPlaying(null);
    }
  }, [phase, playing, drive]);
  const read = (id, file) => {
    drive.track = null; // both reads pay for the same first seek
    setPlaying(id);
    request(drive, file);
  };

  return (
    <>
      <p className="mt-4 text-sm leading-relaxed text-haze">
        One file, six sectors long. When a disk is well used, files end up in pieces wherever there was space. That is called fragmentation.
      </p>
      <div className="mt-4 space-y-3">
        {[["scattered", "Fragmented file", "Six pieces on six tracks", SCATTERED_FILE], ["tidy", "After defragmentation", "Six sectors in a row on one track", TIDY_FILE]].map(([id, name, text, file]) => (
          <div key={id} className={`rounded-xl p-4 ${playing === id ? "bg-white/10 ring-1 ring-marigold" : "bg-black/25"}`}>
            <div className="flex items-center justify-between gap-3">
              <div>
                <h3 className="text-sm font-semibold">{name}</h3>
                <p className="text-xs text-haze">{text}</p>
              </div>
              <button onClick={() => read(id, file)} disabled={!!playing} className="btn-primary px-3"><Play className="h-4 w-4" /> Read</button>
            </div>
            <p className="mt-2 text-sm tabular-nums">
              {playing === id ? `${Math.min(done, 6)} of 6 sectors, ${ms(total(times))}` : results[id] ? <strong>{ms(results[id])}</strong> : <span className="text-haze">Not read yet</span>}
            </p>
          </div>
        ))}
      </div>
      {results.scattered && results.tidy && (
        <p className="mt-4 rounded-xl bg-[#58c7ba]/15 p-4 text-sm leading-relaxed">
          The fragmented file took <strong>{(results.scattered / results.tidy).toFixed(1)} times as long</strong>, because the arm had to move and wait for every piece. Defragmentation software moves the pieces next to each other. It doesn't help a solid state drive, which has no moving parts.
        </p>
      )}
    </>
  );
}

export default function HardDisk() {
  const drive = useMemo(createDrive, []);
  const [mode, setMode] = useState("parts");
  const [view, setView] = useState("open");
  const [selected, setSelected] = useState(null);
  const [place, setPlace] = useState({ track: 2, sector: 5 });
  const [rpm, setRpm] = useState(7200);
  const [writing, setWriting] = useState(false);
  const [char, setChar] = useState("A");
  const [bitWriting, setBitWriting] = useState(true);
  const [run, setRun] = useState(0);
  const [bit, setBit] = useState({ at: null, over: false });
  const part = PARTS.find((p) => p.id === selected);
  drive.rpm = rpm;

  const change = (next) => {
    setMode(next);
    setSelected(null);
    park(drive);
    setRun((n) => n + 1);
  };
  const go = (write, at = place) => { setWriting(write); setPlace(at); request(drive, [at]); };
  const bits = bitsOf(char);

  return (
    <LabPage
      title="Hard Disk Drive"
      hint={{ parts: "Tap a part to see what it does. Drag to look around.", access: "Tap any sector on the platter to read it.", bits: "One track, magnified thousands of times.", files: "" }[mode]}
      scene={
        <SimCanvas camera={{ position: [3.4, 5, 6.2], fov: 40 }} onPointerMissed={(e) => e.type === "click" && setSelected(null)}>
          {mode === "bits" ? (
            <Magnetism key={bitWriting} char={char} writing={bitWriting} run={run} onBit={(at, over) => setBit({ at, over })} />
          ) : (
            <Scene drive={drive} mode={mode === "parts" ? "parts" : "work"} open={mode !== "parts" || view !== "closed"} spread={mode === "parts" && view === "spread"} selected={selected} onSelect={setSelected} onPick={(at) => mode === "access" && go(writing, at)} />
          )}
        </SimCanvas>
      }
    >
      <Segmented label="Mode" options={MODES} value={mode} onChange={change} />

      {mode === "parts" && (
        <>
          <Segmented label="View" options={VIEWS} value={view} onChange={setView} className="mt-3" />
          {part && (
            <div key={part.id} className="reveal mt-4 rounded-xl bg-black/25 p-4">
              <h2 className="text-lg font-semibold">{part.name}</h2>
              <p className="mt-1 text-sm leading-relaxed text-haze">{part.text}</p>
            </div>
          )}
          <ul className="mt-3 divide-y divide-white/10">
            {PARTS.map((p) => (
              <li key={p.id}>
                <button
                  onClick={() => { setSelected(selected === p.id ? null : p.id); if (view === "closed") setView("open"); if (p.id === "board") setView("spread"); }}
                  aria-pressed={selected === p.id}
                  className={`flex w-full items-baseline justify-between gap-3 rounded-lg px-2 py-2.5 text-left text-sm transition-colors ${selected === p.id ? "text-marigold" : "hover:bg-white/5"}`}
                >
                  <span className="font-medium">{p.name}</span>
                  <span className="text-right text-xs text-haze">{p.role}</span>
                </button>
              </li>
            ))}
          </ul>
        </>
      )}

      {mode === "access" && (
        <>
          <div className="mt-4 space-y-4">
            <Slider label="Track (0 is the outer edge)" display={place.track} min={0} max={TRACKS - 1} step={1} value={place.track} onChange={(track) => setPlace({ ...place, track })} />
            <Slider label="Sector" display={place.sector} min={0} max={SECTORS - 1} step={1} value={place.sector} onChange={(sector) => setPlace({ ...place, sector })} />
          </div>
          <div className="mt-4 grid grid-cols-2 gap-2">
            <button onClick={() => go(false)} className="btn-primary"><BookOpen className="h-4 w-4" /> Read</button>
            <button onClick={() => go(true)} className="btn-quiet"><PenLine className="h-4 w-4" /> Write</button>
          </div>
          <Steps drive={drive} writing={writing} />
          <div className="mt-4">
            <p className="mb-2 text-sm text-haze">Turns a minute (rpm)</p>
            <Segmented label="Turns a minute" options={SPEEDS} value={rpm} onChange={setRpm} />
            <p className="mt-2 text-xs leading-relaxed text-haze">
              At {rpm.toLocaleString("en")} rpm one turn takes {ms(turnMs(rpm))}, so the average wait is half of that, {ms(turnMs(rpm) / 2)}. The animation is slowed down hundreds of times. Seek times are typical values, and a real platter has far more tracks and sectors than the 8 and 12 shown.
            </p>
          </div>
        </>
      )}

      {mode === "bits" && (
        <>
          <Segmented label="Head" options={[{ id: "write", label: "Writing" }, { id: "read", label: "Reading" }]} value={bitWriting ? "write" : "read"} onChange={(v) => { setBitWriting(v === "write"); setRun((n) => n + 1); }} className="mt-3" />
          <div className="mt-4 flex items-end gap-3">
            <label className="flex-1 text-sm">
              <span className="text-haze">Character to store</span>
              <input
                value={char} maxLength={2} autoComplete="off" autoCapitalize="off"
                onChange={(e) => { const c = [...e.target.value].reverse().find((x) => x.charCodeAt(0) > 32 && x.charCodeAt(0) < 127); if (c) { setChar(c); setRun((n) => n + 1); } }}
                className="mt-1 h-11 w-full rounded-xl bg-black/30 px-4 text-lg font-semibold outline-none ring-1 ring-white/10 focus:ring-2 focus:ring-marigold"
              />
            </label>
            <button onClick={() => setRun((n) => n + 1)} className="btn-primary h-11"><Play className="h-4 w-4" /> Again</button>
          </div>
          <div className="mt-4 grid grid-cols-8 gap-1" aria-label={`${char} in ASCII is ${bits.join("")}`}>
            {bits.map((b, i) => {
              const passed = bit.over || (bit.at !== null && i <= bit.at);
              return (
                <span key={i} className={`rounded-lg py-2 text-center text-lg font-semibold tabular-nums transition-colors ${i === bit.at ? "bg-mist text-deep" : passed ? (b ? "bg-marigold text-[#0b2b2a]" : "bg-[#58c7ba] text-[#0b2b2a]") : "bg-black/30 text-haze"}`}>
                  {bitWriting || passed ? b : "?"}
                </span>
              );
            })}
          </div>
          <p className="mt-2 text-xs text-haze">{char} is {char.charCodeAt(0)} in ASCII, stored here as 8 bits.</p>
          <p className="mt-4 text-sm leading-relaxed">
            {bitWriting
              ? "The head is an electromagnet. Current in the coil makes a magnetic field, which magnetises the area of the track under the gap. Reversing the current magnetises it the other way, so each area stores a 1 or a 0."
              : "As each magnetised area passes, its field affects the head and produces a small electrical signal. The direction tells the drive whether the bit is a 1 or a 0. Reading doesn't change the data."}
          </p>
          <p className="mt-3 text-xs leading-relaxed text-haze">
            The magnetism stays when the power is off, so the disk is non-volatile. This is the simple model used at school: real drives store 1s as changes of direction and use separate read and write elements.
          </p>
        </>
      )}

      {mode === "files" && <Files drive={drive} />}

      <Syllabus items={SYLLABUS} />
    </LabPage>
  );
}
