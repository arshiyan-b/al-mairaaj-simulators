import React, { useEffect, useRef } from "react";
import { energies } from "./physics";

const WINDOW = 10; // seconds shown on the graph

// Reads the simulation directly and draws to a canvas, so nothing here
// makes React re-render while the pendulum is swinging.
export default function Readouts({ sim, settings, formula }) {
  const canvas = useRef();
  const el = useRef({});
  const live = useRef();
  live.current = { settings, formula };

  useEffect(() => {
    const history = [];
    let frame, lastText = 0;
    const c = canvas.current;
    const ctx = c.getContext("2d");
    const dpr = Math.min(window.devicePixelRatio || 1, 2);

    const draw = (now) => {
      frame = requestAnimationFrame(draw);
      if (sim.time === 0) history.length = 0;
      const tail = history[history.length - 1];
      if (!tail || sim.time - tail[0] > 0.02) history.push([sim.time, sim.theta]);
      while (history.length && history[0][0] < sim.time - WINDOW) history.shift();

      const e = energies(sim, live.current.settings);
      const pct = (v) => `${Math.min(100, (v / sim.energy0) * 100)}%`;
      el.current.ke.style.width = pct(e.kinetic);
      el.current.pe.style.width = pct(e.potential);

      if (now - lastText > 120) {
        lastText = now;
        el.current.time.textContent = `${sim.time.toFixed(1)} s`;
        el.current.swings.textContent = sim.swings;
        el.current.period.textContent = sim.period ? `${sim.period.toFixed(2)} s` : "Swing to measure";
        const diff = sim.period ? (sim.period / live.current.formula - 1) * 100 : 0;
        el.current.diff.textContent = !sim.period
          ? ""
          : Math.abs(diff) < 0.1
          ? "The formula matches at this small angle."
          : `The real swing takes ${diff.toFixed(1)}% longer than the formula says, because ${live.current.settings.drag > 0.3 ? "the angle is large and air resistance is strong" : "the angle is large"}.`;
      }

      const w = c.clientWidth, h = c.clientHeight;
      if (c.width !== Math.round(w * dpr) || c.height !== Math.round(h * dpr)) { c.width = Math.round(w * dpr); c.height = Math.round(h * dpr); }
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      ctx.clearRect(0, 0, w, h);
      ctx.strokeStyle = "rgba(255,255,255,.16)";
      ctx.beginPath(); ctx.moveTo(0, h / 2); ctx.lineTo(w, h / 2); ctx.stroke();
      const max = Math.max(0.2, ...history.map((p) => Math.abs(p[1]))) * 1.15;
      const t0 = Math.max(0, sim.time - WINDOW);
      ctx.strokeStyle = "#f2b441"; ctx.lineWidth = 2; ctx.lineJoin = "round";
      ctx.beginPath();
      history.forEach(([t, th], i) => {
        const x = ((t - t0) / WINDOW) * (w - 4), y = h / 2 - (th / max) * (h / 2);
        i ? ctx.lineTo(x, y) : ctx.moveTo(x, y);
      });
      ctx.stroke();
      const x = ((sim.time - t0) / WINDOW) * (w - 4), y = h / 2 - (sim.theta / max) * (h / 2);
      ctx.fillStyle = "#f2b441"; ctx.beginPath(); ctx.arc(Math.max(x, 3), y, 3.5, 0, 7); ctx.fill();
    };
    frame = requestAnimationFrame(draw);
    return () => cancelAnimationFrame(frame);
  }, [sim]);

  const ref = (k) => (node) => { if (node) el.current[k] = node; };
  const row = (label, key, initial) => (
    <div className="flex items-baseline justify-between py-1.5">
      <dt className="text-haze">{label}</dt>
      <dd ref={ref(key)} className="font-semibold tabular-nums">{initial}</dd>
    </div>
  );

  return (
    <div className="space-y-4">
      <dl className="text-sm">
        <div className="flex items-baseline justify-between py-1.5">
          <dt className="text-haze">Period from T = 2π√(L/g)</dt>
          <dd className="font-semibold tabular-nums">{formula.toFixed(2)} s</dd>
        </div>
        {row("Measured period", "period", "")}
        {row("Time", "time", "0.0 s")}
        {row("Full swings", "swings", "0")}
      </dl>
      <p ref={ref("diff")} className="text-xs leading-relaxed text-haze empty:hidden" />

      <div>
        <div className="text-sm text-haze">Angle over the last 10 seconds</div>
        <canvas ref={canvas} className="mt-2 h-20 w-full rounded-lg bg-black/30" aria-label="Graph of angle against time" role="img" />
      </div>

      <div className="space-y-2 text-sm">
        {[["ke", "Kinetic energy", "bg-marigold"], ["pe", "Potential energy", "bg-[#58c7ba]"]].map(([k, label, color]) => (
          <div key={k}>
            <div className="text-haze">{label}</div>
            <div className="mt-1 h-2 overflow-hidden rounded-full bg-white/10">
              <div ref={ref(k)} className={`h-full rounded-full ${color}`} />
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}
