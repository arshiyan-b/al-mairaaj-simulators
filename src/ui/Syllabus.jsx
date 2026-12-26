import React, { useEffect, useRef, useState } from "react";
import { createPortal } from "react-dom";
import { BookOpen, X } from "lucide-react";
import { BOARDS, CODES, SYLLABUS } from "../lib/syllabus";

const KEY = "syllabus-class";
const findBoard = (classId) => BOARDS.find((b) => b.classes.some((c) => c.id === classId));

// The class a student picks is remembered for every simulator.
function savedClass() {
  try {
    const id = localStorage.getItem(KEY);
    if (findBoard(id)) return id;
  } catch { /* storage can be blocked */ }
  return BOARDS[0].classes[0].id;
}

// Points grouped under their chapter, in the order they were written.
const chapters = (points) => [...new Set(points.map(([chapter]) => chapter))].map((c) => [c, points.filter((p) => p[0] === c)]);

/** The "Syllabus" button beside every simulator's title, and its panel. */
export default function Syllabus({ topic }) {
  const [open, setOpen] = useState(false);
  return (
    <>
      <button
        onClick={() => setOpen(true)}
        aria-haspopup="dialog"
        className="pointer-events-auto flex h-10 flex-shrink-0 items-center gap-2 rounded-xl bg-abyss/80 px-3 text-sm font-medium ring-1 ring-white/10 transition-colors hover:bg-deep"
      >
        <BookOpen className="h-4 w-4 text-marigold" aria-hidden="true" /> Syllabus
      </button>
      {open && createPortal(<Panel topic={topic} onClose={() => setOpen(false)} />, document.body)}
    </>
  );
}

function Panel({ topic, onClose }) {
  const dialog = useRef(null);
  const [classId, setClassId] = useState(savedClass);
  const board = findBoard(classId);
  const level = board.classes.find((c) => c.id === classId);
  const { subject, at } = SYLLABUS[topic];
  const { points, none, note } = at[classId];
  const code = CODES[subject][classId];

  useEffect(() => { dialog.current.showModal(); }, []);

  const pick = (id) => {
    setClassId(id);
    try { localStorage.setItem(KEY, id); } catch { /* not remembered, still works */ }
  };

  return (
    <dialog
      ref={dialog}
      aria-labelledby="syllabus-title"
      onClose={onClose}
      onKeyDown={(e) => e.stopPropagation()} // Esc closes this panel only
      onClick={(e) => e.target === dialog.current && dialog.current.close()}
      className="reveal m-0 ml-auto h-[100dvh] max-h-none w-full max-w-none overflow-y-auto bg-[#07292a] p-0 text-mist shadow-[-24px_0_60px_rgb(0_0_0/.45)] backdrop:bg-black/50 sm:w-[430px]"
    >
      <div className="min-h-full p-5">
        <div className="flex items-start justify-between gap-3">
          <h2 id="syllabus-title" className="text-xl font-semibold">In your syllabus</h2>
          <button onClick={() => dialog.current.close()} aria-label="Close" className="-mr-2 -mt-1 rounded-lg p-2 text-haze hover:bg-white/10 hover:text-mist">
            <X className="h-5 w-5" />
          </button>
        </div>

        <Choice label="Examination board" options={BOARDS} value={board.id} onChange={(id) => pick(BOARDS.find((b) => b.id === id).classes[0].id)} />
        <Choice label="Class" options={board.classes} value={classId} onChange={pick} />

        <div key={classId} className="reveal mt-6" aria-live="polite">
          <h3 className="text-lg font-semibold leading-snug">{board.name} {level.full ?? level.label} {subject}</h3>
          {level.grades && <p className="text-sm text-haze">{level.grades}</p>}
          <p className="mt-1 text-sm">{code ? <>Subject code <strong className="font-semibold text-marigold">{code}</strong></> : <span className="text-haze">AKUEB's syllabus doesn't give a subject code.</span>}</p>

          {none && <p className="mt-4 rounded-xl bg-white/5 p-4 text-sm leading-relaxed">{none}</p>}
          {none && points.length > 0 && <p className="mt-5 text-sm text-haze">Closest points</p>}
          {chapters(points).map(([chapter, rows]) => (
            <section key={chapter} className="mt-5">
              <h4 className="text-sm font-semibold">{chapter}</h4>
              <ul className="mt-1 divide-y divide-white/10">
                {rows.map(([, ref, text]) => (
                  <li key={ref} className="py-3">
                    <span className="font-medium text-marigold">{ref}</span>
                    <span className="mt-1 block text-sm leading-relaxed">{text}</span>
                  </li>
                ))}
              </ul>
            </section>
          ))}
          {note && <p className="mt-3 text-sm leading-relaxed text-haze">{note}</p>}
        </div>

        <p className="mt-6 border-t border-white/10 pt-4 text-xs leading-relaxed text-haze">
          Boards update their syllabuses, so check the numbers against the one for your exam year.
        </p>
      </div>
    </dialog>
  );
}

function Choice({ label, options, value, onChange }) {
  return (
    <div className="mt-5">
      <p className="mb-2 text-sm text-haze">{label}</p>
      <div role="group" aria-label={label} className="flex rounded-xl bg-black/30 p-1">
        {options.map((o) => (
          <button
            key={o.id}
            onClick={() => onChange(o.id)}
            aria-pressed={value === o.id}
            className={`min-h-[38px] flex-1 whitespace-nowrap rounded-lg px-2 text-sm font-medium transition-colors ${value === o.id ? "bg-mist text-deep" : "text-haze hover:text-mist"}`}
          >
            {o.label}
          </button>
        ))}
      </div>
    </div>
  );
}
