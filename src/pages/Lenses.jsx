import React, { useState } from "react";
import SimCanvas from "../ui/SimCanvas";
import LabPage, { Facts } from "../ui/LabPage";
import Syllabus from "../ui/Syllabus";
import { Segmented, Slider } from "../ui/controls";
import Scene, { RAY_COLOURS } from "../simulators/lenses/Scene";
import { OBJECT, describe } from "../simulators/lenses/optics";

const LENSES = [{ id: "convex", label: "Convex" }, { id: "concave", label: "Concave" }];
const MODES = [{ id: "image", label: "Images" }, { id: "beam", label: "Parallel beam" }, { id: "eye", label: "The eye" }];
const SIGHTS = [{ id: "normal", label: "Normal" }, { id: "short", label: "Short sight" }, { id: "long", label: "Long sight" }];

// The object positions an exam asks about, as multiples of f.
const PLACES = [
  { at: 3, label: "Beyond 2F", use: "Camera, eye" },
  { at: 2, label: "At 2F", use: "Photocopier, same size" },
  { at: 1.5, label: "Between F and 2F", use: "Projector" },
  { at: 1, label: "At F", use: "Makes a parallel beam" },
  { at: 0.6, label: "Closer than F", use: "Magnifying glass" },
];

const EYES = {
  normal: "The cornea and lens bend light so that it meets exactly on the retina, where a sharp, inverted image forms.",
  short: "A short-sighted person can't see distant objects clearly. The light meets in front of the retina, so the image there is blurred.",
  long: "A long-sighted person can't see near objects clearly. The light reaches the retina before it has met, as if it would focus behind the eye.",
};
const FIXES = {
  short: "The diverging lens spreads the light a little first, so the eye brings it together further back, on the retina.",
  long: "The converging lens starts bringing the light together, so the eye can finish the job on the retina.",
};

const SYLLABUS = [
  { level: "O Level", code: "5054", ref: "3.2.3 points 1 and 2", text: "What converging and diverging lenses do to a parallel beam. Focal length, principal axis and principal focus." },
  { level: "O Level", code: "5054", ref: "3.2.3 points 3 to 5", text: "Ray diagrams for real and virtual images, linear magnification, and the magnifying glass." },
  { level: "O Level", code: "5054", ref: "3.2.3 points 6 and 7", text: "Normal, short-sighted and long-sighted eyes, and correcting them with lenses." },
];

