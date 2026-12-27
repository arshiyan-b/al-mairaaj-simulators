// ---- Circuits: branches in parallel, each a list of parts in series.
export function solveCircuit(volts, branches) {
  const out = branches.map(({ parts, open }) => {
    const live = !open && parts.length > 0 && parts.every((p) => !p.broken);
    const r = parts.reduce((s, p) => s + p.ohms, 0);
    const amps = live ? volts / r : 0;
    return { live, r, amps, parts: parts.map((p) => ({ volts: amps * p.ohms, watts: amps * amps * p.ohms })) };
  });
  const total = out.reduce((s, b) => s + b.amps, 0);
  return { branches: out, total, ohms: total ? volts / total : Infinity };
}

// ---- Motor and generator. Angle 0 = the coil lies flat, along the field.
export const motorTorque = (angle, amps, field, turns) => {
  // The split ring swaps the current every half turn, so the push never reverses.
  const c = Math.cos(angle);
  return amps * field * turns * Math.abs(c);
};
export const generatorVolts = (angle, spin, field, turns, splitRing) => {
  const e = 0.35 * turns * field * spin * Math.cos(angle);
  return splitRing ? Math.abs(e) : e;
};

// ---- Radioactive decay: the chance that one nucleus decays in a time dt.
export const decayChance = (dt, halfLife) => 1 - Math.pow(0.5, dt / halfLife);

// ---- Springs. Past `LIMIT` newtons each spring stretches more than F = kx says.
export const LIMIT = 8;
export function springExtension(force, k) {
  const over = Math.max(0, force - LIMIT);
  return (Math.min(force, LIMIT) + over * (1 + over * 0.25)) / k; // metres
}
export function arrangement(kind, load, k) {
  if (kind === "series") { const x = springExtension(load, k); return { each: load, x: 2 * x, k: k / 2, over: load > LIMIT }; }
  if (kind === "parallel") return { each: load / 2, x: springExtension(load / 2, k), k: 2 * k, over: load / 2 > LIMIT };
  return { each: load, x: springExtension(load, k), k, over: load > LIMIT };
}
