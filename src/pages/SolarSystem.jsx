import React, { Suspense, useEffect, useRef, useState } from "react";
import { Html } from "@react-three/drei";
import { X, Pause, Play, Tag, Orbit } from "lucide-react";
import SimCanvas from "../ui/SimCanvas";
import Scene from "../simulators/solarSystem/Scene";
import { PLANETS, STAT_LABELS } from "../simulators/solarSystem/data";
import { Title, Segmented } from "../ui/controls";

const SPEEDS = [
  { id: 0.1, label: "Slow" },
  { id: 0.4, label: "Normal" },
  { id: 2, label: "Fast" },
];

function Details({ planet, onClose }) {
  const earth = PLANETS[2];
  const km = (p) => parseFloat(p.stats.diameter.replace(/,/g, ""));
  const ratio = km(planet) / km(earth);
  const box = 104;
  const big = Math.max(ratio, 1);

  return (
    <aside
      key={planet.name}
      className="panel reveal absolute inset-x-3 bottom-[9.25rem] z-20 max-h-[38dvh] overflow-y-auto p-5 md:inset-x-auto md:bottom-auto md:right-5 md:top-5 md:max-h-[calc(100dvh-11rem)] md:w-[330px]"
    >
      <div className="flex items-start justify-between gap-3">
        <h2 className="text-2xl font-semibold">{planet.name}</h2>
        <button onClick={onClose} aria-label="Back to the whole solar system" className="-mr-2 -mt-1 rounded-lg p-2 text-haze hover:bg-white/10 hover:text-mist">
          <X className="h-5 w-5" />
        </button>
      </div>
      <p className="mt-2 text-sm leading-relaxed text-haze">{planet.fact}</p>

      <dl className="mt-4 divide-y divide-white/10 text-sm">
        {Object.entries(STAT_LABELS).map(([key, label]) => (
          <div key={key} className="flex items-baseline justify-between gap-4 py-2">
            <dt className="text-haze">{label}</dt>
            <dd className="text-right font-medium tabular-nums">{planet.stats[key]}</dd>
          </div>
        ))}
      </dl>

      {planet.name !== "Earth" && (
        <figure className="mt-3 hidden rounded-xl bg-black/30 p-4 md:block">
          <div className="flex items-end justify-center gap-3" aria-hidden="true">
            {[planet, earth].map((p, i) => {
              const d = Math.max(3, ((i ? 1 : ratio) / big) * box);
              return <span key={p.name} className="rounded-full" style={{ width: d, height: d, background: `radial-gradient(circle at 32% 30%, ${p.color}, ${p.color}55)` }} />;
            })}
          </div>
          <figcaption className="mt-3 text-center text-xs text-haze">
            To scale, {planet.name} is {ratio >= 1 ? `${ratio.toFixed(1)} times as wide as` : `${Math.round(ratio * 100)}% as wide as`} Earth
          </figcaption>
        </figure>
      )}
    </aside>
  );
}

export default function SolarSystem() {
  const [selected, setSelected] = useState(null);
  const [paused, setPaused] = useState(false);
  const [speed, setSpeed] = useState(0.4);
  const [labels, setLabels] = useState(true);
  const clock = useRef(0);
  const years = useRef();
  const planet = PLANETS.find((p) => p.name === selected);

  useEffect(() => {
    const id = setInterval(() => {
      if (years.current) years.current.textContent = (clock.current / (Math.PI * 2)).toFixed(1);
    }, 200);
    const onKey = (e) => e.key === "Escape" && setSelected(null);
    window.addEventListener("keydown", onKey);
    return () => {
      clearInterval(id);
      window.removeEventListener("keydown", onKey);
      document.body.style.cursor = "auto";
    };
  }, []);

  return (
    <div className="relative h-[100dvh] w-full overflow-hidden">
      <SimCanvas camera={{ position: [0, 23, 38], fov: 45, near: 0.1, far: 400 }}>
        <Suspense fallback={<Html center><span className="scene-label">Loading planets&hellip;</span></Html>}>
          <Scene {...{ speed, paused, selected, clock }} onSelect={setSelected} showLabels={labels} />
        </Suspense>
      </SimCanvas>

      <div className="pointer-events-none absolute left-3 top-3 z-20 md:left-5 md:top-5">
        <Title syllabus="solar">Solar System</Title>
        <p className="mt-3 text-sm text-haze">
          <span ref={years} className="font-semibold tabular-nums text-mist">0.0</span> Earth years passed
        </p>
      </div>

      {planet && <Details planet={planet} onClose={() => setSelected(null)} />}

      <div className="panel absolute inset-x-3 bottom-3 z-20 mx-auto max-w-4xl p-2 md:bottom-5">
        <div className="no-scrollbar flex gap-1 overflow-x-auto">
          {PLANETS.map((p) => (
            <button
              key={p.name}
              onClick={() => setSelected(selected === p.name ? null : p.name)}
              aria-pressed={selected === p.name}
              className={`flex min-w-[76px] flex-1 flex-col items-center justify-end gap-1.5 rounded-xl px-2 pb-1.5 pt-2 text-xs font-medium transition-colors ${
                selected === p.name ? "bg-mist text-deep" : "text-haze hover:bg-white/10 hover:text-mist"
              }`}
            >
              <span className="flex h-6 items-center">
                <span
                  className="rounded-full"
                  style={{ width: 8 + p.size * 8, height: 8 + p.size * 8, background: `radial-gradient(circle at 32% 30%, ${p.color}, ${p.color}66)` }}
                />
              </span>
              {p.name}
            </button>
          ))}
        </div>
        <div className="mt-2 flex items-center gap-2">
          <button onClick={() => setPaused(!paused)} className="btn-primary px-3 md:w-[104px]">
            {paused ? <Play className="h-4 w-4" /> : <Pause className="h-4 w-4" />}
            <span className="sr-only md:not-sr-only">{paused ? "Play" : "Pause"}</span>
          </button>
          <Segmented label="Speed" options={SPEEDS} value={speed} onChange={setSpeed} className="flex-1 md:flex-none" />
          <button onClick={() => setLabels(!labels)} aria-pressed={labels} aria-label="Show planet names" title="Show planet names" className={`btn-quiet px-3 md:ml-auto ${labels ? "" : "opacity-50"}`}>
            <Tag className="h-4 w-4" />
          </button>
          <button onClick={() => setSelected(null)} disabled={!selected} aria-label="Whole solar system" title="Whole solar system" className="btn-quiet px-3">
            <Orbit className="h-4 w-4" />
          </button>
        </div>
      </div>
    </div>
  );
}