export default function Lenses() {
  const [lens, setLens] = useState("convex");
  const [mode, setMode] = useState("image");
  const [length, setLength] = useState(15);
  const [u, setU] = useState(40);
  const [bundle, setBundle] = useState(false);
  const [sight, setSight] = useState("short");
  const [corrected, setCorrected] = useState(false);

  const convex = lens === "convex";
  const f = convex ? length : -length;
  const result = describe(u, f);
  const move = (cm) => setU(Math.round(Math.min(65, Math.max(5, cm))));
  const place = PLACES.find((p) => Math.abs(p.at * length - u) < 0.6);

  return (
    <LabPage
      title="Convex and Concave Lenses"
      hint={{ image: "Drag the candle along the bench.", beam: "Drag to look from another angle.", eye: "" }[mode]}
      scene={
        <SimCanvas camera={{ position: [1.8, 2.1, 9.4], fov: 40 }} shadows={false}>
          <Scene mode={mode} u={u} f={f} bundle={bundle} sight={sight} corrected={corrected && sight !== "normal"} onMove={move} />
        </SimCanvas>
      }
    >
      <Segmented label="Topic" options={MODES} value={mode} onChange={setMode} />

      {mode !== "eye" && (
        <>
          <Segmented label="Lens" options={LENSES} value={lens} onChange={setLens} className="mt-3" />
          <p className="mt-3 text-sm leading-relaxed text-haze">
            {convex ? "Thicker in the middle. It bends light inwards, so it is also called a converging lens." : "Thinner in the middle. It spreads light out, so it is also called a diverging lens."}
          </p>
          <div className="mt-4 space-y-4">
            {mode === "image" && <Slider label="Object distance" display={`${u} cm`} min={5} max={65} step={1} value={u} onChange={setU} />}
            <Slider label="Focal length" display={`${length} cm`} min={8} max={25} step={1} value={length} onChange={setLength} />
          </div>
        </>
      )}

      {mode === "image" && (
        <>
          <div className="mt-5 rounded-xl bg-black/25 p-4" aria-live="polite">
            <p className="text-lg font-semibold">
              {result.image ? `${result.kind}, ${result.way}, ${result.size}` : result.kind}
            </p>
            <div className="mt-1">
              {result.image ? (
                <Facts rows={[
                  ["Image distance", `${Math.abs(result.image.v).toFixed(1)} cm, ${result.image.real ? "far side" : "same side as object"}`],
                  ["Image length", `${Math.abs(result.image.height).toFixed(1)} cm`],
                  ["Linear magnification", `${Math.abs(result.image.height).toFixed(1)} ÷ ${OBJECT.toFixed(1)} = ${result.image.m.toFixed(2)}`],
                ]} />
              ) : <p className="text-sm text-haze">{result.detail}</p>}
            </div>
            {result.image && (result.image.m >= 6 || Math.abs(result.image.v) > 75) && <p className="mt-2 text-xs text-haze">The image is too far away or too large to show on this bench.</p>}
          </div>

          {convex ? (
            <div className="mt-4">
              <p className="mb-2 text-sm text-haze">Put the object</p>
              <div className="grid gap-1.5">
                {PLACES.map((p) => (
                  <button key={p.label} onClick={() => setU(Math.round(p.at * length))} aria-pressed={place === p} className={`flex min-h-[38px] items-center justify-between gap-3 rounded-lg px-3 text-left text-sm transition-colors ${place === p ? "bg-mist text-deep" : "bg-white/5 hover:bg-white/10"}`}>
                    <span className="font-medium">{p.label}</span>
                    <span className={`text-xs ${place === p ? "" : "text-haze"}`}>{p.use}</span>
                  </button>
                ))}
              </div>
            </div>
          ) : (
            <p className="mt-4 text-sm leading-relaxed text-haze">Wherever you put the object, a concave lens gives a virtual, upright, diminished image between the lens and F.</p>
          )}

          <Segmented label="Rays" options={[{ id: false, label: "Ray diagram" }, { id: true, label: "Cone of light" }]} value={bundle} onChange={setBundle} className="mt-4" />
          {bundle ? (
            <p className="mt-3 text-sm leading-relaxed text-haze">Light from one point spreads over the whole lens, and all of it {result.image?.real ? "meets again at one point of the image." : "leaves as if it came from one point."}</p>
          ) : (
            <ul className="mt-3 space-y-2 text-sm text-haze">
              {[["parallel", convex ? "Parallel to the axis, then through F on the far side" : "Parallel to the axis, then spreads as if from F"], ["centre", "Through the centre of the lens, not bent"], ["focus", convex ? "Through F (or from it), then parallel to the axis" : "Aimed at F on the far side, then parallel to the axis"]].map(([id, text]) => (
                <li key={id} className="flex gap-3"><span className="mt-2 h-1 w-5 flex-shrink-0 rounded-full" style={{ backgroundColor: RAY_COLOURS[id] }} />{text}</li>
              ))}
              <li>Dashed lines aren't real light. They show where rays seem to come from.</li>
            </ul>
          )}
        </>
      )}

      {mode === "beam" && (
        <p className="mt-5 rounded-xl bg-black/25 p-4 text-sm leading-relaxed">
          {convex
            ? `Rays parallel to the principal axis all pass through one point, the principal focus. Its distance from the centre of the lens is the focal length, ${length} cm. A more curved lens has a shorter focal length.`
            : `Rays parallel to the principal axis spread out as if they came from one point on the near side, the principal focus. It is ${length} cm from the lens, and no light really passes through it, so it is a virtual focus.`}
        </p>
      )}

      {mode === "eye" && (
        <>
          <Segmented label="Eyesight" options={SIGHTS} value={sight} onChange={(s) => { setSight(s); setCorrected(false); }} className="mt-3" />
          <p className="mt-4 text-sm leading-relaxed">{EYES[sight]}</p>
          {sight !== "normal" && (
            <>
              <button onClick={() => setCorrected(!corrected)} aria-pressed={corrected} className={`${corrected ? "btn-quiet" : "btn-primary"} mt-4 w-full`}>
                {corrected ? "Take the lens away" : `Add a ${sight === "short" ? "concave (diverging)" : "convex (converging)"} lens`}
              </button>
              {corrected && <p className="reveal mt-4 rounded-xl bg-[#58c7ba]/15 p-4 text-sm leading-relaxed">{FIXES[sight]}</p>}
            </>
          )}
          <p className="mt-4 text-xs leading-relaxed text-haze">The eye is drawn as a simple model, not to scale with the lens.</p>
        </>
      )}

      <Syllabus items={SYLLABUS} note="Lenses aren't in the Cambridge AS and A Level Physics syllabus (9702), so this simulator is for O Level. The syllabus asks you to find images by drawing ray diagrams; the lens formula isn't in it." />
    </LabPage>
  );
}
