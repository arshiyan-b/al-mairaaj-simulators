// ---- Heating curve. `q` runs 0 to 100. Melting and boiling hold the temperature still.
const STEPS = [[0, 18, "solid"], [18, 34, "melting"], [34, 58, "liquid"], [58, 82, "boiling"], [82, 100, "gas"]];
export function heat(q, { melts, boils, from, to }) {
  const [a, b, phase] = STEPS.find(([, end]) => q <= end);
  const f = (q - a) / (b - a);
  const temp = { solid: from + (melts - from) * f, melting: melts, liquid: melts + (boils - melts) * f, boiling: boils, gas: boils + (to - boils) * f }[phase];
  return { phase, temp, melted: q <= 18 ? 0 : q >= 34 ? 1 : (q - 18) / 16, boiled: q <= 58 ? 0 : q >= 82 ? 1 : (q - 58) / 24 };
}

// ---- Bonding. Every electron belongs to the atom it came from: `own` 0 is
// drawn as a dot, 1 as a cross, 2+ as a dot again on another atom.
export const IONIC = {
  NaCl: { name: "Sodium chloride", formula: "NaCl", metal: { s: "Na", inner: "2,8", outer: 1, charge: "+" }, other: { s: "Cl", inner: "2,8", outer: 7, charge: "−" }, metals: 1, others: 1 },
  MgO: { name: "Magnesium oxide", formula: "MgO", metal: { s: "Mg", inner: "2,8", outer: 2, charge: "2+" }, other: { s: "O", inner: "2", outer: 6, charge: "2−" }, metals: 1, others: 1 },
  MgCl2: { name: "Magnesium chloride", formula: "MgCl₂", metal: { s: "Mg", inner: "2,8", outer: 2, charge: "2+" }, other: { s: "Cl", inner: "2,8", outer: 7, charge: "−" }, metals: 1, others: 2 },
  Na2O: { name: "Sodium oxide", formula: "Na₂O", metal: { s: "Na", inner: "2,8", outer: 1, charge: "+" }, other: { s: "O", inner: "2", outer: 6, charge: "2−" }, metals: 2, others: 1 },
};
// Atoms: [symbol, outer electrons, angle from the centre]. Bonds: pairs shared with the centre atom.
export const COVALENT = {
  H2: { name: "Hydrogen", formula: "H₂", centre: ["H", 1], around: [["H", 1, 0, 1]] },
  Cl2: { name: "Chlorine", formula: "Cl₂", centre: ["Cl", 7], around: [["Cl", 7, 0, 1]] },
  HCl: { name: "Hydrogen chloride", formula: "HCl", centre: ["Cl", 7], around: [["H", 1, 180, 1]] },
  H2O: { name: "Water", formula: "H₂O", centre: ["O", 6], around: [["H", 1, 218, 1], ["H", 1, 322, 1]] },
  NH3: { name: "Ammonia", formula: "NH₃", centre: ["N", 5], around: [["H", 1, 180, 1], ["H", 1, 270, 1], ["H", 1, 0, 1]] },
  CH4: { name: "Methane", formula: "CH₄", centre: ["C", 4], around: [["H", 1, 0, 1], ["H", 1, 90, 1], ["H", 1, 180, 1], ["H", 1, 270, 1]] },
  O2: { name: "Oxygen", formula: "O₂", centre: ["O", 6], around: [["O", 6, 0, 2]] },
  CO2: { name: "Carbon dioxide", formula: "CO₂", centre: ["C", 4], around: [["O", 6, 0, 2], ["O", 6, 180, 2]] },
  N2: { name: "Nitrogen", formula: "N₂", centre: ["N", 5], around: [["N", 5, 0, 3]] },
};
/** Checks a molecule: how many electrons end up in each atom's outer shell. */
export function outerCounts({ centre, around }) {
  const shared = around.reduce((n, a) => n + a[3], 0);
  return [centre[1] + shared, ...around.map(([, outer, , pairs]) => outer + pairs)];
}

// ---- Reactivity series, most reactive first. `ion` colours are in solution.
export const METALS = [
  { s: "K", name: "Potassium", charge: 1, water: "Very violent. It melts, darts about and burns with a lilac flame.", acid: "Explosive. Never done in school.", rate: 1, colour: "#c9ced2", flame: "#c79bff" },
  { s: "Na", name: "Sodium", charge: 1, water: "Violent. It melts into a ball and fizzes across the surface.", acid: "Explosive. Never done in school.", rate: 0.8, colour: "#cfd4d6", flame: null },
  { s: "Ca", name: "Calcium", charge: 2, water: "Fizzes steadily, and the water turns cloudy.", acid: "Very fast fizzing.", rate: 0.55, colour: "#b9bdbd" },
  { s: "Mg", name: "Magnesium", charge: 2, water: "Almost nothing in cold water. It burns brightly in steam.", acid: "Fast fizzing.", rate: 0.03, acidRate: 0.75, colour: "#d9dcdc" },
  { s: "Al", name: "Aluminium", charge: 3, water: "No visible reaction, because a layer of aluminium oxide protects it.", acid: "Slow at first, then faster once the oxide layer has gone.", rate: 0, acidRate: 0.45, colour: "#cdd3d6" },
  { s: "Zn", name: "Zinc", charge: 2, water: "No reaction with cold water. It reacts with steam.", acid: "Steady fizzing.", rate: 0, acidRate: 0.35, colour: "#a9b3b8" },
  { s: "Fe", name: "Iron", charge: 2, water: "No fizzing. It rusts slowly in water and air, and reacts slowly with steam.", acid: "Slow fizzing.", rate: 0, acidRate: 0.15, colour: "#7d8487" },
  { s: "Cu", name: "Copper", charge: 2, water: "No reaction, even with steam.", acid: "No reaction with dilute acid.", rate: 0, acidRate: 0, colour: "#c9743c" },
  { s: "Ag", name: "Silver", charge: 1, water: "No reaction.", acid: "No reaction with dilute acid.", rate: 0, acidRate: 0, colour: "#dfe6e8" },
  { s: "Au", name: "Gold", charge: 3, water: "No reaction.", acid: "No reaction with dilute acid.", rate: 0, acidRate: 0, colour: "#e5b53a" },
];
export const SOLUTIONS = {
  Mg: { name: "Magnesium sulfate", formula: "MgSO₄", colour: "#cfeeea" },
  Zn: { name: "Zinc sulfate", formula: "ZnSO₄", colour: "#d6eef0" },
  Fe: { name: "Iron(II) sulfate", formula: "FeSO₄", colour: "#9fd8a0" },
  Cu: { name: "Copper(II) sulfate", formula: "CuSO₄", colour: "#2f8fe0" },
};
export const place = (s) => METALS.findIndex((m) => m.s === s);
export const displaces = (metal, ion) => place(metal) < place(ion);

// ---- Chromatography
export const INKS = {
  Black: [["#2f6fe0", 0.78], ["#e03b4f", 0.52], ["#f0c419", 0.24]],
  Green: [["#2f6fe0", 0.78], ["#f0c419", 0.24]],
  Orange: [["#e03b4f", 0.52], ["#f0c419", 0.24]],
  Blue: [["#2f6fe0", 0.78]],
};
