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
  {
    uuid: "8ad04ab7-aba8-445d-87d5-3dcefe8e0ac9",
    title: "Hard Disk Drive",
    subject: "Computer Science",
    blurb: "Take a drive apart, then watch it find, read and write data.",
    thumb: "/thumbs/hard-disk.webp",
    Component: lazy(() => import("./pages/HardDisk")),
  },
  {
    uuid: "652b58ca-e660-4045-8cc7-b1d9ce55ce88",
    title: "Optical Storage",
    subject: "Computer Science",
    blurb: "See how a laser reads CDs, DVDs and Blu-ray discs.",
    thumb: "/thumbs/optical-storage.webp",
    Component: lazy(() => import("./pages/OpticalStorage")),
  },
  {
    uuid: "fe3ccefc-7dd4-4c80-b233-48a28a5ba205",
    title: "Network Topologies",
    subject: "Computer Science",
    blurb: "Send messages across bus, ring, star and mesh networks, then break them.",
    thumb: "/thumbs/network-topologies.webp",
    Component: lazy(() => import("./pages/NetworkTopologies")),
  },
  {
    uuid: "77793358-669c-4b60-9045-b710924dc65b",
    title: "Convex and Concave Lenses",
    subject: "Physics",
    blurb: "Move an object, see its image form, and correct eyesight.",
    thumb: "/thumbs/lenses.webp",
    Component: lazy(() => import("./pages/Lenses")),
  },
  {
    uuid: "72e05cf1-31f4-4271-a00d-58f9947b7f7c",
    title: "Prism",
    subject: "Physics",
    blurb: "Split white light into colours, then join them back together.",
    thumb: "/thumbs/prism.webp",
    Component: lazy(() => import("./pages/Prism")),
  },
];

const SIMULATORS = Object.fromEntries(SIMULATOR_LIST.map((s) => [s.uuid, s]));

export default SIMULATORS;
