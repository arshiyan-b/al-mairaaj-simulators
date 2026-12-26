import React from "react";
import { Link } from "react-router-dom";
import { ChevronLeft } from "lucide-react";
import Syllabus from "./Syllabus";

/** Every simulator's heading. `syllabus` is its key in lib/syllabus.js. */
export function Title({ children, syllabus, className = "" }) {
  return (
    <div className={`flex items-center gap-3 ${className}`}>
      <Link
        to="/"
        aria-label="All simulators"
        title="All simulators"
        className="pointer-events-auto flex h-10 w-10 flex-shrink-0 items-center justify-center rounded-xl bg-abyss/80 ring-1 ring-white/10 transition-colors hover:bg-deep"
      >
        <ChevronLeft className="h-5 w-5" />
      </Link>
      <h1 className="min-w-0 text-xl font-semibold leading-tight sm:text-2xl">{children}</h1>
      <Syllabus topic={syllabus} />
    </div>
  );
}

export function Segmented({ options, value, onChange, label, className = "" }) {
  return (
    <div role="group" aria-label={label} className={`flex rounded-xl bg-black/30 p-1 ${className}`}>
      {options.map(({ id, label: text, icon: Icon }) => (
        <button
          key={id}
          onClick={() => onChange(id)}
          aria-pressed={value === id}
          className={`flex min-h-[34px] flex-1 items-center justify-center gap-1.5 whitespace-nowrap rounded-lg px-3 text-[13px] font-medium transition-colors ${
            value === id ? "bg-mist text-deep" : "text-haze hover:text-mist"
          }`}
        >
          {Icon && <Icon className="h-4 w-4" />}
          {text}
        </button>
      ))}
    </div>
  );
}

export function Slider({ label, value, display, min, max, step, onChange }) {
  const fill = ((value - min) / (max - min)) * 100;
  return (
    <label className="block">
      <span className="flex items-baseline justify-between text-sm">
        <span className="text-haze">{label}</span>
        <span className="font-semibold tabular-nums">{display}</span>
      </span>
      <input
        type="range" className="range mt-1" style={{ "--fill": `${fill}%` }}
        min={min} max={max} step={step} value={value}
        onChange={(e) => onChange(parseFloat(e.target.value))}
      />
    </label>
  );
}
