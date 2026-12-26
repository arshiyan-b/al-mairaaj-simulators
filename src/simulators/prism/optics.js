// Traces rays through glass shapes in the plane of the page, using Snell's
// law at every surface and total internal reflection past the critical angle.
export const GLASS = {
  crown: { label: "Crown glass", a: 1.5046, b: 0.0042 },
  flint: { label: "Flint glass", a: 1.6004, b: 0.0068 },
};
export const YELLOW = 580;
// Real glass separates the colours by only a degree or two. The drawing
// widens that by this factor (the angles shown are for yellow, unchanged).
export const SPREAD = 6;

const index = (glass, nm) => glass.a + glass.b / (nm / 1000) ** 2;
export const yellowIndex = (glass) => index(glass, YELLOW);
export const drawnIndex = (glass, nm) => yellowIndex(glass) + (index(glass, nm) - yellowIndex(glass)) * SPREAD;

const rot = ([x, y], a) => [x * Math.cos(a) - y * Math.sin(a), x * Math.sin(a) + y * Math.cos(a)];

/** Isosceles prism with its apex up, centred on the origin. Anticlockwise. */
export function prismShape(apexDeg, side = 2.7) {
  const h = side * Math.cos((apexDeg * Math.PI) / 360), w = side * Math.sin((apexDeg * Math.PI) / 360);
  return [[-w, -h / 2], [w, -h / 2], [0, h / 2]];
}
export const move = (shape, dx, dy) => shape.map(([x, y]) => [x + dx, y + dy]);
export const upsideDown = (shape) => shape.map(([x, y]) => [-x, -y]);

/** Points the ray passes through, ending `reach` after its last surface or at x = stopX. */
export function trace(origin, dir, shapes, n, { reach = 9, stopX = Infinity } = {}) {
  let o = origin, d = dir, reflected = false;
  const points = [o];
  const events = [];
  for (let bounce = 0; bounce < 10; bounce++) {
    let best = null;
    for (const shape of shapes)
      for (let i = 0; i < shape.length; i++) {
        const [ax, ay] = shape[i], [bx, by] = shape[(i + 1) % shape.length];
        const ex = bx - ax, ey = by - ay;
        const det = d[0] * -ey + d[1] * ex;
        if (Math.abs(det) < 1e-9) continue;
        const t = ((ax - o[0]) * -ey + (ay - o[1]) * ex) / det;
        const s = (d[0] * (ay - o[1]) - d[1] * (ax - o[0])) / det;
        if (t > 1e-6 && s >= 0 && s <= 1 && (!best || t < best.t)) {
          const len = Math.hypot(ex, ey);
          best = { t, normal: [ey / len, -ex / len] }; // outward, for an anticlockwise shape
        }
      }
    if (!best) break;
    o = [o[0] + d[0] * best.t, o[1] + d[1] * best.t];
    points.push(o);
    const entering = d[0] * best.normal[0] + d[1] * best.normal[1] < 0;
    const N = entering ? best.normal : best.normal.map((c) => -c); // against the ray
    const ratio = entering ? 1 / n : n;
    const cosI = -(d[0] * N[0] + d[1] * N[1]);
    const sin2 = ratio * ratio * (1 - cosI * cosI);
    const before = Math.acos(Math.min(1, cosI));
    if (sin2 > 1) {
      d = [d[0] + 2 * cosI * N[0], d[1] + 2 * cosI * N[1]];
      reflected = true;
      events.push({ type: "reflect", at: o, normal: best.normal, before, after: before });
    } else {
      const k = ratio * cosI - Math.sqrt(1 - sin2);
      d = [ratio * d[0] + k * N[0], ratio * d[1] + k * N[1]];
      events.push({ type: entering ? "in" : "out", at: o, normal: best.normal, before, after: Math.asin(Math.sqrt(sin2)) });
    }
  }
  const t = stopX !== Infinity && d[0] > 0.05 ? (stopX - o[0]) / d[0] : reach;
  points.push([o[0] + d[0] * t, o[1] + d[1] * t]);
  return { points, events, dir: d, reflected, onScreen: stopX !== Infinity && d[0] > 0.05 };
}

/** A lamp aimed at the middle of the left face, `deg` from its normal. */
export function lamp(shape, deg, distance = 2.6) {
  const [bl, , top] = shape;
  const at = [bl[0] + (top[0] - bl[0]) * 0.5, bl[1] + (top[1] - bl[1]) * 0.5];
  const ex = top[0] - bl[0], ey = top[1] - bl[1], len = Math.hypot(ex, ey);
  const out = rot([-ey / len, ex / len], (deg * Math.PI) / 180);
  return { at, origin: [at[0] + out[0] * distance, at[1] + out[1] * distance], dir: [-out[0], -out[1]] };
}

const STOPS = [[400, 0x8a3cff], [430, 0x5b3dff], [455, 0x2f55ff], [490, 0x18c8ff], [530, 0x2cf05a], [565, 0xc8ff2e], [585, 0xffe62a], [610, 0xff9a1f], [640, 0xff4a1c], [700, 0xff1f1f]];
/** Approximate screen colour of a wavelength, as [r, g, b] from 0 to 1. */
export function colourOf(nm) {
  let i = STOPS.findIndex(([w]) => w >= nm);
  if (i <= 0) i = i === 0 ? 1 : STOPS.length - 1;
  const [w0, a] = STOPS[i - 1], [w1, b] = STOPS[i];
  const t = Math.min(1, Math.max(0, (nm - w0) / (w1 - w0)));
  return [16, 8, 0].map((s) => (((a >> s) & 255) * (1 - t) + ((b >> s) & 255) * t) / 255);
}
export const NAMES = [["Red", 660], ["Orange", 605], ["Yellow", 580], ["Green", 530], ["Blue", 470], ["Indigo", 440], ["Violet", 410]];
