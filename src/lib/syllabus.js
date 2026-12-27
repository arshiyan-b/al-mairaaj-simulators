// Where each simulator's topic appears in every board and class we teach.
//
// `at` is keyed by class id (see BOARDS). Each class has `points`, a list of
// [chapter, point numbers, what they cover], and may have:
//   none: a sentence saying the topic isn't in that syllabus. Any points
//         are then the closest related ones.
//   note: something worth knowing beside the points.
//
// Every number was read in the board's own document:
//   Cambridge, exams 2026 to 2028: 5054, 5070, 5090, 2210, 0625, 0620, 0610, 0478
//   Cambridge, exams 2025 to 2027: 9700, 9701, 9702. Exams 2026: 9618
//   AKU-EB syllabuses 2025, SSC and HSSC
//   Pearson International GCSE 4PH1, 4CP0, and 4SS0, whose numbers 4BI1 and
//   4CH1 share. International A Level 2018 (sciences) and 2026 (computing)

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
    { id: "pearson-a", label: "International A Level" },
  ] },
];

/** Subject codes. AKUEB's syllabuses don't give any. */
export const CODES = {
  Physics: { "caie-o": "5054", "caie-igcse": "0625", "caie-a": "9702", "pearson-igcse": "4PH1", "pearson-a": "XPH11 (AS), YPH11 (A Level)" },
  Biology: { "caie-o": "5090", "caie-igcse": "0610", "caie-a": "9700", "pearson-igcse": "4BI1", "pearson-a": "XBI11 (AS), YBI11 (A Level)" },
  Chemistry: { "caie-o": "5070", "caie-igcse": "0620", "caie-a": "9701", "pearson-igcse": "4CH1", "pearson-a": "XCH11 (AS), YCH11 (A Level)" },
  "Computer Science": { "caie-o": "2210", "caie-igcse": "0478", "caie-a": "9618", "pearson-igcse": "4CP0", "pearson-a": "XCP01 (AS), YCP01 (A Level)" },
};

const HARDWARE = "Chapter 3: Hardware";
const NO_BULLET_NUMBERS = "Cambridge doesn't number the bullets in this syllabus, so they are counted from the top of each section.";
const NEW_IAL = "This syllabus is new, for teaching from September 2026.";

