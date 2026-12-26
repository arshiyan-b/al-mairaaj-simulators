import React from "react";

/** Which exam points a simulator covers. `items`: { level, code, ref, text } */
export default function Syllabus({ items, note }) {
  return (
    <section className="mt-6 border-t border-white/10 pt-5">
      <h2 className="font-semibold">In your Cambridge syllabus</h2>
      <ul className="mt-3 space-y-3 text-sm">
        {items.map((i) => (
          <li key={i.code + i.ref}>
            <span className="font-medium text-marigold">{i.level} {i.code}, {i.ref}</span>
            <span className="mt-0.5 block leading-relaxed text-haze">{i.text}</span>
          </li>
        ))}
      </ul>
      {note && <p className="mt-3 text-xs leading-relaxed text-haze">{note}</p>}
    </section>
  );
}
