import React from "react";
import { Link } from "react-router-dom";
import { SIMULATOR_LIST } from "../simulatorRegistry";

export default function Home() {
  return (
    <main className="mx-auto flex min-h-screen max-w-5xl flex-col px-5 py-10 sm:px-8">
      <h1 className="text-3xl font-semibold sm:text-4xl">Al Mairaaj simulators</h1>
      <p className="mt-2 max-w-xl text-haze">Experiments you can run from your phone or laptop.</p>

      <ul className="mt-8 grid gap-4 sm:grid-cols-2">
        {SIMULATOR_LIST.map((sim) => (
          <li key={sim.uuid}>
            <Link to={`/${sim.uuid}`} className="group block overflow-hidden rounded-2xl bg-[#07292a] ring-1 ring-white/10 hover:ring-marigold">
              <img src={sim.thumb} alt="" width="960" height="540" loading="lazy" className="aspect-[16/9] w-full object-cover" />
              <div className="p-5">
                <h2 className="text-xl font-semibold">{sim.title}</h2>
                <p className="mt-1 text-sm text-haze">{sim.blurb}</p>
                <p className="mt-3 text-sm text-marigold">{sim.subject}</p>
              </div>
            </Link>
          </li>
        ))}
      </ul>
    </main>
  );
}
