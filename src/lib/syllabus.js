// Where each simulator's topic appears in every board and class we teach.
//
// `at` is keyed by class id (see BOARDS). Each class has `points`, a list of
// [reference, what it covers], and may have:
//   none: a sentence saying the topic isn't in that syllabus. Any points
//         are then the closest related ones.
//   note: something worth knowing beside the points.
//
// References come from the boards' own documents: AKU-EB syllabuses 2025,
// Pearson 4PH1, 4SS0 (whose numbers 4BI1 and 4CH1 share), WPH and XCP01/YCP01,
// and Cambridge 5054 (3.2), 9702 (7 and 8), 2210 and 9618.
// TOPIC_LEVEL lists the rest, which still have to be compared with the
// document. They only name the topic, never a single point.
export const TOPIC_LEVEL = {
  "caie-o": ["solar", "pendulum", "cell", "periodic"],
  "caie-igcse": ["solar", "pendulum", "lenses", "prism", "cell", "periodic", "disk"],
  "caie-a": ["solar", "pendulum", "cell", "periodic"],
  "pearson-igcse": ["disk"],
  "pearson-a": ["cell", "periodic"],
};

export const BOARDS = [
  { id: "caie", label: "CAIE", name: "Cambridge", classes: [
    { id: "caie-o", label: "O Level" },
    { id: "caie-igcse", label: "IGCSE" },
    { id: "caie-a", label: "AS & A Level" },
  ] },
  { id: "akueb", label: "AKUEB", name: "AKUEB", classes: [
    { id: "ssc", label: "SSC", grades: "Grades IX and X" },
    { id: "hssc", label: "HSSC", grades: "Grades XI and XII" },
  ] },
  { id: "pearson", label: "Pearson", name: "Pearson Edexcel", classes: [
    { id: "pearson-igcse", label: "IGCSE", full: "International GCSE" },
    { id: "pearson-a", label: "A Level", full: "International A Level" },
  ] },
];

/** Subject codes; AKUEB doesn't use them. */
export const CODES = {
  Physics: { "caie-o": "5054", "caie-igcse": "0625", "caie-a": "9702", "pearson-igcse": "4PH1", "pearson-a": "YPH11" },
  Biology: { "caie-o": "5090", "caie-igcse": "0610", "caie-a": "9700", "pearson-igcse": "4BI1", "pearson-a": "YBI11" },
  Chemistry: { "caie-o": "5070", "caie-igcse": "0620", "caie-a": "9701", "pearson-igcse": "4CH1", "pearson-a": "YCH11" },
  "Computer Science": { "caie-o": "2210", "caie-igcse": "0478", "caie-a": "9618", "pearson-igcse": "4CP0", "pearson-a": "YCP01" },
};

const EARTH_AND_SPACE = { points: [["6.1", "The Earth and the Solar System: the planets in order, their orbits around the Sun, and how gravity keeps them there."]] };
const TIMING_SWINGS = { points: [["1.1", "Measuring: timing many swings of a pendulum to work out the time for one."]] };
const PERIODIC_TOPICS = { points: [
  ["2.2", "Atomic structure: protons, neutrons, electrons and shells."],
  ["8", "The Periodic Table: groups, periods and trends, Group I, Group VII, transition elements and noble gases."],
] };

