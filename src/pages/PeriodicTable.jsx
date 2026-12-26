import React, { Suspense, lazy, memo, useCallback, useEffect, useMemo, useState } from "react";
import { ChevronLeft, ChevronRight, Search, X } from "lucide-react";
import { CATEGORY_BLURBS, CATEGORY_COLORS, CATEGORY_LABELS, ELEMENTS } from "../simulators/periodicTable/elements";
import { block, configuration, shells } from "../simulators/periodicTable/electrons";
import { Title, Segmented } from "../ui/controls";

// three.js is only downloaded when a student opens an element.
const AtomModel = lazy(() => import("../simulators/periodicTable/AtomModel"));

const ROW = { 1: 1, 2: 2, 3: 3, 4: 4, 5: 5, 6: 6, 7: 7, 8: 9, 9: 10 };

// Each way of colouring the table: which key an element falls under, plus
// the colours and names for those keys.
const VIEWS = {
  family: { label: "Family", key: (el) => el.cat, colors: CATEGORY_COLORS, names: CATEGORY_LABELS },
  state: {
    label: "State",
    key: (el) => el.phase,
    colors: { solid: "#8fb3c9", liquid: "#4fc3f7", gas: "#ffd27a", unknown: "#9fb1af" },
    names: { solid: "Solid", liquid: "Liquid", gas: "Gas", unknown: "Not known" },
  },
  block: {
    label: "Block",
    key: block,
    colors: { s: "#ff8f73", p: "#ffe08a", d: "#7fb9ee", f: "#f7a1b5" },
    names: { s: "s-block", p: "p-block", d: "d-block", f: "f-block" },
  },
};
const VIEW_OPTIONS = Object.entries(VIEWS).map(([id, v]) => ({ id, label: v.label }));

const Tile = memo(function Tile({ el, color, dimmed, onSelect, onHover }) {
  return (
    <button
      onClick={() => onSelect(el.num)}
      onPointerEnter={() => onHover(el.num)}
      onFocus={() => onHover(el.num)}
      aria-label={`${el.name}, atomic number ${el.num}`}
      style={{ gridRow: ROW[el.period], gridColumn: el.group, backgroundColor: color }}
      className={`relative flex aspect-[1/1.08] min-w-0 flex-col justify-between rounded-[5px] p-[7%] text-left text-[#06211f] transition-[opacity,transform] duration-200 hover:z-10 hover:scale-[1.16] focus-visible:z-10 ${dimmed ? "opacity-[.13]" : ""}`}
    >
      <span className="text-[clamp(8px,.68vw,11px)] font-medium leading-none tabular-nums">{el.num}</span>
      <span className="text-[clamp(15px,min(1.65vw,2.7dvh),27px)] font-semibold leading-none">{el.sym}</span>
      <span className="truncate text-[clamp(7px,.58vw,10px)] leading-tight">{el.name}</span>
    </button>
  );
});

function Config({ num }) {
  const { core, outer } = configuration(num);
  return (
    <span className="tabular-nums">
      {core && `[${core}] `}
      {outer.map(([s, n]) => (
        <span key={s} className="mr-1.5 inline-block">{s}<sup>{n}</sup></span>
      ))}
    </span>
  );
}

// Fills the natural gap at the top of the table with whatever the pointer
// is over.
function Preview({ el, color }) {
  return (
    <div className="hidden items-center gap-[1.4vw] overflow-hidden pl-[1.5vw] pr-4 md:flex" style={{ gridRow: "1 / 4", gridColumn: "3 / 13" }}>
      <span className="text-[clamp(48px,7.6vw,124px)] font-semibold leading-none" style={{ color }}>{el.sym}</span>
      <div className="min-w-0">
        <p className="text-[clamp(15px,1.7vw,26px)] font-semibold leading-tight">{el.name}</p>
        <p className="mt-1 text-[clamp(11px,.95vw,15px)] text-haze">Relative atomic mass {el.mass}</p>
        <p className="text-[clamp(11px,.95vw,15px)] text-haze"><Config num={el.num} /></p>
      </div>
    </div>
  );
}

