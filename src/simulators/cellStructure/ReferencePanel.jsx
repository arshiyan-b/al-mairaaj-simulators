import React, { useState } from "react";
import { Check, Minus } from "lucide-react";
import { ORGANELLES, GLOSSARY } from "./data";

const COMPARISON_IDS = [
  "membrane", "wall", "cytoplasm", "nucleus", "mitochondria", "ribosomes",
  "chloroplast", "vacuole", "golgi", "roughER", "smoothER", "lysosome", "centriole",
];

export default function ReferencePanel({ level, onFocusOrganelle }) {
  const [tab, setTab] = useState("compare");

  const rows = COMPARISON_IDS
    .map((id) => ORGANELLES.find((o) => o.id === id))
    .filter((o) => o && (level === "a-level" || o.level === "core"));

  const terms = GLOSSARY.filter((g) => level === "a-level" || g.level === "core");

  return (
    <div className="">
      <div className="mb-4 flex gap-1 rounded-lg border border-white/10 bg-black/30 p-1 w-fit">
        {[
          { id: "compare", label: "Plant vs Animal" },
          { id: "glossary", label: "Glossary" },
        ].map((t) => (
          <button
            key={t.id}
            onClick={() => setTab(t.id)}
            className={`rounded px-3 py-1.5 text-xs font-medium transition ${
              tab === t.id ? "bg-mist text-deep" : "text-haze hover:text-mist"
            }`}
          >
            {t.label}
          </button>
        ))}
      </div>

      {tab === "compare" && (
        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs">
            <thead>
              <tr className="border-b border-white/10 text-haze">
                <th className="py-2 pr-4 font-normal">Structure</th>
                <th className="py-2 pr-4 text-center font-normal">Animal</th>
                <th className="py-2 font-normal text-center">Plant</th>
              </tr>
            </thead>
            <tbody>
              {rows.map((o) => (
                <tr
                  key={o.id}
                  onClick={() => onFocusOrganelle(o)}
                  className="cursor-pointer border-b border-white/10 transition hover:bg-black/30/60"
                >
                  <td className="py-2.5 pr-4 font-medium text-mist">{o.name}</td>
                  <td className="py-2.5 pr-4 text-center">
                    {o.cellTypes.includes("animal") ? (
                      <Check className="mx-auto h-3.5 w-3.5 text-[#7fdccf]" />
                    ) : (
                      <Minus className="mx-auto h-3.5 w-3.5 text-white/25" />
                    )}
                  </td>
                  <td className="py-2.5 text-center">
                    {o.cellTypes.includes("plant") ? (
                      <Check className="mx-auto h-3.5 w-3.5 text-[#7fdccf]" />
                    ) : (
                      <Minus className="mx-auto h-3.5 w-3.5 text-white/25" />
                    )}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
          <p className="mt-3 text-xs text-haze">Tap a row to see that structure in the model.</p>
        </div>
      )}

      {tab === "glossary" && (
        <div className="space-y-3">
          {terms.map((g) => (
            <div key={g.term}>
              <div className="text-sm font-semibold text-mist">{g.term}</div>
              <div className="text-sm leading-relaxed text-haze">{g.definition}</div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
