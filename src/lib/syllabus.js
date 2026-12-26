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
};