function Details({ el, color, onClose, onStep }) {
  const counts = shells(el.num);
  const b = block(el);
  const rows = [
    ["Relative atomic mass", el.mass],
    ["Group", el.period > 7 ? "None (f-block series)" : el.group],
    ["Period", el.period > 7 ? el.period - 2 : el.period],
    ["Block", b],
    ["State at room temperature", el.phase === "unknown" ? "Not known" : el.phase[0].toUpperCase() + el.phase.slice(1)],
    ["Electron shells", counts.join(", ")],
    ["Configuration", <Config key="c" num={el.num} />],
  ];

  return (
    <aside role="dialog" aria-label={el.name} className="reveal fixed inset-0 z-30 overflow-y-auto bg-[#07292a] shadow-[-24px_0_60px_rgb(0_0_0/.45)] sm:left-auto sm:w-[400px]">
      <div className="sticky top-0 z-10 flex items-center justify-between p-3">
        <div className="flex gap-1">
          <button onClick={() => onStep(-1)} disabled={el.num === 1} aria-label="Previous element" className="btn-quiet px-2.5"><ChevronLeft className="h-5 w-5" /></button>
          <button onClick={() => onStep(1)} disabled={el.num === 118} aria-label="Next element" className="btn-quiet px-2.5"><ChevronRight className="h-5 w-5" /></button>
        </div>
        <button onClick={onClose} aria-label="Close" className="btn-quiet px-2.5"><X className="h-5 w-5" /></button>
      </div>

      <div className="-mt-10 h-[300px]">
        <Suspense fallback={<div className="flex h-full items-center justify-center text-sm text-haze">Loading atom&hellip;</div>}>
          <AtomModel el={el} color={color} />
        </Suspense>
      </div>

      <div className="px-5 pb-8">
        <div className="flex items-center gap-4">
          <span className="flex h-16 w-16 flex-shrink-0 items-center justify-center rounded-lg text-3xl font-semibold text-[#06211f]" style={{ backgroundColor: color }}>{el.sym}</span>
          <div>
            <h2 className="text-2xl font-semibold leading-tight">{el.name}</h2>
            <p className="text-sm text-haze">Element {el.num}, {CATEGORY_LABELS[el.cat].toLowerCase()}</p>
          </div>
        </div>
        <p className="mt-4 text-sm leading-relaxed text-haze">{CATEGORY_BLURBS[el.cat]}</p>
        <dl className="mt-4 divide-y divide-white/10 text-sm">
          {rows.map(([label, value]) => (
            <div key={label} className="flex items-baseline justify-between gap-6 py-2.5">
              <dt className="text-haze">{label}</dt>
              <dd className="text-right font-medium">{value}</dd>
            </div>
          ))}
        </dl>
        <p className="mt-4 text-xs leading-relaxed text-haze">
          <span className="text-coral">Protons</span> and <span className="text-mist">neutrons</span> sit in the nucleus, with
          electrons on shells around it. This is the simplified shell model used at school, and it isn't to scale. The
          neutron count is rounded from the average atomic mass.
        </p>
      </div>
    </aside>
  );
}

