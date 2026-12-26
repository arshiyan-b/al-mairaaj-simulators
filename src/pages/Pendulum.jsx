import React, { useEffect, useMemo, useState } from "react";
import { Play, Pause, RotateCcw } from "lucide-react";
import SimCanvas from "../ui/SimCanvas";
import Scene, { WORLDS } from "../simulators/pendulum/Scene";
import Readouts from "../simulators/pendulum/Readouts";
import { createPendulum, release } from "../simulators/pendulum/physics";
import { Title, Segmented, Slider } from "../ui/controls";

const rad = (d) => (d * Math.PI) / 180;
const WORLD_OPTIONS = Object.keys(WORLDS).map((id) => ({ id, label: id }));

export default function Pendulum() {
  const [length, setLength] = useState(1.5); // metres
  const [gravity, setGravity] = useState(9.8);
  const [angle, setAngle] = useState(35);
  const [drag, setDrag] = useState(0.06);
  const [running, setRunning] = useState(false);
  const [world, setWorld] = useState("Earth");

  const settings = useMemo(() => ({ length, gravity, drag }), [length, gravity, drag]);
  const sim = useMemo(() => {
    const p = createPendulum();
    release(p, rad(35), { length: 1.5, gravity: 9.8 });
    return p;
  }, []);

  const restart = () => release(sim, rad(angle), settings);

  // Changing the setup starts a fresh swing; it keeps running if it was.
  useEffect(() => {
    release(sim, rad(angle), { length, gravity });
  }, [sim, angle, length, gravity]);

  useEffect(() => () => { document.body.style.cursor = "auto"; }, []);

  const changeGravity = (g) => {
    setGravity(g);
    const match = Object.entries(WORLDS).find(([, w]) => Math.abs(w.gravity - g) < 0.05);
    setWorld(match ? match[0] : null);
  };

  return (
    <div className="relative w-full lg:h-[100dvh] lg:overflow-hidden">
      <div className="sticky top-0 z-10 h-[46dvh] w-full lg:absolute lg:inset-0 lg:h-full">
        <SimCanvas camera={{ position: [2.1, 2.5, 7.2], fov: 38 }}>
          <Scene
            sim={sim} settings={settings} running={running} world={world}
            onGrab={() => setRunning(false)}
            onRelease={(theta) => {
              const d = Math.round((theta * 180) / Math.PI);
              setAngle(d);
              release(sim, rad(d), settings);
              setRunning(true);
            }}
          />
        </SimCanvas>
        <div className="pointer-events-none absolute left-3 top-3 md:left-5 md:top-5">
          <Title syllabus="pendulum">Pendulum</Title>
          <p className="mt-3 text-sm text-haze">Pull the bob and let go</p>
        </div>
      </div>

      <div className="panel relative rounded-none p-5 lg:absolute lg:z-20 lg:bottom-5 lg:right-5 lg:top-5 lg:w-[340px] lg:overflow-y-auto lg:rounded-2xl">
        <div className="flex gap-2">
          <button onClick={() => setRunning(!running)} className="btn-primary flex-1">
            {running ? <Pause className="h-4 w-4" /> : <Play className="h-4 w-4" />}
            {running ? "Pause" : "Start"}
          </button>
          <button onClick={restart} className="btn-quiet">
            <RotateCcw className="h-4 w-4" /> Restart
          </button>
        </div>

        <div className="mt-5 space-y-4">
          <Slider label="Length" display={`${length.toFixed(2)} m`} min={0.5} max={2.5} step={0.05} value={length} onChange={setLength} />
          <div>
            <Slider label="Gravity" display={`${gravity.toFixed(1)} m/s²`} min={1} max={25} step={0.1} value={gravity} onChange={changeGravity} />
            <Segmented label="World" options={WORLD_OPTIONS} value={world} onChange={(w) => { setWorld(w); setGravity(WORLDS[w].gravity); }} className="mt-2" />
          </div>
          <Slider label="Release angle" display={`${Math.abs(angle)}°`} min={5} max={80} step={1} value={Math.max(5, Math.abs(angle))} onChange={setAngle} />
          <Slider label="Air resistance" display={drag === 0 ? "None" : drag.toFixed(2)} min={0} max={0.6} step={0.02} value={drag} onChange={setDrag} />
        </div>

        <div className="mt-5 border-t border-white/10 pt-4">
          <Readouts sim={sim} settings={settings} formula={2 * Math.PI * Math.sqrt(length / gravity)} />
        </div>
      </div>
    </div>
  );
}