export const SYLLABUS = {
  solar: { subject: "Physics", at: {
    "caie-o": { points: [
      ["Chapter 6: Space physics", "6.1.1, points 1 and 2", "The Earth's orbit, and average orbital speed as v = 2πr ÷ T."],
      ["Chapter 6: Space physics", "6.1.2, point 1", "What the Solar System contains, with the eight planets in order."],
      ["Chapter 6: Space physics", "6.1.2, points 2 and 3", "Comparing the planets from data, including gravity at the surface."],
      ["Chapter 6: Space physics", "6.1.2, points 4 to 6", "The Sun's gravity keeps the planets in orbit, and planets further out move more slowly."],
    ] },
    "caie-igcse": { points: [
      ["Chapter 6: Space physics", "6.1.1, Core points 1 to 3", "Day and night, the year and the month."],
      ["Chapter 6: Space physics", "6.1.1, Supplement point 4", "Average orbital speed as v = 2πr ÷ T."],
      ["Chapter 6: Space physics", "6.1.2, Core points 1 and 2", "The planets in order, and why the inner ones are rocky and the outer ones are gas."],
      ["Chapter 6: Space physics", "6.1.2, Core points 5 and 6", "The Sun's gravity keeps the planets in orbit."],
      ["Chapter 6: Space physics", "6.1.2, Supplement points 8 and 9", "Comparing planets from data. Planets further out move more slowly."],
    ] },
    "caie-a": { points: [
      ["Topic 13: Gravitational fields", "13.2, points 2 and 3", "Newton's law of gravitation, and gravity as the force behind circular orbits."],
      ["Topic 13: Gravitational fields", "13.2, point 4", "Geostationary satellites."],
      ["Topic 13: Gravitational fields", "13.3, points 1 and 2", "Gravitational field strength with g = GM ÷ r²."],
    ] },
    ssc: { none: "The Solar System isn't in SSC Physics.", points: [["Topic 3: Dynamics (Grade IX)", "3.1.3", "Gravitational field strength, which is different on each planet."]] },
    hssc: { points: [
      ["Topic 11: Gravitation (Grade XII)", "11.2.1 and 11.2.2", "Gravitational field strength, and finding it with g = GM ÷ r²."],
      ["Topic 11: Gravitation (Grade XII)", "11.3.1", "Circular orbits in a gravitational field."],
      ["Topic 11: Gravitation (Grade XII)", "11.3.2 and 11.3.3", "Geostationary satellites and how they move."],
    ] },
    "pearson-igcse": { points: [
      ["Section 8: Astrophysics", "8.2", "Where the Solar System sits: a small part of the Milky Way."],
      ["Section 8: Astrophysics", "8.3", "Why gravity is stronger or weaker on other planets and the Moon."],
      ["Section 8: Astrophysics", "8.4 and 8.5", "Gravity as the cause of orbits, and how the orbits of planets, moons and comets differ."],
      ["Section 8: Astrophysics", "8.6", "Orbital speed from the radius and time period of an orbit."],
    ] },
    "pearson-a": { points: [
      ["Unit 5, 5.6: Astrophysics and Cosmology", "Points 155 to 157", "Gravitational field strength and Newton's law of gravitation."],
      ["Unit 5, 5.6: Astrophysics and Cosmology", "Point 160", "Using those laws to explain orbits."],
    ] },
  } },

  pendulum: { subject: "Physics", at: {
    "caie-o": { points: [["Chapter 1: Motion, forces and energy", "1.1, point 4", "Timing many swings of a pendulum to work out the time for one."]] },
    "caie-igcse": { points: [["Chapter 1: Motion, forces and energy", "1.1, Core point 3", "Timing many swings of a pendulum to work out the time for one."]] },
    "caie-a": { note: "This syllabus doesn't name the simple pendulum. For small swings it is an example of simple harmonic motion.", points: [
      ["Topic 17: Oscillations", "17.1, points 1 to 3", "Amplitude, period and frequency, and the condition for simple harmonic motion."],
      ["Topic 17: Oscillations", "17.1, point 5", "Graphs of displacement, velocity and acceleration."],
      ["Topic 17: Oscillations", "17.2, points 1 and 2", "How kinetic and potential energy change during a swing."],
      ["Topic 17: Oscillations", "17.3, points 1 and 2", "Damping. Turn up the air resistance to see it."],
    ] },
    ssc: { points: [
      ["Topic 11: Wave Motion (Grade X)", "11.1.1", "Amplitude, frequency and time period."],
      ["Topic 11: Wave Motion (Grade X)", "11.1.2", "What the time period of a pendulum depends on."],
      ["Topic 11: Wave Motion (Grade X)", "11.1.3", "Working out the time period in problems."],
    ] },
    hssc: { points: [
      ["Topic 7: Oscillations (Grade XI)", "7.4.1", "Why a pendulum's swing is simple harmonic motion."],
      ["Topic 7: Oscillations (Grade XI)", "7.4.2 and 7.4.3", "Deriving the time period formula and using it."],
      ["Topic 7: Oscillations (Grade XI)", "7.5.3", "Kinetic and potential energy during a swing."],
      ["Topic 7: Oscillations (Grade XI)", "7.8.1 and 7.8.3", "Damped swings and their graphs."],
    ] },
    "pearson-igcse": { none: "Pendulums aren't in this syllabus.", points: [["Section 3: Waves", "3.3 and 3.6", "Time period and frequency, taught through waves. A pendulum is a simple way to see both."]] },
    "pearson-a": { points: [
      ["Unit 5, 5.5: Oscillations", "Points 143 and 144", "The condition for simple harmonic motion, and its equations."],
      ["Unit 5, 5.5: Oscillations", "Point 145", "The time period of a simple pendulum, T = 2π√(l ÷ g)."],
      ["Unit 5, 5.5: Oscillations", "Point 150", "Damping, and where the energy goes."],
    ] },
  } },

  lenses: { subject: "Physics", at: {
    "caie-o": { note: "You find images by drawing ray diagrams. The lens formula isn't in this syllabus.", points: [
      ["Chapter 3: Waves", "3.2.3, points 1 and 2", "What converging and diverging lenses do to a parallel beam. Focal length, principal axis and principal focus."],
      ["Chapter 3: Waves", "3.2.3, points 3 to 5", "Ray diagrams for real and virtual images, linear magnification, and the magnifying glass."],
      ["Chapter 3: Waves", "3.2.3, points 6 and 7", "Normal, short-sighted and long-sighted eyes, and correcting them with lenses."],
    ] },
    "caie-igcse": { points: [
      ["Chapter 3: Waves", "3.2.3, Core points 1 and 2", "What converging and diverging lenses do to a parallel beam, with focal length and principal focus."],
      ["Chapter 3: Waves", "3.2.3, Core points 3 to 5", "Ray diagrams for real images, and describing an image: its size, which way up it is, and real or virtual."],
      ["Chapter 3: Waves", "3.2.3, Supplement points 6 and 7", "Ray diagrams for virtual images, and the magnifying glass."],
      ["Chapter 3: Waves", "3.2.3, Supplement point 8", "Correcting short and long sight with lenses."],
    ] },
    "caie-a": { none: "Lenses aren't in this syllabus.", points: [] },
    ssc: { points: [
      ["Topic 13: Geometrical Optics (Grade X)", "13.5.1", "What each kind of lens does to a parallel beam."],
      ["Topic 13: Geometrical Optics (Grade X)", "13.5.2 and 13.5.3", "Images for objects at different distances, and telling real from virtual."],
      ["Topic 13: Geometrical Optics (Grade X)", "13.5.4", "Finding the image with the lens formula."],
      ["Topic 13: Geometrical Optics (Grade X)", "13.7.2", "One lens as a magnifying glass."],
      ["Topic 13: Geometrical Optics (Grade X)", "13.8.1 to 13.8.3", "Short and long sight, and the lenses that correct them."],
    ] },
    hssc: { none: "Lenses aren't in HSSC Physics. They are taught in SSC, Grade X, Topic 13.", points: [] },
    "pearson-igcse": { none: "Lenses aren't in this syllabus.", points: [["Section 3: Waves", "3.16", "Drawing rays as they refract, which is what happens at each surface of a lens."]] },
    "pearson-a": { none: "Lenses aren't in this syllabus.", points: [["Unit 2, 2.3: Waves", "Point 45", "The law of refraction, which is what makes a lens bend light."]] },
  } },

  prism: { subject: "Physics", at: {
    "caie-o": { points: [
      ["Chapter 3: Waves", "3.2.4, points 1 and 2", "Dispersion of white light by a glass prism, and the seven colours in order of frequency and wavelength."],
      ["Chapter 3: Waves", "3.2.2, points 1 and 2", "The angles of incidence and refraction, and refractive index as sin i ÷ sin r."],
      ["Chapter 3: Waves", "3.2.2, points 4 and 5", "The critical angle, total internal reflection, and n = 1 ÷ sin c."],
    ] },
    "caie-igcse": { points: [
      ["Chapter 3: Waves", "3.2.4, Core points 1 and 2", "Dispersion by a glass prism, and the seven colours in order."],
      ["Chapter 3: Waves", "3.2.4, Supplement point 3", "Light of one frequency is monochromatic. Choose One colour to see it."],
      ["Chapter 3: Waves", "3.2.2, Core points 4 and 5", "The critical angle and total internal reflection."],
      ["Chapter 3: Waves", "3.2.2, Supplement points 6 to 8", "Refractive index, n = sin i ÷ sin r, and n = 1 ÷ sin c."],
    ] },
    "caie-a": { none: "Prisms and refraction aren't in this syllabus.", points: [
      ["Topic 7: Waves", "7.4, point 3", "Visible light covers wavelengths of about 400 to 700 nm in free space."],
      ["Topic 8: Superposition", "8.4, points 1 and 2", "Splitting light with a diffraction grating instead."],
    ] },
    ssc: { points: [
      ["Topic 13: Geometrical Optics (Grade X)", "13.2.1 to 13.2.3", "Refraction, its laws, and refractive index problems."],
      ["Topic 13: Geometrical Optics (Grade X)", "13.2.5", "The path of light through a glass prism."],
      ["Topic 13: Geometrical Optics (Grade X)", "13.3.1 and 13.3.3", "Dispersion, and the seven colours in order."],
      ["Topic 13: Geometrical Optics (Grade X)", "13.4.1 to 13.4.4", "Total internal reflection and the critical angle."],
    ] },
    hssc: { none: "Prisms and refraction aren't in HSSC Physics. They are taught in SSC, Grade X, Topic 13.", points: [["Topic 9: Physical Optics (Grade XI)", "9.4.2", "Splitting light with a diffraction grating instead."]] },
    "pearson-igcse": { note: "The word dispersion isn't in this syllabus, but the order of the colours is.", points: [
      ["Section 3: Waves", "3.11", "The visible colours in order of wavelength and frequency."],
      ["Section 3: Waves", "3.17", "The practical on refraction, which uses triangular prisms."],
      ["Section 3: Waves", "3.18 and 3.19", "Refractive index from sin i and sin r, and measuring it for glass."],
      ["Section 3: Waves", "3.20 to 3.22", "Total internal reflection in prisms, and the critical angle."],
    ] },
    "pearson-a": { note: "Prisms and dispersion aren't named in this syllabus.", points: [
      ["Unit 2, 2.3: Waves", "Point 45", "The law of refraction, and refractive index as n = c ÷ v."],
      ["Unit 2, 2.3: Waves", "Points 46 and 47", "The critical angle, and predicting total internal reflection."],
      ["Unit 2, 2.3: Waves", "Point 48", "Measuring the refractive index of a solid."],
    ] },
  } },

  cell: { subject: "Biology", at: {
    "caie-o": { points: [
      ["Chapter 1: Cells", "1.1, point 3", "The parts of an animal cell."],
      ["Chapter 1: Cells", "1.1, point 4", "The parts of a plant cell."],
      ["Chapter 1: Cells", "1.1, point 6", "What each part does."],
    ] },
    "caie-igcse": { points: [
      ["Chapter 2: Organisation of the organism", "2.1, Core point 1", "Comparing plant and animal cells."],
      ["Chapter 2: Organisation of the organism", "2.1, Core points 3 and 4", "Recognising each part, and what it does."],
    ] },
    "caie-a": { note: "Switch the simulator to A Level to see the extra organelles.", points: [
      ["Topic 1: Cell structure", "1.2, point 1", "Recognising the organelles, and their structure and function."],
      ["Topic 1: Cell structure", "1.2, point 3", "Comparing typical plant and animal cells."],
      ["Topic 1: Cell structure", "1.1, point 5", "Resolution and magnification in light and electron microscopes."],
    ] },
    ssc: { note: "SSC includes organelles that the simulator shows under A Level, so switch it to A Level.", points: [
      ["Topic 4: Cells and Tissues (Grade IX)", "4.2.1", "The structure and job of each organelle."],
      ["Topic 4: Cells and Tissues (Grade IX)", "4.2.2", "Comparing plant with animal cells, and prokaryotic with eukaryotic cells."],
      ["Topic 4: Cells and Tissues (Grade IX)", "4.2.3", "What happens to a cell when an organelle stops working properly."],
    ] },
    hssc: { note: "Switch the simulator to A Level to see the extra organelles.", points: [
      ["Topic 3: The Cell (Grade XI)", "3.3.2", "The structure, make-up and job of each organelle."],
      ["Topic 3: The Cell (Grade XI)", "3.3.3", "Comparing animal and plant cells."],
      ["Topic 3: The Cell (Grade XI)", "3.3.4 and 3.3.5", "How organelles work together, and what happens when one fails."],
    ] },
    "pearson-igcse": { points: [
      ["Section 2(b): Cell structure", "2.2 and 2.3", "The parts of a cell and the job each one does."],
      ["Section 2(b): Cell structure", "2.4", "How plant and animal cells are alike and different."],
    ] },
    "pearson-a": { note: "Switch the simulator to A Level to see the extra organelles.", points: [
      ["Unit 2, Topic 3: Cell Structure, Reproduction and Development", "3.3 (i) and (ii)", "The organelles of eukaryotic cells and what they do."],
      ["Unit 2, Topic 3: Cell Structure, Reproduction and Development", "3.4", "How the rough endoplasmic reticulum and Golgi apparatus move proteins."],
      ["Unit 2, Topic 4: Plant Structure and Function, Biodiversity and Conservation", "4.1 (i) and (ii)", "The parts found in plant cells, compared with animal cells."],
    ] },
  } },

  periodic: { subject: "Chemistry", at: {
    "caie-o": { points: [
      ["Chapter 2: Atoms, elements and compounds", "2.2, points 1 to 4", "Protons, neutrons and electrons, proton number and mass number."],
      ["Chapter 2: Atoms, elements and compounds", "2.2, points 5 and 6", "Electron shells for the first 20 elements, and how they give the group and period."],
      ["Chapter 8: The Periodic Table", "8.1, points 1 to 5", "How the elements are arranged, and predicting properties from position."],
      ["Chapter 8: The Periodic Table", "8.2, point 1", "Group I, the alkali metals."],
      ["Chapter 8: The Periodic Table", "8.3, points 1 and 2", "Group VII, the halogens."],
      ["Chapter 8: The Periodic Table", "8.4, points 1 to 3, and 8.5, points 1 and 2", "Transition elements and noble gases."],
    ] },
    "caie-igcse": { points: [
      ["Chapter 2: Atoms, elements and compounds", "2.2, Core points 1 to 4", "Protons, neutrons and electrons, proton number and mass number."],
      ["Chapter 2: Atoms, elements and compounds", "2.2, Core points 5 and 6", "Electron shells for the first 20 elements, and how they give the group and period."],
      ["Chapter 8: The Periodic Table", "8.1, Core points 1 to 5", "How the elements are arranged, and predicting properties from position."],
      ["Chapter 8: The Periodic Table", "8.2, Core point 1", "Group I, the alkali metals."],
      ["Chapter 8: The Periodic Table", "8.3, Core points 1 and 2", "Group VII, the halogens."],
      ["Chapter 8: The Periodic Table", "8.4, Core point 1, and 8.5, Core point 1", "Transition elements and noble gases."],
    ] },
    "caie-a": { points: [
      ["Topic 1: Atomic structure", "1.1, points 1 to 3", "Protons, neutrons and electrons, atomic number and mass number."],
      ["Topic 1: Atomic structure", "1.3, points 1 to 6", "Shells, sub-shells and orbitals, and writing electronic configurations."],
      ["Topic 1: Atomic structure", "1.1, point 7, and 1.4, point 3", "Trends in atomic radius and first ionisation energy."],
      ["Topic 9: The Periodic Table: chemical periodicity", "9.1, points 1 and 2", "How physical properties change across Period 3."],
      ["Topic 9: The Periodic Table: chemical periodicity", "9.3, points 1 and 2", "Predicting an element's properties from its group, and its place from its properties."],
      ["Topic 28: Chemistry of transition elements", "28.1, point 1", "What a transition element is."],
    ] },
    ssc: { points: [
      ["Topic 3: Atomic Structure (Grade IX)", "3.1.1 to 3.1.4", "Protons, neutrons and electrons, and drawing the first 20 atoms."],
      ["Topic 3: Atomic Structure (Grade IX)", "3.5.1", "Electron shells and sub-shells for the first 20 elements."],
      ["Topic 4: Periodic Table and Periodicity (Grade IX)", "4.1.2 to 4.1.5", "Groups, periods, families, and the s, p, d and f blocks."],
      ["Topic 4: Periodic Table and Periodicity (Grade IX)", "4.3.1 to 4.3.6", "Alkali metals, alkaline earth metals, halogens, noble gases and transition metals."],
    ] },
    hssc: { points: [
      ["Topic 2: Atomic Structure (Grade XI)", "2.8.1 to 2.8.3", "The rules for filling orbitals, and writing electronic configurations."],
      ["Topic 11: s- and p-Block Elements (Grade XII)", "11.1.1 and 11.1.2", "The s, p, d and f blocks, and finding an element's place from its configuration."],
      ["Topic 11: s- and p-Block Elements (Grade XII)", "11.1.3", "Periodic trends and their exceptions."],
      ["Topic 12: Transition Metals (Grade XII)", "12.1.1 and 12.1.2", "Configurations of the transition metals, with chromium and copper as exceptions."],
    ] },
    "pearson-igcse": { points: [
      ["Section 1(c): Atomic structure", "1.14 to 1.17", "Atoms, sub-atomic particles, isotopes and relative atomic mass."],
      ["Section 1(d): The Periodic Table", "1.18", "How the table is arranged by atomic number into groups and periods."],
      ["Section 1(d): The Periodic Table", "1.21", "Telling metals from non-metals by their position."],
    ] },
    "pearson-a": { points: [
      ["Unit 1, Topic 2: Atomic Structure and the Periodic Table", "2.1 to 2.4", "Protons, neutrons and electrons, atomic number and mass number."],
      ["Unit 1, Topic 2: Atomic Structure and the Periodic Table", "2.13 to 2.15", "Filling orbitals, and electronic configurations from hydrogen to krypton."],
      ["Unit 1, Topic 2: Atomic Structure and the Periodic Table", "2.16", "The s, p and d blocks."],
      ["Unit 1, Topic 2: Atomic Structure and the Periodic Table", "2.17 and 2.18", "Periodic trends in melting point, boiling point and ionisation energy."],
    ] },
  } },

  disk: { subject: "Computer Science", at: {
    "caie-o": { note: "Defragmentation isn't in this syllabus, so the Files tab is extra.", points: [
      [HARDWARE, "3.3, point 2", "What secondary storage is, and why it is needed."],
      [HARDWARE, "3.3, point 3", "How magnetic storage works: platters divided into tracks and sectors, with data read and written using electromagnets."],
    ] },
    "caie-igcse": { note: "Defragmentation isn't in this syllabus, so the Files tab is extra.", points: [
      [HARDWARE, "3.3, point 2", "What secondary storage is, and why it is needed."],
      [HARDWARE, "3.3, point 3", "How magnetic storage works: platters divided into tracks and sectors, with data read and written using electromagnets."],
    ] },
    "caie-a": { note: NO_BULLET_NUMBERS, points: [
      [HARDWARE, "3.1, bullet 1", "Why a computer needs secondary storage."],
      [HARDWARE, "3.1, bullet 3", "The principal operations of a magnetic hard disk."],
      ["Chapter 5: System software", "5.1, bullet 3", "Utility software, including defragmentation. See the Files tab."],
    ] },
    ssc: { note: "Tracks, sectors and defragmentation aren't named in this syllabus.", points: [
      ["Topic 1: The Computer System (Grade IX)", "1.2.3", "Storage devices compared by cost, capacity, access time and technology, with the hard disk as the magnetic example."],
      ["Topic 1: The Computer System (Grade IX)", "1.5.1 (c)", "Utility programs as a kind of system software."],
    ] },
    hssc: { none: "Hard disks aren't in HSSC Computer Science. They are taught in SSC, Grade IX, point 1.2.3.", points: [["Topic 11: Programming Fundamentals (Grade XII)", "11.8.1", "Why programs need to read from and write to a disk, taught with Python files."]] },
    "pearson-igcse": { points: [
      ["Topic 4: Computers", "4.2.1", "Secondary storage as one of the hardware components of a computer."],
      ["Topic 4: Computers", "4.2.5", "How data is stored on magnetic devices."],
      ["Topic 4: Computers", "4.4.2", "Utility software, including defragmentation. See the Files tab."],
    ] },
    "pearson-a": { note: `${NEW_IAL} It doesn't name hard disks.`, points: [["Unit 1, Topic 1: Computer systems", "1.1.6 (d)", "The memory hierarchy, with secondary storage for keeping data long term."]] },
  } },

  optical: { subject: "Computer Science", at: {
    "caie-o": { points: [
      [HARDWARE, "3.3, point 2", "What secondary storage is, and why it is needed."],
      [HARDWARE, "3.3, point 3", "How optical storage works: lasers create and read pits and lands. CD, DVD and Blu-ray are the examples."],
    ] },
    "caie-igcse": { points: [
      [HARDWARE, "3.3, point 2", "What secondary storage is, and why it is needed."],
      [HARDWARE, "3.3, point 3", "How optical storage works: lasers create and read pits and lands. CD, DVD and Blu-ray are the examples."],
    ] },
    "caie-a": { note: NO_BULLET_NUMBERS, points: [
      [HARDWARE, "3.1, bullet 1", "Why a computer needs secondary storage, including removable storage."],
      [HARDWARE, "3.1, bullet 3", "The principal operations of an optical disc reader and writer."],
    ] },
    ssc: { note: "Pits, lands and types of disc aren't named in this syllabus.", points: [["Topic 1: The Computer System (Grade IX)", "1.2.3", "Storage devices compared by cost, capacity, access time and technology. Optical is one of the technologies."]] },
    hssc: { none: "Optical storage isn't in HSSC Computer Science. It is taught in SSC, Grade IX, point 1.2.3.", points: [] },
    "pearson-igcse": { points: [
      ["Topic 4: Computers", "4.2.1", "Secondary storage as one of the hardware components of a computer."],
      ["Topic 4: Computers", "4.2.5", "How data is stored on optical devices."],
    ] },
    "pearson-a": { note: `${NEW_IAL} It doesn't name optical discs.`, points: [["Unit 1, Topic 1: Computer systems", "1.1.6 (d)", "The memory hierarchy, with secondary storage for keeping data long term."]] },
  } },

  topology: { subject: "Computer Science", at: {
    "caie-o": { none: "Network topologies aren't in this syllabus.", points: [
      ["Chapter 2: Data transmission", "2.1, points 1 to 3", "Splitting data into packets, and sending them by packet switching."],
      [HARDWARE, "3.4, points 1 and 4", "The network interface card and the router."],
    ] },
    "caie-igcse": { none: "Network topologies aren't in this syllabus.", points: [
      ["Chapter 2: Data transmission", "2.1, point 1 (a) to (c)", "Splitting data into packets, and sending them by packet switching."],
      [HARDWARE, "3.4, points 1 and 4", "The network interface card and the router."],
    ] },
    "caie-a": { note: `This syllabus names bus, star, mesh and hybrid, so ring is extra. ${NO_BULLET_NUMBERS}`, points: [
      ["Chapter 2: Communication", "2.1, bullet 4", "Bus, star and mesh topologies: how packets travel between two devices, and choosing one for a situation."],
      ["Chapter 2: Communication", "2.1, bullet 7", "The hardware of a local network, including the switch."],
      ["Chapter 2: Communication", "2.1, bullet 9", "Collisions, and how CSMA/CD deals with them. Choose Bus, then Two devices send at once."],
    ] },
    ssc: { note: "This syllabus also includes the tree topology, which isn't in the simulator.", points: [
      ["Topic 1: The Computer System (Grade IX)", "1.9.4", "The structure, function, advantages and disadvantages of bus, ring, star and mesh."],
      ["Topic 1: The Computer System (Grade IX)", "1.8.1", "Communication devices, including the switch."],
    ] },
    hssc: { note: "This syllabus also includes tree and hybrid topologies, which aren't in the simulator.", points: [
      ["Topic 1: Computing Systems (Grade XI)", "1.5.1 and 1.5.2", "What a topology is, with bus, ring, star and mesh."],
      ["Topic 1: Computing Systems (Grade XI)", "1.5.3", "Their advantages, disadvantages and uses. See the Compare tab."],
      ["Topic 1: Computing Systems (Grade XI)", "1.5.4", "How reliable each one is, and how well it grows. See the Break it and Compare tabs."],
    ] },
    "pearson-igcse": { points: [
      ["Topic 5: Communication and the internet", "5.1.7", "The characteristics of bus, ring, star and mesh topologies."],
      ["Topic 5: Communication and the internet", "5.1.6", "Sending data as packets."],
    ] },
    "pearson-a": { none: "Network topologies aren't in this syllabus.", points: [["Unit 1, Topic 3: Encryption and networks", "3.1.1", "The components of a network, including the switch and transmission media."]] },
  } },

  circuits: { subject: "Physics", at: {
    "caie-o": { points: [
      ["Chapter 4: Electricity and magnetism", "4.3.2, points 1 and 3", "In series the current is the same everywhere, and the p.d.s add up to the total."],
      ["Chapter 4: Electricity and magnetism", "4.3.2, points 2 and 4", "In parallel the currents add up at a junction, and each branch gets the supply p.d."],
      ["Chapter 4: Electricity and magnetism", "4.3.2, points 5 to 7", "Working out combined resistance, current and voltage."],
      ["Chapter 4: Electricity and magnetism", "4.2.4, points 1 and 2", "Resistance as p.d. ÷ current, measured with an ammeter and voltmeter."],
    ] },
    "caie-igcse": { points: [
      ["Chapter 4: Electricity and magnetism", "4.3.2, Core points 1, 2 and 4", "Building series circuits, with the same current everywhere and resistances that add."],
      ["Chapter 4: Electricity and magnetism", "4.3.2, Core points 5 to 7", "Currents and combined resistance in parallel, and why lamps are wired that way."],
      ["Chapter 4: Electricity and magnetism", "4.3.2, Supplement points 8 to 10", "The junction rule, and combined resistance of two parallel resistors."],
      ["Chapter 4: Electricity and magnetism", "4.2.4, Core points 1 and 2", "R = V ÷ I, measured with an ammeter and voltmeter."],
    ] },
    "caie-a": { points: [
      ["Topic 10: D.C. circuits", "10.2, points 1 and 2", "Kirchhoff's laws, from conservation of charge and of energy."],
      ["Topic 10: D.C. circuits", "10.2, points 3 to 5", "Resistors in series and parallel, and solving circuits."],
    ] },
    ssc: { points: [
      ["Topic 16: DC Circuits (Grade X)", "16.1.1 to 16.1.3", "Series and parallel circuits."],
      ["Topic 16: DC Circuits (Grade X)", "16.2.3", "Working with resistance in a circuit."],
    ] },
    hssc: { points: [
      ["Topic 13 (Grade XII)", "13.5.1 to 13.5.5", "Kirchhoff's laws, with series and parallel resistors in 13.5.4."],
    ] },
    "pearson-igcse": { points: [
      ["Section 2: Electricity", "2.7 and 2.8", "Choosing series or parallel, and how current behaves in each."],
      ["Section 2: Electricity", "2.18 and 2.19", "Voltage across components in a circuit."],
    ] },
    "pearson-a": { points: [
      ["Unit 2, 2.4: Electric Circuits", "Point 67", "Charge and energy are conserved in a circuit."],
      ["Unit 2, 2.4: Electric Circuits", "Point 68", "Combined resistance in series and in parallel."],
    ] },
  } },

  motor: { subject: "Physics", at: {
    "caie-o": { points: [
      ["Chapter 4: Electricity and magnetism", "4.5.5, points 1 to 4", "The turning effect on a coil, and what makes it stronger."],
      ["Chapter 4: Electricity and magnetism", "4.5.5, point 5", "What the split-ring commutator and brushes do."],
      ["Chapter 4: Electricity and magnetism", "4.5.2, points 1 to 4", "The a.c. generator, its slip rings, and its e.m.f. against time graph."],
      ["Chapter 4: Electricity and magnetism", "4.5.1, points 2 and 3", "What makes the induced e.m.f. larger."],
    ] },
    "caie-igcse": { points: [
      ["Chapter 4: Electricity and magnetism", "4.5.5, Core point 1", "The turning effect on a coil, and what makes it stronger."],
      ["Chapter 4: Electricity and magnetism", "4.5.5, Supplement point 2", "How the split-ring commutator and brushes keep a motor turning."],
      ["Chapter 4: Electricity and magnetism", "4.5.2, points 1 and 2", "The a.c. generator and its e.m.f. against time graph."],
      ["Chapter 4: Electricity and magnetism", "4.5.1, Core points 1 and 3", "Inducing an e.m.f., and what makes it larger."],
    ] },
    "caie-a": { note: "Motors and generators aren't named in this syllabus, but these ideas explain both.", points: [
      ["Topic 20: Magnetic fields", "20.2, point 1", "The force on a current-carrying conductor, F = BIL sin θ."],
      ["Topic 20: Magnetic fields", "20.5, points 1 and 2", "Magnetic flux, and Faraday's and Lenz's laws."],
    ] },
    ssc: { points: [
      ["Topic 17: Magnetism and Electromagnetism (Grade X)", "17.5.1 to 17.5.3", "The electric motor."],
      ["Topic 18: Electromagnetic Induction (Grade X)", "18.1.1 to 18.3.2", "Inducing an e.m.f., and the generator."],
    ] },
    hssc: { note: "Motors and generators aren't named in this syllabus, but these ideas explain both.", points: [
      ["Topic 14 (Grade XII)", "14.3.1 and 14.3.2", "The torque on a coil in a magnetic field."],
      ["Topic 15 (Grade XII)", "15.1.1 to 15.1.4", "The law of electromagnetic induction."],
    ] },
    "pearson-igcse": { points: [
      ["Section 6: Magnetism and electromagnetism", "6.12 to 6.14", "The force on a wire in a field, and how a motor uses it."],
      ["Section 6: Magnetism and electromagnetism", "6.15 and 6.16", "Inducing a voltage, and the generator."],
    ] },
    "pearson-a": { points: [
      ["Unit 4, 4.4: Electric and Magnetic Fields", "Point 107", "The force on a current-carrying conductor."],
      ["Unit 4, 4.4: Electric and Magnetic Fields", "Points 108 and 110", "An e.m.f. induced when a coil and magnet move, with Faraday's and Lenz's laws."],
    ] },
  } },

  decay: { subject: "Physics", at: {
    "caie-o": { points: [
      ["Chapter 5: Nuclear physics", "5.2.3, point 1", "Decay is spontaneous and random."],
      ["Chapter 5: Nuclear physics", "5.2.5, point 1", "Half-life as the time for half the nuclei to decay."],
      ["Chapter 5: Nuclear physics", "5.2.5, points 2 and 3", "Carbon-14 dating, and choosing an isotope for a job."],
      ["Chapter 5: Nuclear physics", "5.2.2, points 2 and 3", "Alpha, beta and gamma: what they are, and what stops them."],
    ] },
    "caie-igcse": { points: [
      ["Chapter 5: Nuclear physics", "5.2.3, Core point 1", "Decay is spontaneous and random."],
      ["Chapter 5: Nuclear physics", "5.2.4, Core point 1", "Half-life, and using it in calculations."],
      ["Chapter 5: Nuclear physics", "5.2.4, Supplement point 3", "Choosing an isotope by its radiation and half-life."],
      ["Chapter 5: Nuclear physics", "5.2.2, Core point 2", "Alpha, beta and gamma: what they are, and what stops them."],
    ] },
    "caie-a": { points: [
      ["Topic 23: Nuclear physics", "23.2, points 1 and 2", "Decay is spontaneous and random, and the meaning of half-life."],
      ["Topic 23: Nuclear physics", "23.2, point 3", "The decay constant, λ = 0.693 ÷ half-life."],
      ["Topic 11: Particle physics", "11.1, point on α, β and γ", "The make-up, mass and charge of each radiation."],
    ] },
    ssc: { points: [
      ["Topic 20: Atomic and Nuclear Physics (Grade X)", "20.4.1 to 20.4.6", "Radioactivity and its radiations."],
      ["Topic 20: Atomic and Nuclear Physics (Grade X)", "20.6.1 to 20.6.4", "Half-life."],
    ] },
    hssc: { points: [
      ["Topic 17 (Grade XII)", "17.3.1 to 17.3.6", "Radioactivity, with alpha, beta and gamma."],
      ["Topic 17 (Grade XII)", "17.4.6 to 17.4.8", "Half-life and the decay law."],
    ] },
    "pearson-igcse": { points: [
      ["Section 7: Radioactivity and particles", "7.4", "Alpha, beta and gamma radiation."],
      ["Section 7: Radioactivity and particles", "7.11 to 7.13", "Activity, half-life and calculations with it."],
    ] },
    "pearson-a": { points: [
      ["Unit 5, 5.4: Nuclear Decay", "Point 138", "The properties of alpha, beta and gamma."],
      ["Unit 5, 5.4: Nuclear Decay", "Points 141 and 142", "Decay is random, and half-life."],
    ] },
  } },

  springs: { subject: "Physics", at: {
    "caie-o": { points: [
      ["Chapter 1: Motion, forces and energy", "1.5.3, points 1 and 2", "Forces change an object's shape, and the spring constant as force ÷ extension."],
      ["Chapter 1: Motion, forces and energy", "1.5.3, point 3", "Plotting and reading a load against extension graph."],
      ["Chapter 1: Motion, forces and energy", "1.5.3, point 4", "The limit of proportionality."],
    ] },
    "caie-igcse": { points: [
      ["Chapter 1: Motion, forces and energy", "1.5.1, Core points 1 and 2", "Forces change shape, and reading a load against extension graph."],
      ["Chapter 1: Motion, forces and energy", "1.5.1, Supplement point 9", "The spring constant as force ÷ extension."],
      ["Chapter 1: Motion, forces and energy", "1.5.1, Supplement point 10", "The limit of proportionality."],
    ] },
    "caie-a": { points: [
      ["Topic 6: Deformation of solids", "6.1, points on Hooke's law and the spring constant", "F = kx, and when it applies."],
      ["Topic 6: Deformation of solids", "6.2, points on elastic potential energy", "Energy as the area under the graph, ½Fx = ½kx²."],
    ] },
    ssc: { points: [
      ["Topic 5: Deformation of Solids (Grade IX)", "5.1.1 to 5.1.6", "Springs, extension and Hooke's law."],
    ] },
    hssc: { note: "Hooke's law isn't named in this syllabus.", points: [
      ["Topic 5: Deformation in Solids (Grade XI)", "5.4.1 to 5.4.4", "How a solid deforms as the force grows."],
      ["Topic 5: Deformation in Solids (Grade XI)", "5.5.1", "Energy stored in a stretched solid."],
      ["Topic 7: Oscillations (Grade XI)", "7.3.1 to 7.3.3", "A mass on a spring."],
    ] },
    "pearson-igcse": { points: [
      ["Section 1: Forces and motion", "1.22 and 1.23", "Investigating extension, and the straight part of the graph."],
      ["Section 1: Forces and motion", "1.24", "Elastic behaviour: going back to the original shape."],
    ] },
    "pearson-a": { points: [
      ["Unit 1, 1.4: Materials", "Point 27", "Hooke's law, F = kx."],
      ["Unit 1, 1.4: Materials", "Point 32", "Elastic strain energy."],
    ] },
  } },

  states: { subject: "Chemistry", at: {
    "caie-o": { points: [
      ["Chapter 1: States of matter", "1.1, points 1 and 2", "The three states, and how their particles are arranged and move."],
      ["Chapter 1: States of matter", "1.1, points 3 and 4", "Explaining changes of state, and heating and cooling curves."],
      ["Chapter 1: States of matter", "1.1, point 5", "How temperature and pressure change the volume of a gas."],
    ] },
    "caie-igcse": { points: [
      ["Chapter 1: States of matter", "1.1, Core points 1 to 3", "The three states, their particles, and changes of state."],
      ["Chapter 1: States of matter", "1.1, Core point 4", "How temperature and pressure change the volume of a gas."],
      ["Chapter 1: States of matter", "1.1, Supplement points 5 and 6", "Explaining heating curves and gas volume with kinetic particle theory."],
    ] },
    "caie-a": { points: [
      ["Topic 4: States of matter", "4.1, points on gas pressure", "Pressure comes from molecules hitting the walls."],
      ["Topic 4: States of matter", "4.1, points on ideal gases", "Ideal gases and pV = nRT."],
    ] },
    ssc: { points: [
      ["Topic 6: States of Matter (Grade IX)", "6.1.1 to 6.6.2", "Gases, liquids and solids, and changing between them."],
    ] },
    hssc: { points: [
      ["Topic 4: States of Matter: Gases, Liquids and Solids (Grade XI)", "4.1.1 to 4.7.2", "Gases, liquids and solids in terms of their particles."],
    ] },
    "pearson-igcse": { points: [
      ["Section 1: Principles of chemistry", "1.1 to 1.3", "The three states, changing between them, and what the particles do."],
    ] },
    "pearson-a": { note: "Changes of state aren't a topic of their own in this syllabus.", points: [
      ["Unit 1, Topic 1", "1.8 (iii)", "The ideal gas equation, pV = nRT."],
      ["Unit 4, Topic 12A: Entropy", "12.3", "Solids, liquids and gases compared by how spread out they are."],
    ] },
  } },

  bonding: { subject: "Chemistry", at: {
    "caie-o": { points: [
      ["Chapter 2: Atoms, elements and compounds", "2.4, points 1 and 3", "How ions form, and the attraction that holds them together."],
      ["Chapter 2: Atoms, elements and compounds", "2.4, points 2, 4 and 5", "The ionic lattice, dot-and-cross diagrams, and why melting points are high."],
      ["Chapter 2: Atoms, elements and compounds", "2.5, points 1 and 2", "Sharing pairs of electrons, and dot-and-cross diagrams of molecules."],
    ] },
    "caie-igcse": { points: [
      ["Chapter 2: Atoms, elements and compounds", "2.4, Core points 1 to 3", "How ions form and bond, in Group I and Group VII compounds."],
      ["Chapter 2: Atoms, elements and compounds", "2.4, Supplement points 5 and 6", "The giant lattice, and other metals with non-metals."],
      ["Chapter 2: Atoms, elements and compounds", "2.5, Core points 1 and 2", "Shared pairs in H₂, Cl₂, H₂O, CH₄, NH₃ and HCl."],
      ["Chapter 2: Atoms, elements and compounds", "2.5, Supplement point 4", "Shared pairs in O₂, CO₂ and N₂."],
    ] },
    "caie-a": { points: [
      ["Topic 3: Chemical bonding", "3.2, point on ionic bonding", "The attraction between oppositely charged ions."],
      ["Topic 3: Chemical bonding", "3.4, point on covalent bonding", "The attraction between two nuclei and a shared pair."],
      ["Topic 3: Chemical bonding", "3.7, points on dot-and-cross diagrams", "Drawing ionic and covalent bonding."],
    ] },
    ssc: { points: [
      ["Topic 5: Structure of Molecules (Grade IX)", "5.1.2 to 5.2.4", "Why atoms bond, and ionic bonding."],
      ["Topic 5: Structure of Molecules (Grade IX)", "5.3.1 to 5.3.6", "Covalent bonding."],
    ] },
    hssc: { points: [
      ["Topic 3: Theories of Covalent Bonding and Shape of Molecules (Grade XI)", "3.2.1 and 3.2.4", "Ionic character, and how the two kinds of bond differ."],
      ["Topic 4: States of Matter (Grade XI)", "4.7.1", "Types of crystal, including ionic."],
    ] },
    "pearson-igcse": { points: [
      ["Section 1: Principles of chemistry", "1.37 to 1.42", "Ions, dot-and-cross diagrams and ionic compounds."],
      ["Section 1: Principles of chemistry", "1.44, 1.47 and 1.49", "Shared pairs, and what molecules are like."],
    ] },
    "pearson-a": { points: [
      ["Unit 1, Topic 3A: Ionic bonding", "3.1 to 3.9", "Ionic bonding, with dot-and-cross diagrams in 3.3."],
      ["Unit 1, Topic 3B: Covalent bonding", "3.10 to 3.15", "Covalent bonding, with dot-and-cross diagrams in 3.11."],
    ] },
  } },

  separation: { subject: "Chemistry", at: {
    "caie-o": { points: [
      ["Chapter 12: Experimental techniques and chemical analysis", "12.4, points 2 and 3", "Simple and fractional distillation, and when to use each."],
      ["Chapter 12: Experimental techniques and chemical analysis", "12.4, point 4", "Checking purity from the boiling point."],
      ["Chapter 12: Experimental techniques and chemical analysis", "12.3, points 1 and 3", "Paper chromatography, and reading a chromatogram."],
      ["Chapter 12: Experimental techniques and chemical analysis", "12.3, point 4", "Working out Rf values."],
    ] },
    "caie-igcse": { points: [
      ["Chapter 12: Experimental techniques and chemical analysis", "12.4, Core points 1 and 2", "Simple and fractional distillation, and when to use each."],
      ["Chapter 12: Experimental techniques and chemical analysis", "12.4, Core point 3", "Checking purity from the boiling point."],
      ["Chapter 12: Experimental techniques and chemical analysis", "12.3, Core points 1 and 2", "Paper chromatography, and reading a chromatogram."],
      ["Chapter 12: Experimental techniques and chemical analysis", "12.3, Supplement point 4", "Working out Rf values."],
    ] },
    "caie-a": { note: "Distillation is a practical skill at this level.", points: [
      ["Topic 37: Analytical techniques", "37.1", "Thin-layer chromatography and Rf values."],
    ] },
    ssc: { points: [
      ["Topic 7 (Grade IX)", "7.7.1 to 7.7.5", "Separating mixtures, including distillation and chromatography."],
    ] },
    hssc: { note: "Rf values aren't in this syllabus. Separating techniques are taught in SSC, Grade IX.", points: [
      ["Topic 20: Industrial Chemistry (Grade XII)", "20.3.1", "Refining petroleum by fractional distillation."],
      ["Topic 4: States of Matter (Grade XI)", "4.5.3", "Chromatography, mentioned as a use of liquid crystals."],
    ] },
    "pearson-igcse": { points: [
      ["Section 1: Principles of chemistry", "1.9 and 1.10", "Pure substances and mixtures, and ways to separate them."],
      ["Section 1: Principles of chemistry", "1.11 to 1.13", "Chromatograms and Rf values."],
    ] },
    "pearson-a": { note: "Rf values are calculated as part of the mathematical skills for Unit 4.", points: [
      ["Unit 2, Topic 10C: Alcohols", "10.19 (iii)", "Distillation as a way to separate a product."],
    ] },
  } },

  reactivity: { subject: "Chemistry", at: {
    "caie-o": { points: [
      ["Chapter 9: Metals", "9.4, points 1 and 5", "The order of the metals, and working it out from results."],
      ["Chapter 9: Metals", "9.4, point 2", "Displacement reactions."],
      ["Chapter 9: Metals", "9.4, point 3", "Metals with cold water, steam and dilute acid."],
      ["Chapter 9: Metals", "9.4, point 4", "Why aluminium seems unreactive."],
    ] },
    "caie-igcse": { points: [
      ["Chapter 9: Metals", "9.4, Core points 1 and 3", "The order of the metals, and working it out from results."],
      ["Chapter 9: Metals", "9.4, Core point 2", "Metals with water, steam and dilute acid."],
      ["Chapter 9: Metals", "9.4, Supplement points 4 and 5", "Displacement reactions, and why aluminium seems unreactive."],
    ] },
    "caie-a": { note: "The reactivity series isn't named at this level. Electrode potentials put numbers to it.", points: [
      ["Topic 24: Electrochemistry", "24.2, points on E⦵ values", "Using standard electrode potentials to predict reactions and compare reactivity."],
    ] },
    ssc: { points: [
      ["Topic 8: Electrochemistry (Grade IX)", "8.4.6 and 8.4.7", "The reactivity series and displacement."],
      ["Topic 16: Chemical Industries (Grade X)", "16.1.3", "Reactivity and getting metals from their ores."],
    ] },
    hssc: { points: [
      ["Topic 10: Electrochemistry (Grade XI)", "10.2.1 and 10.2.2", "The activity series, and predicting whether a reaction happens."],
    ] },
    "pearson-igcse": { points: [
      ["Section 2: Inorganic chemistry", "2.15, and 2.17 to 2.19", "The reactivity series, from reactions with water and acids and from displacement."],
    ] },
    "pearson-a": { points: [
      ["Unit 1, Topic 1", "1.12 (i)", "Displacement reactions."],
      ["Unit 2, Topic 8B", "8.12", "Reactivity down Groups 1 and 2."],
    ] },
  } },

  heart: { subject: "Biology", at: {
    "caie-o": { points: [
      ["Chapter 11: Transport in humans", "11.2, points 1 to 3", "The parts of the heart, why its walls differ, and how it beats."],
      ["Chapter 11: Transport in humans", "11.1, points 1 to 3", "Double circulation, at low pressure to the lungs and high pressure to the body."],
      ["Chapter 11: Transport in humans", "11.2, point 6", "Exercise and heart rate."],
      ["Chapter 11: Transport in humans", "11.3, point 1", "The names of the main blood vessels."],
    ] },
    "caie-igcse": { points: [
      ["Chapter 9: Transport in animals", "9.2, Core points 1 and 2", "The parts of the heart, and the vessels to and from it."],
      ["Chapter 9: Transport in animals", "9.2, Core point 4", "Exercise and heart rate."],
      ["Chapter 9: Transport in animals", "9.2, Supplement points 7 to 10", "The valves, the septum, wall thickness, and how the heart beats."],
      ["Chapter 9: Transport in animals", "9.1, Supplement points 3 and 4", "Double circulation and its advantages."],
    ] },
    "caie-a": { points: [
      ["Topic 8: Transport in mammals", "8.3, points 1 and 2", "The structure of the heart, and why its walls differ."],
      ["Topic 8: Transport in mammals", "8.3, point 3", "The cardiac cycle: pressure, systole, diastole and valves."],
      ["Topic 8: Transport in mammals", "8.1, points 1 and 2", "Double circulation and the main vessels."],
    ] },
    ssc: { points: [
      ["Topic 9 (Grade IX)", "9.6.1 to 9.7.6", "The heart and how it works."],
      ["Topic 9 (Grade IX)", "9.8.1 to 9.8.5", "Blood vessels."],
    ] },
    hssc: { points: [
      ["Topic 13 (Grade XI)", "13.6.1 to 13.6.4", "The heart and the cardiac cycle."],
      ["Topic 13 (Grade XI)", "13.6.17", "Pulmonary and systemic circulation."],
    ] },
    "pearson-igcse": { points: [
      ["Section 2: Structure and functions in living organisms", "2.63 to 2.65", "The heart, how it works, and exercise."],
      ["Section 2: Structure and functions in living organisms", "2.68 and 2.69", "Blood vessels, and the plan of the circulation."],
    ] },
    "pearson-a": { points: [
      ["Unit 1, Topic 1", "1.6 and 1.7", "Double circulation, and the blood vessels."],
      ["Unit 1, Topic 1", "1.8", "The structure of the heart and the cardiac cycle."],
    ] },
  } },

  osmosis: { subject: "Biology", at: {
    "caie-o": { points: [
      ["Chapter 3: Movement into and out of cells", "3.1, points 2 to 4", "Diffusion down a concentration gradient, and what changes its speed."],
      ["Chapter 3: Movement into and out of cells", "3.1, point 5", "Osmosis through a partially permeable membrane."],
      ["Chapter 3: Movement into and out of cells", "3.1, points 6 to 8", "What osmosis does to plant and animal cells: turgid, flaccid and plasmolysed."],
    ] },
    "caie-igcse": { points: [
      ["Chapter 3: Movement into and out of cells", "3.1, Core points 1, 2 and 5", "Diffusion down a concentration gradient, and what changes its speed."],
      ["Chapter 3: Movement into and out of cells", "3.2, Core points 2 and 3", "Water moving through a partially permeable membrane."],
      ["Chapter 3: Movement into and out of cells", "3.2, Core points 5 and 6", "Plant tissue in different solutions, and how water supports a plant."],
      ["Chapter 3: Movement into and out of cells", "3.2, Supplement points 7 and 8", "Water potential, turgid cells and plasmolysis."],
    ] },
    "caie-a": { points: [
      ["Topic 4: Cell membranes and transport", "4.2, point 1", "Diffusion and osmosis."],
      ["Topic 4: Cell membranes and transport", "4.2, points 4 and 5", "Plant tissue in different solutions, explained with water potential."],
    ] },
    ssc: { points: [
      ["Topic 4: Cells and Tissues (Grade IX)", "4.5.3 and 4.5.4", "Osmosis."],
      ["Topic 4: Cells and Tissues (Grade IX)", "4.5.7 to 4.5.9", "Diffusion and osmosis in cells."],
    ] },
    hssc: { points: [
      ["Topic 3: The Cell (Grade XI)", "3.5.1 and 3.5.2", "How substances cross the cell membrane."],
      ["Topic 13 (Grade XI)", "13.2.1 and 13.2.5", "Water potential in plants."],
    ] },
    "pearson-igcse": { points: [
      ["Section 2: Structure and functions in living organisms", "2.14 to 2.17", "Diffusion and osmosis, what affects them, and practicals."],
    ] },
    "pearson-a": { points: [
      ["Unit 1, Topic 2", "2.1 and 2.5", "Diffusion across membranes and surfaces."],
      ["Unit 1, Topic 2", "2.4", "Osmosis."],
    ] },
  } },

  photosynthesis: { subject: "Biology", at: {
    "caie-o": { points: [
      ["Chapter 6: Plant nutrition", "6.1, points 1 and 5", "What photosynthesis makes, with its equations."],
      ["Chapter 6: Plant nutrition", "6.1, points 7 and 8", "How light, carbon dioxide and temperature change the rate, using water plants."],
      ["Chapter 6: Plant nutrition", "6.1, point 9", "Limiting factors."],
      ["Chapter 6: Plant nutrition", "6.2, points 1 and 2", "The structure of a leaf."],
    ] },
    "caie-igcse": { points: [
      ["Chapter 6: Plant nutrition", "6.1, Core points 1 and 2", "What photosynthesis makes, with its word equation."],
      ["Chapter 6: Plant nutrition", "6.1, Core point 8", "How light, carbon dioxide and temperature change the rate."],
      ["Chapter 6: Plant nutrition", "6.1, Supplement points 10 and 11", "The balanced equation, and limiting factors."],
      ["Chapter 6: Plant nutrition", "6.2, Core points 1 to 3", "The structure of a leaf, and how it suits photosynthesis."],
    ] },
    "caie-a": { points: [
      ["Topic 13: Photosynthesis", "13.2, points 1 and 2", "Limiting factors, and how each one changes the rate."],
      ["Topic 13: Photosynthesis", "13.2, point 4", "Investigating them with water plants."],
    ] },
    ssc: { points: [
      ["Topic 7 (Grade IX)", "7.2.1 to 7.2.8", "Photosynthesis."],
      ["Topic 7 (Grade IX)", "7.3.1 to 7.3.3", "What changes its rate."],
    ] },
    hssc: { note: "Limiting factors aren't named in this syllabus.", points: [
      ["Topic 10 (Grade XI)", "10.2.4 and 10.2.12", "Photosynthesis."],
    ] },
    "pearson-igcse": { points: [
      ["Section 2: Structure and functions in living organisms", "2.18 and 2.19", "Photosynthesis and its equations."],
      ["Section 2: Structure and functions in living organisms", "2.20", "How light, carbon dioxide and temperature change the rate."],
      ["Section 2: Structure and functions in living organisms", "2.21 and 2.23", "The structure of a leaf, and practicals."],
    ] },
    "pearson-a": { points: [
      ["Unit 4, Topic 5", "5.8", "Investigating light, temperature and carbon dioxide."],
      ["Unit 4, Topic 5", "5.1 to 5.5", "The reactions of photosynthesis."],
    ] },
  } },

  breathing: { subject: "Biology", at: {
    "caie-o": { points: [
      ["Chapter 9: Human gas exchange", "9.1, points 4 and 6", "The parts of the breathing system."],
      ["Chapter 9: Human gas exchange", "9.1, point 7", "How the ribs, muscles and diaphragm move air in and out."],
      ["Chapter 9: Human gas exchange", "9.1, points 1 and 5", "Why alveoli are good at exchanging gases."],
      ["Chapter 9: Human gas exchange", "9.1, point 8", "Exercise and breathing."],
    ] },
    "caie-igcse": { points: [
      ["Chapter 11: Gas exchange in humans", "11.1, Core points 1 and 2", "The parts of the breathing system, and what makes a good exchange surface."],
      ["Chapter 11: Gas exchange in humans", "11.1, Core points 4 and 5", "Air breathed in and out, and exercise."],
      ["Chapter 11: Gas exchange in humans", "11.1, Supplement points 6 and 8", "How the muscles and diaphragm move air in and out."],
    ] },
    "caie-a": { note: "Breathing movements aren't in this syllabus.", points: [
      ["Topic 9: Gas exchange", "9.1, point 1", "The structure of the gas exchange system."],
      ["Topic 9: Gas exchange", "9.1, point 4", "Gas exchange between the alveoli and the blood."],
    ] },
    ssc: { points: [
      ["Topic 5 (Grade IX)", "5.3.1 to 5.3.10", "The breathing system and how it works."],
    ] },
    hssc: { points: [
      ["Topic 12 (Grade XI)", "12.2.1 to 12.2.3", "The human respiratory system."],
    ] },
    "pearson-igcse": { points: [
      ["Section 2: Structure and functions in living organisms", "2.46 and 2.47", "The thorax, and how breathing works."],
      ["Section 2: Structure and functions in living organisms", "2.48", "How alveoli are adapted for gas exchange."],
    ] },
    "pearson-a": { points: [
      ["Unit 1, Topic 2", "2.1", "Gas exchange surfaces, with the lungs in part (iii)."],
      ["Unit 5, Topic 7", "7.13 (ii) and 7.15", "Breathing, and exercise."],
    ] },
  } },

  sorting: { subject: "Computer Science", at: {
    "caie-o": { note: "Binary search, insertion sort and merge sort aren't in this syllabus. Cambridge doesn't number this part of the chapter.", points: [
      ["Chapter 7: Algorithm design and problem-solving", "Standard methods of solution", "Linear search and bubble sort."],
    ] },
    "caie-igcse": { note: "Binary search, insertion sort and merge sort aren't in this syllabus. Cambridge doesn't number this part of the chapter.", points: [
      ["Chapter 7: Algorithm design and problem-solving", "Standard methods of solution", "Linear search and bubble sort."],
    ] },
    "caie-a": { note: NO_BULLET_NUMBERS, points: [
      ["Chapter 19: Computational thinking and problem-solving", "19.1, bullets 1 to 5", "Linear search and binary search."],
      ["Chapter 19: Computational thinking and problem-solving", "19.1, bullets 6 to 8", "Insertion sort and bubble sort."],
      ["Chapter 10: Data types and structures", "10.2, bullet 4", "Bubble sort and linear search on an array."],
    ] },
    ssc: { note: "Selection sort isn't in the simulator.", points: [
      ["Topic 9 (Grade X)", "9.1.1", "Linear and binary search, and bubble and selection sort."],
    ] },
    hssc: { points: [
      ["Topic 2 (Grade XI)", "2.2.1", "Insertion sort, bubble sort, binary search and linear search."],
      ["Topic 10 (Grade XII)", "10.2.4", "Binary search again, in more depth."],
    ] },
    "pearson-igcse": { points: [
      ["Topic 1: Problem solving", "1.1.8", "Bubble sort, merge sort, linear search and binary search."],
    ] },
    "pearson-a": { points: [
      ["Unit 1, Topic 5: Problem-solving", "5.2.1 to 5.2.4", "Linear search, binary search, bubble sort and insertion sort."],
      ["Unit 3, Topic 15: Problem-solving", "15.2.1 and 15.2.2", "Merge sort, and quick sort."],
    ] },
  } },

  binary: { subject: "Computer Science", at: {
    "caie-o": { points: [
      ["Chapter 1: Data representation", "1.1, points 1 and 2", "Why computers use binary, and converting between binary, denary and hexadecimal."],
      ["Chapter 1: Data representation", "1.1, point 3", "Why hexadecimal is useful."],
      ["Chapter 1: Data representation", "1.1, point 4", "Adding two bytes, and overflow."],
      ["Chapter 1: Data representation", "1.1, point 6", "Two's complement."],
    ] },
    "caie-igcse": { points: [
      ["Chapter 1: Data representation", "1.1, points 1 and 2", "Why computers use binary, and converting between binary, denary and hexadecimal."],
      ["Chapter 1: Data representation", "1.1, point 3", "Why hexadecimal is useful."],
      ["Chapter 1: Data representation", "1.1, point 4", "Adding two bytes, and overflow."],
      ["Chapter 1: Data representation", "1.1, point 6", "Two's complement."],
    ] },
    "caie-a": { note: NO_BULLET_NUMBERS, points: [
      ["Chapter 1: Information representation", "1.1, bullets 2 and 3", "Binary, hexadecimal and two's complement, and converting between them."],
      ["Chapter 1: Information representation", "1.1, bullets 4 and 5", "Binary addition and overflow."],
    ] },
    ssc: { points: [
      ["Topic 8 (Grade X)", "8.1.1 to 8.1.3", "Number systems, and converting between them."],
    ] },
    hssc: { note: "Hexadecimal isn't in HSSC. It is taught in SSC, Grade X.", points: [
      ["Topic 1: Computing Systems (Grade XI)", "1.1.2", "The binary number system."],
    ] },
    "pearson-igcse": { points: [
      ["Topic 3: Data", "3.1.3", "Converting between binary and denary."],
      ["Topic 3: Data", "3.1.5", "Hexadecimal, and converting it."],
    ] },
    "pearson-a": { points: [
      ["Unit 1, Topic 2: Data representation", "2.1.1", "Number bases."],
      ["Unit 1, Topic 2: Data representation", "2.1.3", "Signed numbers, including two's complement."],
      ["Unit 1, Topic 2: Data representation", "2.2.1", "Binary addition."],
    ] },
  } },

  packets: { subject: "Computer Science", at: {
    "caie-o": { points: [
      ["Chapter 2: Data transmission", "2.1, points 1 and 2", "Breaking data into packets, and what is in a packet."],
      ["Chapter 2: Data transmission", "2.1, point 3", "Packet switching."],
    ] },
    "caie-igcse": { points: [
      ["Chapter 2: Data transmission", "2.1, points 1 and 2", "Breaking data into packets, and what is in a packet."],
      ["Chapter 2: Data transmission", "2.1, point 3", "Packet switching."],
    ] },
    "caie-a": { note: NO_BULLET_NUMBERS, points: [
      ["Chapter 14: Communication and internet technologies", "14.2, bullet 1", "Circuit switching."],
      ["Chapter 14: Communication and internet technologies", "14.2, bullets 2 to 4", "Packet switching, and the router's part in it."],
    ] },
    ssc: { points: [
      ["Topic 1: The Computer System (Grade IX)", "1.10.1", "Packet switching and circuit switching."],
    ] },
    hssc: { none: "Packet switching isn't in HSSC Computer Science. It is taught in SSC, Grade IX, point 1.10.1.", points: [] },
    "pearson-igcse": { points: [
      ["Topic 5: Communication and the internet", "5.1.6", "Sending data as packets."],
    ] },
    "pearson-a": { points: [
      ["Unit 3, Topic 12: Cybersecurity and networks", "12.1.3", "Packet switching, the parts of a packet, and routers."],
      ["Unit 1, Topic 1: Computer systems", "1.1.7", "Data transmission."],
    ] },
  } },
};