export const SYLLABUS = {
  solar: { subject: "Physics", at: {
    "caie-o": EARTH_AND_SPACE,
    "caie-igcse": EARTH_AND_SPACE,
    "caie-a": { points: [["13", "Gravitational fields: gravity as the force behind circular orbits, and how field strength falls with distance."]] },
    ssc: { none: "The Solar System isn't in SSC Physics.", points: [["3.1.3, Grade IX", "Gravitational field strength, which is different on each planet."]] },
    hssc: { points: [
      ["11.2.1 and 11.2.2, Grade XII", "Gravitational field strength, and finding it with g = GM ÷ r²."],
      ["11.3.1, Grade XII", "Circular orbits in a gravitational field."],
      ["11.3.2 and 11.3.3, Grade XII", "Geostationary satellites and how they move."],
    ] },
    "pearson-igcse": { points: [
      ["8.2", "Where the Solar System sits: a small part of the Milky Way."],
      ["8.3", "Why gravity is stronger or weaker on other planets and the Moon."],
      ["8.4 and 8.5", "Gravity as the cause of orbits, and how the orbits of planets, moons and comets differ."],
      ["8.6", "Orbital speed from the radius and time period of an orbit."],
    ] },
    "pearson-a": { points: [
      ["Unit 5, 155 to 157", "Gravitational field strength and Newton's law of gravitation."],
      ["Unit 5, 160", "Using those laws to explain orbits."],
    ] },
  } },

  pendulum: { subject: "Physics", at: {
    "caie-o": TIMING_SWINGS,
    "caie-igcse": TIMING_SWINGS,
    "caie-a": { points: [
      ["17.1 and 17.2", "Simple harmonic motion, and the energy changes during a swing."],
      ["17.3", "Damping. Turn up the air resistance to see it."],
    ] },
    ssc: { points: [
      ["11.1.1, Grade X", "Amplitude, frequency and time period."],
      ["11.1.2, Grade X", "What the time period of a pendulum depends on."],
      ["11.1.3, Grade X", "Working out the time period in problems."],
    ] },
    hssc: { points: [
      ["7.4.1, Grade XI", "Why a pendulum's swing is simple harmonic motion."],
      ["7.4.2 and 7.4.3, Grade XI", "Deriving the time period formula and using it."],
      ["7.5.3, Grade XI", "Kinetic and potential energy during a swing."],
      ["7.8.1 and 7.8.3, Grade XI", "Damped swings and their graphs."],
    ] },
    "pearson-igcse": { none: "Pendulums aren't in this syllabus.", points: [["3.3 and 3.6", "Time period and frequency, taught through waves. A pendulum is a simple way to see both."]] },
    "pearson-a": { points: [
      ["Unit 5, 143 and 144", "The condition for simple harmonic motion, and its equations."],
      ["Unit 5, 145", "The time period of a simple pendulum, T = 2π√(l ÷ g)."],
      ["Unit 5, 150", "Damping, and where the energy goes."],
    ] },
  } },

  lenses: { subject: "Physics", at: {
    "caie-o": { note: "You find images by drawing ray diagrams. The lens formula isn't in this syllabus.", points: [
      ["3.2.3, points 1 and 2", "What converging and diverging lenses do to a parallel beam. Focal length, principal axis and principal focus."],
      ["3.2.3, points 3 to 5", "Ray diagrams for real and virtual images, linear magnification, and the magnifying glass."],
      ["3.2.3, points 6 and 7", "Normal, short-sighted and long-sighted eyes, and correcting them with lenses."],
    ] },
    "caie-igcse": { points: [["3.2.3", "Thin lenses: focal length, ray diagrams, real and virtual images, and correcting eyesight."]] },
    "caie-a": { none: "Lenses aren't in this syllabus.", points: [] },
    ssc: { points: [
      ["13.5.1, Grade X", "What each kind of lens does to a parallel beam."],
      ["13.5.2 and 13.5.3, Grade X", "Images for objects at different distances, and telling real from virtual."],
      ["13.5.4, Grade X", "Finding the image with the lens formula."],
      ["13.7.2, Grade X", "One lens as a magnifying glass."],
      ["13.8.1 to 13.8.3, Grade X", "Short and long sight, and the lenses that correct them."],
    ] },
    hssc: { none: "Lenses aren't in HSSC Physics. They are taught in SSC, Grade X.", points: [] },
    "pearson-igcse": { none: "Lenses aren't in this syllabus.", points: [["3.16", "Drawing rays as they refract, which is what happens at each surface of a lens."]] },
    "pearson-a": { none: "Lenses aren't in this syllabus.", points: [["Unit 2, 45", "The law of refraction, which is what makes a lens bend light."]] },
  } },

  prism: { subject: "Physics", at: {
    "caie-o": { points: [
      ["3.2.4", "Dispersion of white light by a glass prism, and the seven colours in order of frequency and wavelength."],
      ["3.2.2", "Refraction, refractive index as sin i ÷ sin r, critical angle, total internal reflection, and n = 1 ÷ sin c."],
    ] },
    "caie-igcse": { points: [
      ["3.2.4", "Dispersion: how a prism splits white light into seven colours."],
      ["3.2.2", "Refraction, refractive index, critical angle and total internal reflection."],
    ] },
    "caie-a": { none: "Prisms and refraction aren't in this syllabus.", points: [
      ["7.4", "Visible light covers wavelengths of about 400 to 700 nm in free space."],
      ["8.4", "Splitting light with a diffraction grating instead."],
    ] },
    ssc: { points: [
      ["13.2.1 to 13.2.3, Grade X", "Refraction, its laws, and refractive index problems."],
      ["13.2.5, Grade X", "The path of light through a glass prism."],
      ["13.3.1 and 13.3.3, Grade X", "Dispersion, and the seven colours in order."],
      ["13.4.1 to 13.4.4, Grade X", "Total internal reflection and the critical angle."],
    ] },
    hssc: { none: "Prisms and refraction aren't in HSSC Physics. They are taught in SSC, Grade X.", points: [["9.4.2, Grade XI", "Splitting light with a diffraction grating instead."]] },
    "pearson-igcse": { note: "The word dispersion isn't in this syllabus, but the order of the colours is.", points: [
      ["3.11", "The visible colours in order of wavelength and frequency."],
      ["3.17", "The practical on refraction, which uses triangular prisms."],
      ["3.18 and 3.19", "Refractive index from sin i and sin r, and measuring it for glass."],
      ["3.20 to 3.22", "Total internal reflection in prisms, and the critical angle."],
    ] },
    "pearson-a": { note: "Prisms and dispersion aren't named in this syllabus.", points: [
      ["Unit 2, 45", "The law of refraction, and refractive index as n = c ÷ v."],
      ["Unit 2, 46 and 47", "The critical angle, and predicting total internal reflection."],
      ["Unit 2, 48", "Measuring the refractive index of a solid."],
    ] },
  } },

  cell: { subject: "Biology", at: {
    "caie-o": { points: [["1.1", "Cell structure: the parts of plant and animal cells and what each one does."]] },
    "caie-igcse": { points: [["2.1", "Cell structure: the parts of plant, animal and bacterial cells and what each one does."]] },
    "caie-a": { note: "Switch the simulator to A Level to see the extra organelles.", points: [
      ["1.1", "The microscope in cell studies: magnification and resolution."],
      ["1.2", "Cells as the basic units of living organisms: organelles and their functions, in plant and animal cells."],
    ] },
    ssc: { note: "SSC includes organelles that the simulator shows under A Level, so switch it to A Level.", points: [
      ["4.2.1, Grade IX", "The structure and job of each organelle."],
      ["4.2.2, Grade IX", "Comparing plant with animal cells, and prokaryotic with eukaryotic cells."],
      ["4.2.3, Grade IX", "What happens to a cell when an organelle stops working properly."],
    ] },
    hssc: { note: "Switch the simulator to A Level to see the extra organelles.", points: [
      ["3.3.2, Grade XI", "The structure, make-up and job of each organelle."],
      ["3.3.3, Grade XI", "Comparing animal and plant cells."],
      ["3.3.4 and 3.3.5, Grade XI", "How organelles work together, and what happens when one fails."],
    ] },
    "pearson-igcse": { points: [
      ["2.2 and 2.3", "The parts of a cell and the job each one does."],
      ["2.4", "How plant and animal cells are alike and different."],
    ] },
    "pearson-a": { note: "Switch the simulator to A Level to see the extra organelles.", points: [["Unit 2, Topic 3", "Cell structure: organelles and their functions."]] },
  } },

  periodic: { subject: "Chemistry", at: {
    "caie-o": PERIODIC_TOPICS,
    "caie-igcse": PERIODIC_TOPICS,
    "caie-a": { points: [
      ["1", "Atomic structure: sub-shells, electronic configurations and ionisation energy."],
      ["9", "Periodicity across the Periodic Table."],
      ["10, 11 and 28", "Group 2, Group 17 and the transition elements."],
    ] },
    ssc: { points: [
      ["3.1.1 to 3.1.4, Grade IX", "Protons, neutrons and electrons, and drawing the first 20 atoms."],
      ["3.5.1, Grade IX", "Electron shells and sub-shells for the first 20 elements."],
      ["4.1.2 to 4.1.5, Grade IX", "Groups, periods, families, and the s, p, d and f blocks."],
      ["4.3.1 to 4.3.6, Grade IX", "Alkali metals, alkaline earth metals, halogens, noble gases and transition metals."],
    ] },
    hssc: { points: [
      ["2.8.1 to 2.8.3, Grade XI", "The rules for filling orbitals, and writing electronic configurations."],
      ["11.1.1 and 11.1.2, Grade XII", "The s, p, d and f blocks, and finding an element's place from its configuration."],
      ["11.1.3, Grade XII", "Periodic trends and their exceptions."],
      ["12.1.1 and 12.1.2, Grade XII", "Configurations of the transition metals, with chromium and copper as exceptions."],
    ] },
    "pearson-igcse": { points: [
      ["1.14 to 1.17", "Atoms, sub-atomic particles, isotopes and relative atomic mass."],
      ["1.18", "How the table is arranged by atomic number into groups and periods."],
      ["1.21", "Telling metals from non-metals by their position."],
    ] },
    "pearson-a": { points: [["Unit 1, Topic 2", "Atomic structure and the Periodic Table: configurations, blocks and periodic trends."]] },
  } },

  disk: { subject: "Computer Science", at: {
    "caie-o": { points: [["3.3", "Secondary storage. How magnetic storage works: platters divided into tracks and sectors, with data read and written using electromagnets."]] },
    "caie-igcse": { points: [["3.3", "Data storage: how magnetic storage works, compared with optical and solid state."]] },
    "caie-a": { points: [
      ["3.1", "The principal operations of a magnetic hard disk, and the need for secondary storage."],
      ["5.1", "Utility software, including defragmentation. See the Files tab."],
    ] },
    ssc: { note: "Tracks, sectors and defragmentation aren't named in this syllabus.", points: [
      ["1.2.3, Grade IX", "Storage devices compared by cost, capacity, access time and technology, with the hard disk as the magnetic example."],
      ["1.5.1, Grade IX", "Utility programs as a kind of system software."],
    ] },
    hssc: { none: "Hard disks aren't in HSSC Computer Science. They are taught in SSC, Grade IX.", points: [["11.8.1, Grade XII", "Why programs need to read from and write to a disk, taught with Python files."]] },
    "pearson-igcse": { points: [["Computers topic, hardware", "Secondary storage, and how data is stored on magnetic, optical and solid state devices."]] },
    "pearson-a": { note: "This syllabus is new, for teaching from September 2026. It doesn't name hard disks.", points: [["Unit 1, 1.1.6", "The memory hierarchy, with secondary storage for keeping data long term."]] },
  } },
};
