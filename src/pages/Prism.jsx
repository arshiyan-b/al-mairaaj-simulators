import React, { useMemo, useState } from "react";
import SimCanvas from "../ui/SimCanvas";
import LabPage, { Facts } from "../ui/LabPage";
import Syllabus from "../ui/Syllabus";
import { Segmented, Slider } from "../ui/controls";
import Scene, { setUp } from "../simulators/prism/Scene";
import { GLASS, NAMES, SPREAD, colourOf, yellowIndex } from "../simulators/prism/optics";

const MODES = [{ id: "split", label: "Split light" }, { id: "rejoin", label: "Two prisms" }, { id: "reflect", label: "Reflect" }];
const GLASSES = Object.entries(GLASS).map(([id, g]) => ({ id, label: g.label }));
const deg = (r) => (r * 180) / Math.PI;
const css = (nm) => `rgb(${colourOf(nm).map((c) => Math.round(c * 255)).join(" ")})`;
const nameOf = (nm) => (nm >= 625 ? "Red" : nm >= 592 ? "Orange" : nm >= 568 ? "Yellow" : nm >= 500 ? "Green" : nm >= 455 ? "Blue" : nm >= 428 ? "Indigo" : "Violet");

const SYLLABUS = [
  { level: "O Level", code: "5054", ref: "3.2.4", text: "Dispersion of white light by a glass prism, and the seven colours in order of frequency and wavelength." },
  { level: "O Level", code: "5054", ref: "3.2.2", text: "Refraction, refractive index as sin i ÷ sin r, critical angle, total internal reflection, and n = 1 ÷ sin c." },
  { level: "AS Level", code: "9702", ref: "7.4", text: "Visible light covers wavelengths of about 400 to 700 nm in free space, and every colour travels at the same speed there." },
];

