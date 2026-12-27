import React from "react";
import { Link } from "react-router-dom";
import { Atom, Cpu, FlaskConical, Leaf } from "lucide-react";
import { SIMULATOR_LIST, SUBJECTS } from "../simulatorRegistry";

const ICONS = { Physics: Atom, Chemistry: FlaskConical, Biology: Leaf, "Computer Science": Cpu };
const GROUPS = SUBJECTS.map((subject) => ({ subject, id: subject.toLowerCase().replace(/ /g, "-"), Icon: ICONS[subject], items: SIMULATOR_LIST.filter((s) => s.subject === subject) }));

export default function Home() {
  return (
    <main className="mx-auto min-h-screen max-w-6xl px-5 pb-16 pt-10 sm:px-8">
      <h1 className="text-3xl font-semibold sm:text-4xl">Al Mairaaj simulators</h1>
      <p className="mt-2 max-w-xl text-haze">Experiments you can run from your phone or laptop.</p>

      <nav aria-label="Subjects" className="no-scrollbar sticky top-0 z-10 -mx-5 mt-6 flex gap-2 overflow-x-auto bg-abyss px-5 py-3 sm:-mx-8 sm:px-8">
        {GROUPS.map(({ subject, id, Icon, items }) => (
          <a key={id} href={`#${id}`} className="flex min-h-[40px] flex-shrink-0 items-center gap-2 rounded-xl bg-white/10 px-4 text-sm font-medium transition-colors hover:bg-white/20">
            <Icon className="h-4 w-4 text-marigold" aria-hidden="true" /> {subject} <span className="text-haze">{items.length}</span>
          </a>
        ))}
      </nav>

      {GROUPS.map(({ subject, id, items }) => (
        <section key={id} id={id} aria-labelledby={`${id}-title`} className="scroll-mt-20 pt-8">
          <h2 id={`${id}-title`} className="text-2xl font-semibold">{subject}</h2>
          <ul className="mt-4 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
            {items.map((sim) => (
              <li key={sim.slug}>
                <Link to={`/${sim.slug}`} className="block h-full overflow-hidden rounded-2xl bg-[#07292a] ring-1 ring-white/10 hover:ring-marigold">
                  <img src={sim.thumb} alt="" width="960" height="540" loading="lazy" className="aspect-[16/9] w-full object-cover" />
                  <div className="p-4">
                    <h3 className="text-lg font-semibold leading-snug">{sim.title}</h3>
                    <p className="mt-1 text-sm text-haze">{sim.blurb}</p>
                  </div>
                </Link>
              </li>
            ))}
          </ul>
        </section>
      ))}
    </main>
  );
}
