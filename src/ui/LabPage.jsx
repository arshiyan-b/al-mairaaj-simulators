import React from "react";
import { Title } from "./controls";

/**
 * A 3D scene with its controls beside it. On phones the scene stays pinned
 * at the top while the controls scroll underneath.
 */
export default function LabPage({ title, syllabus, hint, scene, overlay, children }) {
  return (
    <div className="relative w-full lg:h-[100dvh] lg:overflow-hidden">
      <div className="sticky top-0 z-10 h-[46dvh] w-full overflow-hidden lg:absolute lg:inset-0 lg:h-full">
        {scene}
        <div className="pointer-events-none absolute left-3 right-3 top-3 md:left-5 md:top-5">
          <Title syllabus={syllabus}>{title}</Title>
          {hint && <p className="mt-3 hidden max-w-xs text-sm text-haze sm:block">{hint}</p>}
        </div>
        {overlay && <div className="pointer-events-none absolute inset-x-3 bottom-3 lg:bottom-5 lg:left-5 lg:right-[400px]">{overlay}</div>}
      </div>
      <div className="panel relative rounded-none p-5 lg:absolute lg:bottom-5 lg:right-5 lg:top-5 lg:z-20 lg:w-[360px] lg:overflow-y-auto lg:rounded-2xl">
        {children}
      </div>
    </div>
  );
}

export function Facts({ rows }) {
  return (
    <dl className="divide-y divide-white/10 text-sm">
      {rows.map(([label, value]) => (
        <div key={label} className="flex items-baseline justify-between gap-4 py-2">
          <dt className="text-haze">{label}</dt>
          <dd className="text-right font-semibold tabular-nums">{value}</dd>
        </div>
      ))}
    </dl>
  );
}