export default function Prism() {
  const [mode, setMode] = useState("split");
  const [apex, setApex] = useState(60);
  const [incidence, setIncidence] = useState(50);
  const [glass, setGlass] = useState("crown");
  const [n, setN] = useState(1.5);
  const [white, setWhite] = useState(true);
  const [nm, setNm] = useState(650);
  const [angles, setAngles] = useState(true);

  const options = useMemo(() => ({ mode, apex, incidence, glass: GLASS[glass], n }), [mode, apex, incidence, glass, n]);
  const setup = useMemo(() => setUp(options), [options]);
  const { main, light } = setup;
  const index = mode === "reflect" ? n : yellowIndex(GLASS[glass]);
  const critical = deg(Math.asin(1 / index));
  const first = main.events[0], last = main.events[main.events.length - 1];
  const turned = Math.abs(deg(Math.atan2(light.dir[1], light.dir[0]) - Math.atan2(main.dir[1], main.dir[0])));
  const slanted = main.events.find((e) => e.type !== "in");

  return (
    <LabPage
      title="Prism"
      hint="Drag to look around. Pinch or scroll to zoom."
      scene={
        <SimCanvas camera={{ position: [1.4, 1.5, 9.2], fov: 40 }} shadows={false}>
          <Scene options={options} setup={setup} white={white} nm={nm} angles={angles} />
        </SimCanvas>
      }
    >
      <Segmented label="Experiment" options={MODES} value={mode} onChange={setMode} />

      <p className="mt-4 text-sm leading-relaxed">
        {mode === "split" && "Light slows down in glass, so it bends (refracts) as it enters and leaves. Violet slows the most and bends the most; red the least. That spreads white light into its colours, which is called dispersion."}
        {mode === "rejoin" && "A second prism the other way up bends every colour back by the same amount. The colours leave parallel and overlap, so you see white again. This shows the colours were in the white light all along, and the prism didn't add them."}
        {mode === "reflect" && (main.reflected
          ? "The light meets the slanted face at 45°, which is more than the critical angle. None of it gets out: it is all reflected. Periscopes, binoculars and bicycle reflectors use this instead of a mirror."
          : "The critical angle is now more than 45°, so the light refracts out through the slanted face instead of being totally internally reflected.")}
      </p>

      <div className="mt-5 space-y-4">
        {mode === "reflect" ? (
          <Slider label="Refractive index" display={n.toFixed(2)} min={1.2} max={1.9} step={0.01} value={n} onChange={setN} />
        ) : (
          <>
            <Slider label="Angle of incidence" display={`${incidence}°`} min={20} max={80} step={1} value={incidence} onChange={setIncidence} />
            {mode === "split" && <Slider label="Angle of the prism" display={`${apex}°`} min={30} max={70} step={1} value={apex} onChange={setApex} />}
            <Segmented label="Glass" options={GLASSES} value={glass} onChange={setGlass} />
            <Segmented label="Light" options={[{ id: true, label: "White light" }, { id: false, label: "One colour" }]} value={white} onChange={setWhite} />
            {!white && (
              <div className="reveal">
                <Slider label="Wavelength" display={<span className="flex items-center gap-2"><span className="h-3 w-3 rounded-full" style={{ backgroundColor: css(nm) }} />{nm} nm, {nameOf(nm).toLowerCase()}</span>} min={400} max={700} step={5} value={nm} onChange={setNm} />
                <p className="mt-2 text-xs leading-relaxed text-haze">Light of a single wavelength is monochromatic. The prism bends it but can't split it further.</p>
              </div>
            )}
          </>
        )}
        <label className="flex cursor-pointer items-center justify-between text-sm">
          <span className="text-haze">Show normals and angles</span>
          <input type="checkbox" checked={angles} onChange={(e) => setAngles(e.target.checked)} className="h-5 w-5 accent-marigold" />
        </label>
      </div>

      <div className="mt-4">
        <Facts rows={
          mode === "reflect"
            ? [["Angle inside, at the slanted face", `${deg(slanted.before).toFixed(0)}°`], ["Critical angle, sin c = 1 ÷ n", `${critical.toFixed(1)}°`], ["Result", main.reflected ? "Total internal reflection" : "Refracts out"]]
            : [
                ["Angle of incidence, i", `${deg(first.before).toFixed(1)}°`],
                ["Angle of refraction, r", `${deg(first.after).toFixed(1)}°`],
                ["Refractive index, sin i ÷ sin r", index.toFixed(2)],
                ...(mode === "split" ? [["Critical angle", `${critical.toFixed(1)}°`], main.reflected ? ["At the second face", "Totally reflected"] : ["Leaves at", `${deg(last.after).toFixed(1)}°`], ...(main.reflected ? [] : [["Turned through in total", `${turned.toFixed(1)}°`]])] : [["Turned through in total", `${turned.toFixed(1)}°`]]),
              ]
        } />
      </div>
      {mode !== "reflect" && (
        <p className="mt-2 text-xs leading-relaxed text-haze">Angles are for yellow light. Real glass separates the colours by only a degree or two, so the spread is drawn {SPREAD} times wider here.</p>
      )}

      {mode === "split" && (
        <table className="mt-5 w-full text-sm">
          <caption className="mb-2 text-left font-semibold">The visible spectrum</caption>
          <thead className="text-xs text-haze"><tr><th className="pb-1 text-left font-normal">Colour</th><th className="pb-1 text-right font-normal">Wavelength</th><th className="pb-1 text-right font-normal">Frequency</th></tr></thead>
          <tbody>
            {NAMES.map(([name, w]) => (
              <tr key={name} className="border-t border-white/10">
                <td className="py-1.5"><span className="flex items-center gap-2.5"><span className="h-3 w-3 rounded-full" style={{ backgroundColor: css(w) }} />{name}</span></td>
                <td className="py-1.5 text-right tabular-nums">{w} nm</td>
                <td className="py-1.5 text-right tabular-nums">{(2998 / w).toFixed(1)} × 10¹⁴ Hz</td>
              </tr>
            ))}
          </tbody>
          <tfoot><tr><td colSpan={3} className="pt-2 text-xs leading-relaxed text-haze">Red has the longest wavelength and lowest frequency; violet the shortest wavelength and highest frequency. Values are typical, as the colours blend into each other.</td></tr></tfoot>
        </table>
      )}

      <Syllabus items={SYLLABUS} note="Prisms and refraction aren't in the AS and A Level Physics syllabus (9702). At AS Level, light is split with a diffraction grating instead (8.4)." />
    </LabPage>
  );
}
