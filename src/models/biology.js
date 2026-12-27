// ---- The heartbeat, at rest: 0.1 s atria, 0.3 s ventricles, 0.4 s filling.
export function beatPhase(part) {
  if (part < 0.125) return { id: "atria", name: "Atria contract", squeeze: [Math.sin((part / 0.125) * Math.PI), 0], av: true, semi: false };
  if (part < 0.5) return { id: "ventricles", name: "Ventricles contract", squeeze: [0, Math.sin(((part - 0.125) / 0.375) * Math.PI)], av: false, semi: true };
  return { id: "rest", name: "Heart relaxes and fills", squeeze: [0, 0], av: true, semi: false };
}

// ---- Osmosis. Water crosses more easily from the side with fewer dissolved
// particles, because more of what hits the membrane there is water.
export const waterShare = (water, sugar) => water / (water + 4 * sugar || 1);

// ---- Photosynthesis. The slowest supply sets the rate (0 to 100).
export function photosynthesis({ distance, co2, temp }) {
  const light = Math.pow(10 / distance, 2) * 100; // % of the light at 10 cm
  const f = {
    light: Math.min(1, light / 25),
    co2: Math.min(1, co2 / 0.1),
    temp: temp <= 35 ? Math.max(0, Math.pow(2, (temp - 35) / 10)) : Math.max(0, 1 - Math.pow((temp - 35) / 13, 2)),
  };
  const low = Math.min(f.light, f.co2, f.temp);
  const limit = low > 0.99 ? "none" : Object.keys(f).find((k) => f[k] === low);
  return { rate: 100 * low, limit, light, f };
}

// ---- Breathing. x = 0 breathed out, 1 fully in. Air moves because the lung
// volume changes the pressure: it is lowest while the chest is getting bigger.
export const lungVolume = (x) => 2.4 + x * 0.5;
export const pressureGap = (speed) => -speed * 0.13; // kPa from atmospheric