export default function PeriodicTable() {
  const [query, setQuery] = useState("");
  const [view, setView] = useState("family");
  const [filter, setFilter] = useState(null);
  const [selected, setSelected] = useState(null);
  const [hovered, setHovered] = useState(6);
  const v = VIEWS[view];

  const select = useCallback((n) => setSelected(n), []);
  const hover = useCallback((n) => setHovered(n), []);
  const step = useCallback((d) => setSelected((n) => Math.min(118, Math.max(1, n + d))), []);

  const q = query.trim().toLowerCase();
  const matches = useMemo(
    () => new Set(
      ELEMENTS.filter((el) =>
        (!q || el.name.toLowerCase().includes(q) || el.sym.toLowerCase().startsWith(q) || String(el.num) === q) &&
        (!filter || v.key(el) === filter)
      ).map((el) => el.num)
    ),
    [q, filter, v]
  );

  useEffect(() => {
    if (!selected) return;
    const onKey = (e) => {
      if (e.key === "Escape") setSelected(null);
      if (e.target.tagName === "INPUT") return;
      if (e.key === "ArrowRight") step(1);
      if (e.key === "ArrowLeft") step(-1);
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [selected, step]);

  const colorOf = (el) => v.colors[v.key(el)];
  const preview = ELEMENTS[(selected || hovered) - 1];
  const current = selected && ELEMENTS[selected - 1];

  return (
    <div className="min-h-[100dvh]">
      <div className="mx-auto flex max-w-[1500px] flex-col gap-4 px-3 py-3 md:px-5 md:py-5">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <Title syllabus="periodic">Periodic Table</Title>
          <div className="flex w-full gap-2 sm:w-auto">
            <label className="flex h-[42px] min-w-0 flex-1 items-center gap-2 rounded-xl bg-black/30 px-3 focus-within:ring-2 focus-within:ring-marigold sm:w-60">
              <Search className="h-4 w-4 flex-shrink-0 text-haze" />
              <input
                value={query} onChange={(e) => setQuery(e.target.value)}
                onKeyDown={(e) => e.key === "Enter" && matches.size && setSelected([...matches][0])}
                placeholder="Name, symbol or number" aria-label="Find an element"
                className="w-full min-w-0 bg-transparent text-sm outline-none placeholder:text-haze/70"
              />
            </label>
            <Segmented label="Colour by" options={VIEW_OPTIONS} value={view} onChange={(id) => { setView(id); setFilter(null); }} />
          </div>
        </div>

        <div className="no-scrollbar -mx-3 flex gap-1.5 overflow-x-auto px-3 md:mx-0 md:flex-wrap md:px-0">
          {Object.entries(v.names).map(([key, name]) => (
            <button
              key={key}
              onClick={() => setFilter(filter === key ? null : key)}
              aria-pressed={filter === key}
              className={`flex min-h-[32px] flex-shrink-0 items-center gap-2 rounded-lg px-2.5 text-xs transition-colors ${filter === key ? "bg-mist text-deep" : "text-haze hover:bg-white/10 hover:text-mist"}`}
            >
              <span className="h-3 w-3 rounded-[3px]" style={{ backgroundColor: v.colors[key] }} />
              {name}
            </button>
          ))}
        </div>

        {matches.size === 0 && <p className="text-sm text-marigold">No element matches "{query}". Try a symbol such as Fe.</p>}

        <div className="no-scrollbar -mx-3 overflow-x-auto px-3 py-2 md:mx-0 md:overflow-visible md:px-0">
          <div className="mx-auto grid min-w-[860px] gap-[3px]" style={{ width: "min(100%, calc((100dvh - 185px) * 1.66))", gridTemplateColumns: "repeat(18, minmax(0, 1fr))", gridTemplateRows: "repeat(7, auto) 14px repeat(2, auto)" }}>
            <Preview el={preview} color={colorOf(preview)} />
            {ELEMENTS.map((el) => (
              <Tile key={el.num} el={el} color={colorOf(el)} dimmed={!matches.has(el.num)} onSelect={select} onHover={hover} />
            ))}
            {[[6, "57 to 71"], [7, "89 to 103"]].map(([row, label]) => (
              <div key={row} style={{ gridRow: row, gridColumn: 3 }} className="flex items-center justify-center rounded-[5px] border border-dashed border-white/25 text-center text-[clamp(8px,.68vw,11px)] text-haze">
                {label}
              </div>
            ))}
          </div>
        </div>
      </div>

      {current && <Details el={current} color={CATEGORY_COLORS[current.cat]} onClose={() => setSelected(null)} onStep={step} />}
    </div>
  );
}
