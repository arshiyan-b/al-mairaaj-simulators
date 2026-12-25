// One entry per simulator. The UUID must match that row's `uuid` column in
// the main app's `simulators` table so that `page_path`
// (https://simulators.almairaaj.com/<uuid>) resolves correctly.
//
// Components are lazy-loaded so visiting one simulator never downloads
// another's code (the periodic table, for example, doesn't need three.js
// until an atom is opened). Everything listed here also appears on the
// home page.

import { lazy } from "react";

export const SIMULATOR_LIST = [
  {
    uuid: "355fda60-acdc-11f1-8cc0-842afd7f38b4",
    title: "Solar System",
    subject: "Physics",
    blurb: "Fly to any planet and compare its size, day and year.",
    thumb: "/thumbs/solar-system.webp",
    Component: lazy(() => import("./pages/SolarSystem")),
  },
  {
    uuid: "b7accae3-a806-46f3-be44-99061ee4178c",
    title: "Cell Structure Laboratory",
    subject: "Biology",
    blurb: "Open up a plant or animal cell, then test yourself on it.",
    thumb: "/thumbs/cell-structure.webp",
    Component: lazy(() => import("./pages/CellStructure")),
  },
  {
    uuid: "355fd863-acdc-11f1-8cc0-842afd7f38b4",
    title: "Periodic Table",
    subject: "Chemistry",
    blurb: "All 118 elements, with a 3D model of every atom's shells.",
    thumb: "/thumbs/periodic-table.webp",
    Component: lazy(() => import("./pages/PeriodicTable")),
  },
  {
    uuid: "47f6a2e6-eb57-4cf4-876c-3b1428cef091",
    title: "Pendulum",
    subject: "Physics",
    blurb: "Change length, gravity and drag, and measure the period.",
    thumb: "/thumbs/pendulum.webp",
    Component: lazy(() => import("./pages/Pendulum")),
  },
];

const SIMULATORS = Object.fromEntries(SIMULATOR_LIST.map((s) => [s.uuid, s]));

export default SIMULATORS;
