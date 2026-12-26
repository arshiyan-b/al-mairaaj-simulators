import React, { useEffect, useState } from "react";
import { Tag } from "lucide-react";

import Cell3DScene from "../simulators/cellStructure/Cell3DScene";
import InfoPanel from "../simulators/cellStructure/InfoPanel";
import LearnMode from "../simulators/cellStructure/LearnMode";
import QuizMode from "../simulators/cellStructure/QuizMode";
import ReferencePanel from "../simulators/cellStructure/ReferencePanel";
import { getOrganellesForCell } from "../simulators/cellStructure/data";
import { Title, Segmented } from "../ui/controls";

const CELLS = [{ id: "plant", label: "Plant" }, { id: "animal", label: "Animal" }];
const LEVELS = [{ id: "o-level", label: "O Level" }, { id: "a-level", label: "A Level" }];
const MODES = [
  { id: "explore", label: "Explore" },
  { id: "learn", label: "Learn" },
  { id: "test", label: "Test" },
  { id: "compare", label: "Compare" },
];

export default function CellStructure() {
  const [cellType, setCellType] = useState("plant");
  const [level, setLevel] = useState("o-level");
  const [mode, setMode] = useState("explore");
  const [selectedId, setSelectedId] = useState(null);
  const [labels, setLabels] = useState(false);

  const organelles = getOrganellesForCell(cellType, level);
  const selected = organelles.find((o) => o.id === selectedId) || null;
  const change = (set) => (value) => {
    set(value);
    setSelectedId(null);
  };
  // On phones the panel scrolls under the model; start each structure at the top.
  useEffect(() => {
    if (selectedId) window.scrollTo({ top: 0 });
  }, [selectedId]);
  const exploring = mode === "explore" || mode === "compare";

  return (
    <div className="flex min-h-[100dvh] flex-col lg:h-[100dvh] lg:flex-row">
      {/* Model */}
      <div className="sticky top-0 z-10 h-[50dvh] flex-shrink-0 overflow-hidden lg:relative lg:h-full lg:flex-1">
        <Cell3DScene
          cellType={cellType} level={level} selectedId={selectedId} onSelect={setSelectedId}
          showLabels={labels && exploring} labelHover={exploring}
        />

        <div className="pointer-events-none absolute left-3 right-3 top-3 flex items-start justify-between gap-3 md:left-5 md:right-5 md:top-5">
          <Title syllabus="cell">Cell Structure Laboratory</Title>
          {exploring && (
            <button onClick={() => setLabels(!labels)} aria-pressed={labels} className={`pointer-events-auto ${labels ? "btn-primary" : "btn-quiet !bg-abyss/80"} px-3 sm:px-4`}>
              <Tag className="h-4 w-4" />
              <span className="sr-only sm:not-sr-only">Labels</span>
            </button>
          )}
        </div>

        <div className="absolute bottom-3 left-3 right-3 flex justify-between gap-2 md:bottom-5 md:left-5 md:right-5">
          <Segmented label="Cell type" options={CELLS} value={cellType} onChange={change(setCellType)} className="!bg-abyss/80" />
          <Segmented label="Level" options={LEVELS} value={level} onChange={change(setLevel)} className="!bg-abyss/80" />
        </div>
      </div>

      {/* Study panel */}
      <div className="relative flex-1 bg-[#07292a] p-4 lg:w-[400px] lg:flex-none lg:overflow-y-auto lg:p-5">
        <Segmented label="Mode" options={MODES.map((m) => ({ ...m }))} value={mode} onChange={change(setMode)} />

        <div className="mt-4">
          {mode === "explore" &&
            (selected ? (
              <InfoPanel organelle={selected} level={level} onClose={() => setSelectedId(null)} />
            ) : (
              <>
                <p className="text-sm text-haze">Tap a structure in the model, or pick one here. Drag to turn the cell.</p>
                <ul className="mt-3 divide-y divide-white/10">
                  {organelles.map((o) => (
                    <li key={o.id}>
                      <button onClick={() => setSelectedId(o.id)} className="flex w-full items-start gap-3 rounded-lg px-2 py-3 text-left transition-colors hover:bg-white/5">
                        <span className="mt-1 h-3 w-3 flex-shrink-0 rounded-full" style={{ backgroundColor: SWATCH[o.id] || o.color }} />
                        <span>
                          <span className="block text-sm font-medium">{o.name}</span>
                          <span className="mt-0.5 block text-xs leading-relaxed text-haze">{o.function}</span>
                        </span>
                      </button>
                    </li>
                  ))}
                </ul>
              </>
            ))}

          {mode === "learn" && <LearnMode cellType={cellType} level={level} selectedId={selectedId} onSelectRequest={setSelectedId} />}
          {mode === "test" && <QuizMode level={level} />}
          {mode === "compare" && (
            <ReferencePanel
              level={level}
              onFocusOrganelle={(o) => {
                setMode("explore");
                if (!o.cellTypes.includes(cellType)) setCellType(o.cellTypes[0]);
                setSelectedId(o.id);
              }}
            />
          )}
        </div>
      </div>
    </div>
  );
}

// These two are drawn lighter in the model than their data colour.
const SWATCH = { cytoplasm: "#8fc3d6", wall: "#83a68e" };
