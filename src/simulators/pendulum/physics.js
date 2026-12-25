// Integrates the full pendulum equation
//   θ'' = -(g/L) sin θ - c θ'
// with 4th-order Runge-Kutta at a fixed 240 steps per second, so the result
// is the same on fast and slow devices.
export const STEP = 1 / 240;

export function createPendulum() {
  return { theta: 0, omega: 0, time: 0, energy0: 1, lastCross: null, period: null, swings: 0 };
}

export function release(p, theta, { length, gravity }) {
  Object.assign(p, { theta, omega: 0, time: 0, lastCross: null, period: null, swings: 0 });
  p.energy0 = Math.max(energies(p, { length, gravity }).potential, 1e-6);
}

// Energies per kilogram of bob, in J/kg.
export function energies(p, { length, gravity }) {
  return {
    kinetic: 0.5 * (length * p.omega) ** 2,
    potential: gravity * length * (1 - Math.cos(p.theta)),
  };
}

export function step(p, { length, gravity, drag }) {
  const a = (th, w) => -(gravity / length) * Math.sin(th) - drag * w;
  const h = STEP;
  const { theta: t0, omega: w0 } = p;
  const k1t = w0, k1w = a(t0, w0);
  const k2t = w0 + (h / 2) * k1w, k2w = a(t0 + (h / 2) * k1t, k2t);
  const k3t = w0 + (h / 2) * k2w, k3w = a(t0 + (h / 2) * k2t, k3t);
  const k4t = w0 + h * k3w, k4w = a(t0 + h * k3t, k4t);
  p.theta = t0 + (h / 6) * (k1t + 2 * k2t + 2 * k3t + k4t);
  p.omega = w0 + (h / 6) * (k1w + 2 * k2w + 2 * k3w + k4w);
  p.time += h;

  // One period = the time between two passes through the centre in the same
  // direction (left to right).
  if (t0 < 0 && p.theta >= 0) {
    const cross = p.time - h * (p.theta / (p.theta - t0));
    if (p.lastCross !== null) p.period = cross - p.lastCross;
    if (p.lastCross !== null) p.swings += 1;
    p.lastCross = cross;
  }
}
